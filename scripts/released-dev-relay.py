"""Exercise a Homebrew release with the relay operations from its own source commit."""
from contextlib import ExitStack
import json
import os
from pathlib import Path
import sys
from types import SimpleNamespace


def main():
    # Workflow checks the two binaries' hashes against the release manifest.
    engine, prefix, out = map(Path, sys.argv[1:])
    sys.path.insert(0, str(engine / "scripts" / "operations"))
    import personal_database_proof as personal
    import shared_database_proof as shared

    envs = json.loads((engine / "lastdb_node/environments.json").read_text())["environments"]
    dev = envs["dev"]["exemem_api"]
    if not dev.startswith("https://") or dev == envs["prod"]["exemem_api"]:
        raise ValueError("Invalid DEV relay configuration")
    version = os.environ["RELEASE_VERSION"]
    args = SimpleNamespace(cli=prefix / "bin/lastdb", daemon=prefix / "bin/lastdbd",
                           relay_url=dev, revision=os.environ["RELEASE_SHA"])
    summary = Path(os.environ["GITHUB_STEP_SUMMARY"])
    with summary.open("a") as stream:
        print(f"Homebrew {version}, source {args.revision}, DEV relay {dev}.", file=stream)
    relay = personal.DeployedRelay(dev)
    devices = [personal.Device(name, args, out, relay) for name in ("a", "b", "c", "d")]
    try:
        for device in devices:
            # The same runner also supports source builds named bench-<commit>.
            device.node.version_marker = version
        report = personal.prove_deployed(relay, devices, out, engine / "target/debug/entry_audit")
        with summary.open("a") as stream:
            print(personal.render(report), file=stream)
    finally:
        personal.cleanup_owned(devices)
    names = ("publisher", "publisher-2", "member-a", "member-b", "member-c", "publisher-3", "member-d")
    with ExitStack() as cleanup:
        members = []
        for name in names:
            member = shared.Member(name, args, out)
            member.node.version_marker = version
            cleanup.callback(member.node.close)
            members.append(member)
        publisher = members[0]
        publisher.start()
        shared.copy_identity_key(publisher, members[1])
        shared.copy_identity_key(publisher, members[5])
        for member in members[1:]:
            member.start()
        shared.prove(*members, {}, SimpleNamespace(url=dev, deployed=True))
    with summary.open("a") as stream:
        print("Shared database restart, restore and reclaim passed on the released Mac binaries.", file=stream)


if __name__ == "__main__":
    main()
