"""The two ends of a real DEV invitation. Each process owns one generated Mac home."""
import hashlib
import http.client
import json
from pathlib import Path
import secrets
import subprocess
import sys
import time
from types import SimpleNamespace

from_engine = Path("engine/scripts/operations").resolve()
sys.path.insert(0, str(from_engine))
import shared_database_proof as shared
from personal_proof_gate import Gate
from shared_proof_relay import node_hex, prove_cleaned, relay_post, signer
from shared_proof_restore import cli
import v1_records as v1


def send(out, name, data):
    tmp = out / (name + ".tmp")
    tmp.write_text(json.dumps(data))
    tmp.replace(out / name)


def receive(out, name):
    shared.wait(name, (out / name).exists, seconds=600)
    return json.loads((out / name).read_text())


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def age(arguments, data):
    return subprocess.run(["age", *arguments], input=data, capture_output=True, check=True).stdout


def publish(peer, out, relay, version):
    contact = receive(out, "contact.json")
    if contact["version"] != version:
        raise RuntimeError("Homebrew changed between the two runner installations")
    peer.db = peer.act(action="create", name="alpha-pair")["database"]["id"]
    schema = shared.definition(shared.SCHEMA, "Hash", ["id", "note"])
    schema.pop("source", None)
    peer.act(action="declare_schema", database=peer.db, schema=schema)
    enrollment = cli(peer, "cloud", "connect", "--dev", "--json")
    shared.require(enrollment.get("credentials_saved") is True, "Publisher DEV enrollment failed")
    expires = int(time.time() * 1000) + 240_000
    peer.act(action="grant", database=peer.db, grantee=contact["key"], role="read",
             until_ms=expires)
    link = peer.act(action="share_link", database=peer.db)["link"]
    first, second = secrets.token_hex(32), secrets.token_hex(32)
    key = {"hash": "sample"}

    def write(item):
        status, result = peer.post("/v1/write", {"mutations": [item]})
        shared.require(status == 200 and result.get("written") == 1, "The publisher did not commit the sample")

    write(v1.create_item(shared.SCHEMA, key, {"id": "sample", "note": first}, database=peer.db))
    envelope = json.dumps({"link": link, "db": peer.db, "publisher": node_hex(peer),
                           "device": signer(peer, peer.db).device_id(), "expires": expires, "initial": digest(first), "final": digest(second)}).encode()
    sealed = age(["-r", contact["address"]], envelope)
    (out / "invite.age.tmp").write_bytes(sealed)
    (out / "invite.age.tmp").replace(out / "invite.age")
    shared.require(receive(out, "offline.json") == {"offline": True}, "Missing recipient acknowledgement")
    row = peer.row("sample")
    write(v1.replace_item(shared.SCHEMA, key, {"id": "sample", "note": second},
                          row["revision"], database=peer.db))
    # Reclaim only this synthetic owner's database. The relay keeps its newest snapshot.
    prove_cleaned(relay, peer, (peer,), {"alpha": peer.db}, cli)
    send(out, "committed.json", {"committed": True})


def read(peer, out, gate, version, relay):
    private_key = out / "transport-key"
    subprocess.run(["age-keygen", "-o", str(private_key)], check=True, stderr=subprocess.DEVNULL)
    address = subprocess.check_output(["age-keygen", "-y", str(private_key)], text=True).strip()
    send(out, "contact.json", {"key": peer.key, "address": address, "version": version})
    shared.wait("encrypted invitation", (out / "invite.age").is_file, seconds=600)
    invite = json.loads(age(["-d", "-i", str(private_key)], (out / "invite.age").read_bytes()))
    peer.db = invite["db"]
    accepted = peer.act(action="accept", link=invite["link"])["database"]["id"]
    shared.require(accepted == peer.db, "The invite opened a different database")

    def current():
        try:
            row = peer.row("sample")
        except (FileNotFoundError, ConnectionError, http.client.RemoteDisconnected):
            # Installing a newer snapshot can briefly reopen the app socket.
            # The outer wait still requires the exact published value in time.
            return None
        return digest(row["record"]["note"]) if row else None

    shared.wait("first record on the recipient Mac", lambda: current() == invite["initial"])
    def fetch():
        status, _ = relay_post(relay, signer(peer, peer.db), peer.db, node_hex(peer), "/relay/v1/log/read",
                               {"database_id": peer.db, "writer_key": invite["publisher"],
                                "device_id": invite["device"], "from_seq": 1, "limit": 1})
        return status

    before = fetch()
    shared.require(before == 200, f"Granted log read returned HTTP {before}")
    gate.open = False
    send(out, "offline.json", {"offline": True})
    shared.require(receive(out, "committed.json") == {"committed": True}, "Publisher has not committed")
    shared.require(current() == invite["initial"], "Disconnected recipient saw an unexpected value")
    gate.open = True
    shared.wait("publisher's edit after reconnect", lambda: current() == invite["final"])
    time.sleep(max(0, invite["expires"] / 1000 - time.time() + 3))
    after = fetch()
    shared.require(after == 403, f"Expired log read returned HTTP {after}")
    print("DEV refused a fresh request for the same log after the grant expired.")
    print("A second Mac read the original value, kept it offline, and received the publisher's edit after reconnect.")


def main():
    role, root, prefix, version, revision = sys.argv[1:]
    out, prefix = Path(root), Path(prefix)
    envs = json.loads(Path("engine/lastdb_node/environments.json").read_text())["environments"]
    relay = envs["dev"]["exemem_api"]
    if not relay.startswith("https://") or relay == envs["prod"]["exemem_api"]:
        raise ValueError("Invalid DEV relay")
    gate = Gate(relay) if role == "recipient" else None
    args = SimpleNamespace(cli=prefix / "bin/lastdb", daemon=prefix / "bin/lastdbd",
                           revision=revision, relay_url=gate.url if gate else relay)
    peer = shared.Member(role, args, out)
    peer.node.version_marker = version
    try:
        peer.start()
        if gate:
            read(peer, out, gate, version, SimpleNamespace(url=relay, deployed=True))
        else:
            publish(peer, out, SimpleNamespace(url=relay, deployed=True), version)
    finally:
        try:
            peer.node.close()
        finally:
            if gate:
                gate.server.shutdown()
                gate.server.server_close()


if __name__ == "__main__":
    main()
