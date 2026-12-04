"""Qualify the Homebrew release on real macOS binaries with synthetic relay state."""
from pathlib import Path
import os
import subprocess
import sys


def run(arguments, env):
    print("+", " ".join(str(item) for item in arguments), flush=True)
    subprocess.run(arguments, check=True, env=env)


def main():
    engine, prefix, output = map(Path, sys.argv[1:])
    engine, prefix, output = engine.resolve(), prefix.resolve(), output.resolve()
    binary = engine / "target" / "debug" / "reference_relay"
    cli, daemon = prefix / "bin" / "lastdb", prefix / "bin" / "lastdbd"
    revision = os.environ["RELEASE_SHA"]
    version = os.environ["RELEASE_VERSION"]
    if not binary.is_file() or not cli.is_file() or not daemon.is_file():
        raise FileNotFoundError("release binaries or reference_relay are missing")
    if len(revision) != 40:
        raise ValueError("invalid source revision")
    output.mkdir(parents=True, exist_ok=True)
    env = os.environ.copy()

    # This proof owns and starts its reference_relay processes. It uses the exact
    # installed Homebrew binaries and the matching LastDB source revision.
    run([
        sys.executable, str(engine / "scripts/operations/personal_database_proof.py"),
        "--daemon", str(daemon), "--cli", str(cli), "--relay-bin", str(binary),
        "--revision", revision, "--output", str(output / "personal"),
        "--part", "devices",
    ], env)

    # The shared proof needs to inspect local relay data as well as its HTTP routes.
    # Keep this separate relay and every proof home under the caller's temporary root.
    shared_root = output / "shared"
    shared_root.mkdir()
    sys.path.insert(0, str(engine / "scripts/operations"))
    from personal_proof_nodes import Relay

    relay = Relay(binary, shared_root)
    relay.start()
    try:
        run([
            sys.executable, str(engine / "scripts/operations/shared_database_proof.py"),
            "--daemon", str(daemon), "--cli", str(cli), "--relay-url", relay.url,
            "--relay-data", str(relay.data), "--revision", revision,
            "--output", str(shared_root / "proof"),
        ], env)
    finally:
        relay.stop()

    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as stream:
            stream.write(
                f"Homebrew {version} ({revision}) passed personal and shared database "
                "operations with release-matched binaries and local synthetic relay state.\n"
            )


if __name__ == "__main__":
    main()
