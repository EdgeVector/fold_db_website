#!/usr/bin/env bash
# Runs the public install path on a clean Apple Silicon machine and checks that
# the commands the site prints do what the site says.
#
# This is an operational check of the real product path, run by
# .github/workflows/install-proof.yml on a fresh runner. Do not run it on a
# machine that already has LastDB: it installs LastDB and writes records. At the
# end, it removes the qualified Homebrew bootstrap formula and the two exact
# LaunchAgents created on this clean runner; it leaves managed data and apps.
#
# Raw command output stays under $RUNNER_TEMP. The job summary gets one row per
# step. Nothing here is committed.
set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/install-proof"
SUMMARY="${GITHUB_STEP_SUMMARY:-$OUT/summary.md}"
SOCK="$HOME/.lastdb/data/folddb.sock"
mkdir -p "$OUT"
export PATH="$HOME/.local/bin:$PATH"

failures=0
findings=0

row() { printf '| %s | %s | %s |\n' "$1" "$2" "$3" >> "$SUMMARY"; }

# step <name> <expected exit> <output must contain, or ''> -- <command...>
step() {
    local name="$1" want_rc="$2" want_text="$3"
    shift 4
    local slug log rc=0
    slug="$(printf '%s' "$name" | tr -c 'A-Za-z0-9' '_')"
    log="$OUT/$slug.log"
    echo "::group::$name"
    "$@" >"$log" 2>&1 || rc=$?
    tail -n 60 "$log"
    echo "::endgroup::"
    if [ "$rc" -ne "$want_rc" ]; then
        row "$name" "FAIL" "exit $rc, expected $want_rc"
        failures=$((failures + 1))
        return 1
    fi
    if [ -n "$want_text" ] && ! grep -qF -- "$want_text" "$log"; then
        row "$name" "FAIL" "output lacks: $want_text"
        failures=$((failures + 1))
        return 1
    fi
    row "$name" "pass" "exit $rc"
    return 0
}

finding() {
    row "$1" "FINDING" "$2"
    findings=$((findings + 1))
    echo "::warning::$1: $2"
}

api() {
    # api <METHOD> <path> [json body]
    if [ "$#" -ge 3 ]; then
        curl --fail-with-body -sS --max-time 30 --unix-socket "$SOCK" -X "$1" "http://localhost$2" \
            -H "Content-Type: application/json" -d "$3"
    else
        curl --fail-with-body -sS --max-time 30 --unix-socket "$SOCK" -X "$1" "http://localhost$2"
    fi
}

{
    echo "## Public install on a clean runner"
    echo
    echo "Runner: $(sw_vers -productName) $(sw_vers -productVersion), $(uname -m). Source: \`${GITHUB_SHA:-local}\`."
    echo
    echo "| Step | Result | Detail |"
    echo "|---|---|---|"
} >> "$SUMMARY"

# 0. The machine must be clean, or the run proves nothing. The managed service
# and updater LaunchAgents must be absent and unloaded before this run can own them.
NODE_PLIST="$HOME/Library/LaunchAgents/com.edgevector.lastdbd.plist"
UPDATER_PLIST="$HOME/Library/LaunchAgents/com.edgevector.lastdb-app-registry.plist"
RUNNER_GUI_DOMAIN="gui/$(id -u)"
if command -v lastdb >/dev/null 2>&1 || [ -e "$HOME/.lastdb" ] || \
    [ -e "$NODE_PLIST" ] || [ -e "$UPDATER_PLIST" ] || \
    launchctl print "$RUNNER_GUI_DOMAIN/com.edgevector.lastdbd" >/dev/null 2>&1 || \
    launchctl print "$RUNNER_GUI_DOMAIN/com.edgevector.lastdb-app-registry" >/dev/null 2>&1; then
    row "clean machine" "FAIL" "lastdb, ~/.lastdb, or a LastDB LaunchAgent already present or loaded"
    echo "This machine already has LastDB. Refusing to run." >&2
    exit 1
fi
row "clean machine" "pass" "no lastdb, no ~/.lastdb, no LastDB LaunchAgents"

# 1. First run: installs LastDB, prints the app plan, stops for consent.
step "install.sh first run" 3 "RESULT: CONSENT NEEDED" -- sh "$REPO_ROOT/public/install.sh"

# 2. Second run: the user consents; apps install and check healthy.
step "install.sh --accept-install" 0 "RESULT: PASS" -- sh "$REPO_ROOT/public/install.sh" --accept-install

step "lastdb status" 0 "" -- lastdb status
step "lastdb app list" 0 "brain" -- lastdb app list
lastdb --version > "$OUT/version.txt" 2>&1 || true
row "installed release" "info" "$(head -n 1 "$OUT/version.txt")"

# 3. What the site says the install changes.
for cmd in lastdb lastdbd brain lastsecrets; do
    if command -v "$cmd" >/dev/null 2>&1; then
        row "command on PATH: $cmd" "pass" "$(command -v "$cmd")"
    else
        row "command on PATH: $cmd" "FAIL" "not found"
        failures=$((failures + 1))
    fi
done
if [ -d "$HOME/.local/share/lastdb-apps/brain" ]; then
    row "apps folder" "pass" "~/.local/share/lastdb-apps/brain exists"
else
    row "apps folder" "FAIL" "~/.local/share/lastdb-apps/brain missing"
    failures=$((failures + 1))
fi

PLIST="$HOME/Library/LaunchAgents/com.edgevector.lastdb-app-registry.plist"
if [ -f "$PLIST" ]; then
    row "background upgrade job" "pass" "plist written"
    prog="$(/usr/libexec/PlistBuddy -c 'Print :ProgramArguments:0' "$PLIST" 2>/dev/null || true)"
    if [ -n "$prog" ] && [ ! -x "$prog" ]; then
        finding "upgrade job program" "the job runs $prog, which does not exist on this machine"
    else
        row "upgrade job program" "pass" "$prog"
    fi
else
    row "background upgrade job" "FAIL" "plist missing"
    failures=$((failures + 1))
fi

# 4. Brain, as the home and Apps pages show it.
step "brain init" 0 "" -- brain init
step "brain concept new" 0 "" -- brain concept new hello --title "Hello" --body "my first note"
step "brain get" 0 "my first note" -- brain get hello
step "brain ask" 0 "" -- brain ask "first note"

# 5. LastSecrets, as the Apps page shows it. The value is a throwaway string.
step "lastsecrets init" 0 "" -- lastsecrets init
put_secret() {
    printf '%s' "not-a-real-secret" | lastsecrets put my-api-token \
        --label "My API token" --provider example --purpose demo --env dev --value-stdin
}
step "lastsecrets put" 0 "" -- put_secret
step "lastsecrets ref" 0 "lastsecrets://" -- lastsecrets ref my-api-token
step "lastsecrets list" 0 "redacted" -- lastsecrets list

# 6. The socket requests from the home page and the Developer guide.
step "GET /health" 0 '"status":"ok"' -- api GET /health

step "declare schema" 0 "notes/note" -- api POST /api/apps/declare-schema '{
    "app_id": "notes",
    "schema": {
      "name": "notes/note",
      "schema_type": "Hash",
      "record_keys": {
        "primary": { "kind": "hash" },
        "alternates": { "by_tag": { "kind": "hash" } }
      },
      "fields": ["id", "tag", "body"],
      "field_types": { "id": "String", "tag": "String", "body": "String" },
      "field_descriptions": { "id": "note id", "tag": "note tag", "body": "note body" },
      "field_versions": { "id": 1, "tag": 1, "body": 1 }
    }
  }'

step "write record" 0 '"written":1' -- api POST /v1/write '{
    "mutations": [{
      "schema": "notes/note",
      "op": "create",
      "key": { "hash": "n1" },
      "record": { "id": "n1", "tag": "work", "body": "Ship the page" },
      "alternates": { "by_tag": { "hash": "work" } }
    }]
  }'

step "read by primary key" 0 "Ship the page" -- api POST /v1/read '{"reads":[{"schema":"notes/note","key":{"hash":"n1"}}]}'
step "read by alternate key" 0 "Ship the page" -- api POST /v1/read '{"reads":[{"schema":"notes/note","via":"by_tag","key":{"hash":"work"}}]}'
step "list schema keys" 0 '"hash":"n1"' -- api POST /v1/read '{"reads":[{"schema":"notes/note","keys_only":true,"limit":2}]}'
# A keyed-read refusal is reported inside its result item, so HTTP stays 200.
# --fail-with-body also preserves bodies and fails curl for actual HTTP errors.
step "record read without a key returns an item error" 0 "only keys_only lists a schema" -- api POST /v1/read '{"reads":[{"schema":"notes/note"}]}'

step "lastdb get" 0 "Ship the page" -- lastdb get notes/note --key-hash n1
step "lastdb get-keys" 0 "n1" -- lastdb get-keys notes/note --limit 2

# 7. The website documents removal of the qualified Homebrew bootstrap formula.
# That leaves the managed service, command link, apps, and database home intact.
step "uninstall current Homebrew bootstrap formula" 0 "" -- brew uninstall edgevector/lastdb/lastdb
if [ -d "$HOME/.lastdb" ]; then
    row "data folder kept" "pass" "~/.lastdb still present"
else
    row "data folder kept" "FAIL" "~/.lastdb is gone"
    failures=$((failures + 1))
fi
# 8. The clean-runner guard proved these exact LaunchAgent paths were absent
# before this run. Validate their labels and executable paths before unloading
# them; remove only the two plist files created by this install. Keep all app
# data, LastDB state, and the managed command link for the ephemeral runner.
cleanup_owned_agents() {
    local uid domain label plist actual_label program
    uid="$(id -u)"
    domain="gui/$uid"

    if [ -f "$UPDATER_PLIST" ]; then
        label="com.edgevector.lastdb-app-registry"
        plist="$UPDATER_PLIST"
        actual_label="$(/usr/libexec/PlistBuddy -c 'Print :Label' "$plist")" || return 1
        program="$(/usr/libexec/PlistBuddy -c 'Print :ProgramArguments:3' "$plist")" || return 1
        [ "$actual_label" = "$label" ] && [ "$program" = "$HOME/.local/bin/lastdb" ] || return 1
        launchctl bootout "$domain/$label" || return 1
        rm "$plist" || return 1
    fi

    if [ -f "$NODE_PLIST" ]; then
        label="com.edgevector.lastdbd"
        plist="$NODE_PLIST"
        actual_label="$(/usr/libexec/PlistBuddy -c 'Print :Label' "$plist")" || return 1
        program="$(/usr/libexec/PlistBuddy -c 'Print :ProgramArguments:0' "$plist")" || return 1
        [ "$actual_label" = "$label" ] && [ "$program" = "$HOME/.lastdb/current/lastdbd" ] || return 1
        launchctl bootout "$domain/$label" || return 1
        rm "$plist" || return 1
    fi
}
step "unload and remove owned LastDB LaunchAgents" 0 "" -- cleanup_owned_agents

# Forget cached command paths. The managed command remains installed by design.
hash -r
if command -v lastdb >/dev/null 2>&1; then
    row "managed lastdb remains on PATH" "pass" "$(command -v lastdb)"
else
    finding "managed lastdb after formula removal" "the documented managed command link is missing"
fi

{
    echo
    echo "**$failures failed, $findings findings.** Raw output stays on the runner."
} >> "$SUMMARY"

[ "$failures" -eq 0 ]
