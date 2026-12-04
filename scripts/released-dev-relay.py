"""Exercise a Homebrew release with the relay operations from its own source commit."""
from contextlib import ExitStack
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from types import SimpleNamespace


def main():
    # Workflow checks the two binaries' hashes against the release manifest.
    engine, prefix, out = map(Path, sys.argv[1:])
    sys.path.insert(0, str(engine / "scripts" / "operations"))
    import personal_database_proof as personal
    import shared_database_proof as shared
    import shared_proof_restore as shared_restore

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
    original_shared_cli = shared_restore.cli

    def shared_cli(device, *arguments):
        """Retry the release CLI's documented transient reclaim refusal once."""
        try:
            return original_shared_cli(device, *arguments)
        except RuntimeError as error:
            if arguments[:2] != ("backup", "reclaim") or "relay refused every drop" not in str(error):
                raise
            time.sleep(5)
            return original_shared_cli(device, *arguments)

    shared_restore.cli = shared_cli
    guide = Path(__file__).resolve().parent.parent
    command = subprocess.check_output(
        ["node", "--input-type=module", "-e",
         "import {OPERATION_COMMANDS as c} from './src/content/operations.js'; console.log(c.restoreFresh)"],
        cwd=guide, text=True)
    dev_command = command.replace("--env prod", "--env dev")
    if dev_command == command:
        raise RuntimeError("Published fresh-home restore command does not select production")

    class GuideDevice(personal.Device):
        def restore(self, phrase, databases=()):
            if databases:
                return super().restore(phrase, databases)
            # Run the published interaction against DEV without the original Mac's environment or credentials.
            with tempfile.TemporaryDirectory(dir=out.resolve()) as home:
                env = {"HOME": home, "PATH": f"{prefix}/bin:/usr/bin:/bin"}
                result = subprocess.run(["/bin/bash", "-c", dev_command], env=env, cwd=home,
                                        input=f"{phrase}\n", capture_output=True, text=True)
                if result.returncode:
                    detail = result.stderr
                    for word in phrase.split():
                        detail = detail.replace(word, "[redacted]")
                    raise RuntimeError(f"Fresh-Mac restore failed ({result.returncode}): {detail[-400:]}")
                report = json.loads(result.stdout)
                found = report["databases"]
                if not report["ok"] or not found or any(len(d["database_id"]) != 64 for d in found):
                    raise RuntimeError("Incomplete fresh-Mac restore")
                self.node.home.parent.mkdir(parents=True, exist_ok=True)
                (Path(home) / ".lastdb-recovered").rename(self.node.home)
                return {**found[0], "databases": found, "peak_memory_bytes": report.get("peak_memory_bytes")}

    devices = [GuideDevice(name, args, out, relay) for name in ("a", "b", "c", "d")]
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
