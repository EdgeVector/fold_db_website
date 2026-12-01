#!/usr/bin/env bash
# Public install operation. Only run on a fresh, ephemeral Apple Silicon Actions host.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && $(uname -m) == arm64 && ! -e "$HOME/.lastdb" ]]
! command -v lastdb >/dev/null || { echo 'Expected a clean runner' >&2; exit 1; }
exec </dev/null
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
install="$(jq -er .install src/quickstart.json)"
app_command="$(jq -er .app src/quickstart.json)"
if [[ ${CHECK_PUBLIC_SITE:-false} == true ]]; then
    python3 scripts/verify-live-quickstart.py
fi
out="$(mktemp -d "$RUNNER_TEMP/quickstart.XXXXXX")"
started=$SECONDS
# Execute the copy block as published. Homebrew's stdout is human-readable.
bash -c "$install" > "$out/install.log"
cold=$((SECONDS - started))
version="$(brew list --versions lastdb | awk '{print $2}')"
lastdb status --json | jq -e --arg v "$version" '.running and .daemon_build == $v'
echo "Cold Homebrew install and database readiness: ${cold}s, running LastDB $version." >> "$GITHUB_STEP_SUMMARY"
if (( cold > 300 )); then echo "::warning::Cold install took ${cold}s (target 300s)"; fi

id="$(lastdb db create quickstart-check --json | jq -er '.id')"
bash -c "${install#* && }" | jq -e '.ready and .app == null and .database.action == "reused"'
bash -c 'lastdb db list --json' | jq -e --arg id "$id" '.databases | any(.id == $id and .name == "quickstart-check")'
if lastdb setup --app no-such-lastdb-quickstart-fixture --non-interactive --json > "$out/missing.json"; then
    echo 'Setup unexpectedly accepted the absent app' >&2
    exit 1
fi
jq -e '.ready == false and .database.state == "ready" and .error.stage == "app"' "$out/missing.json"

# Public fixtures have different manifests and use the identical CLI contract.
for app in lastsecrets brain; do
    start=$SECONDS
    cmd="${app_command/--app lastsecrets/--app $app}"
    bash -c "$cmd" > "$out/$app.json"
    rev="$(jq -er --arg app "$app" 'select(.ready and .app.id == $app and .app.state == "ready") | .app.revision' "$out/$app.json")"
    bash -c 'lastdb app status "$1" --check --json' _ "$app" |
        jq -e --arg rev "$rev" '.[0] | .state == "current" and .installed_release == $rev'
    echo "$app ready in $((SECONDS - start))s at $rev." >> "$GITHUB_STEP_SUMMARY"
done
