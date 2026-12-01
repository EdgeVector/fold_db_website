#!/bin/sh
# LastDB installer for macOS on Apple Silicon.
#
# Steps, in order:
#   1. Check macOS, arm64, Homebrew, and bun.
#   2. Install the Homebrew formula only when no LastDB command or formula exists.
#   3. Use `lastdb service install` for a fresh managed service. Never adopt an
#      existing service unless the user passes --adopt-service LABEL.
#   4. Check GET /health over the Unix socket and run lastdb status.
#   5. Show consent plans for both starter apps before accepting either plan.
#   6. Install and check brain and lastsecrets.
#   7. Print RESULT: PASS, RESULT: CONSENT NEEDED, or RESULT: FAIL.
#
# Consent:
#   lastdb app install does not prompt for input. This script requests each
#   plan without consent, prints both plans, and stops if either needs consent.
#   Review both plans, then run `sh install.sh --accept-install`.
#   --adopt-service LABEL is a separate explicit choice for an existing job.
#
# Side effects confirmed from the LastDB source (lastdb_node/src/bin/lastdb/app_registry_index/):
#   - Clones each app source from its git repository into ~/.local/share/lastdb-apps/<app>/.
#   - Creates command symlinks in ~/.local/bin (brain, brain-mcp, lastsecrets).
#   - `lastdb service install` writes and loads a managed LaunchAgent at
#     ~/Library/LaunchAgents/com.edgevector.lastdbd.plist and installs the
#     update check. On macOS the App Registry LaunchAgent also checks apps.
#   - A Homebrew formula install does not itself start a service. Do not use
#     `brew services` after the service enters the managed lifecycle.
#   - App install runs each app's prepare step with bun. That is why this script checks for it.
#   - This script does not edit shell profiles and does not install bun.
#   - LastSeek is an optional app, not part of the starter-app set. Check the live catalog for its channel.
#
# Idempotent: running it again skips steps that are already done.

set -eu
ORIGINAL_PATH=$PATH
PATH="$HOME/.local/bin:$PATH"
export PATH

ACCEPT_INSTALL=0
ADOPT_SERVICE=""
EXPECT_LABEL=0
for arg in "$@"; do
    if [ "$EXPECT_LABEL" -eq 1 ]; then
        case "$arg" in
            ""|-*) echo "invalid service label: $arg" >&2; exit 2 ;;
            *) ADOPT_SERVICE=$arg; EXPECT_LABEL=0 ;;
        esac
        continue
    fi
    case "$arg" in
        --accept-install)
            ACCEPT_INSTALL=1
            ;;
        --adopt-service)
            EXPECT_LABEL=1
            ;;
        -h|--help)
            echo "usage: sh install.sh [--accept-install] [--adopt-service LABEL]"
            exit 0
            ;;
        *)
            echo "unknown argument: $arg" >&2
            echo "usage: sh install.sh [--accept-install] [--adopt-service LABEL]" >&2
            echo "RESULT: FAIL"
            exit 2
            ;;
    esac
done
if [ "$EXPECT_LABEL" -eq 1 ]; then
    echo "--adopt-service requires a service label" >&2
    exit 2
fi

FORMULA="edgevector/lastdb/lastdb"
STARTER_APPS="brain lastsecrets"
SOCKET="$HOME/.lastdb/data/folddb.sock"
TMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/lastdb-install.XXXXXX")
trap 'rm -rf "$TMP_DIR"' EXIT HUP INT TERM

fail() {
    echo "error: $*" >&2
    echo "RESULT: FAIL"
    exit 1
}

# 1. Preflight checks. Nothing is installed before these pass.
echo "Checking this Mac"
if [ "$(uname -s)" != "Darwin" ]; then
    fail "LastDB needs macOS. This system reports $(uname -s)."
fi
if [ "$(uname -m)" != "arm64" ]; then
    fail "LastDB needs Apple Silicon (uname -m arm64). This Mac reports $(uname -m)."
fi
if ! command -v brew >/dev/null 2>&1; then
    fail "Homebrew is required. Install it from https://brew.sh, open a new terminal, and run this script again."
fi
# The app prepare steps run "bun install".
# The app install passes PATH through, so bun must be on PATH.
# This script does not install it.
if ! command -v bun >/dev/null 2>&1; then
    fail "bun is required by the brain and lastsecrets app installs. Install bun, open a new terminal, and run this script again."
fi

# 2. Install the bootstrap command only if needed. Never upgrade here.
echo "Installing LastDB"
if command -v lastdb >/dev/null 2>&1; then
    echo "Found LastDB at $(command -v lastdb). Skipping brew install; this script does not upgrade it."
elif brew list --versions lastdb >/dev/null 2>&1; then
    fail "The Homebrew formula is installed, but lastdb is not on PATH. Fix PATH, then run this script again."
else
    brew install "$FORMULA" || fail "brew install $FORMULA failed."
fi
command -v lastdb >/dev/null 2>&1 || fail "lastdb is not on PATH after bootstrap. Add its bin directory to PATH, then run this script again."

# 3. Install a fresh managed service, or adopt only after an explicit choice.
# `service install` refuses an existing job, a running daemon, or a non-fresh
# home. It does not stop or replace those existing services.
echo "Checking the managed service"
upgrade_status="$TMP_DIR/upgrade.status"
if lastdb upgrade --status >"$upgrade_status" 2>&1; then
    current_version=$(sed -n 's/^Current:[[:space:]]*\([^[:space:]]*\).*/\1/p' "$upgrade_status" | head -n 1)
else
    current_version="-"
fi
if [ -n "$current_version" ] && [ "$current_version" != "-" ]; then
    echo "Managed service is already set up at version $current_version. No upgrade or service change requested."
elif [ -n "$ADOPT_SERVICE" ]; then
    echo "Adopting the explicitly named service: $ADOPT_SERVICE"
    lastdb service adopt --label "$ADOPT_SERVICE" || fail "service adoption did not complete. Read the CLI result and lastdb upgrade --status before retrying."
else
    echo "Installing a fresh managed service"
    lastdb service install || fail "service install refused. If an existing Homebrew service is running, inspect its label and rerun with --adopt-service LABEL. This script did not stop or adopt it."
fi

# 4. Check the node. The daemon can take a few seconds to bind the socket.
# Try at most 30 times, allowing five seconds per request and two between tries.
echo "Waiting for the LastDB health endpoint on $SOCKET"
health_ok=0
attempt=0
while [ "$attempt" -lt 30 ]; do
    if curl --fail --silent --show-error --max-time 5 \
        --unix-socket "$SOCKET" http://localhost/health > "$TMP_DIR/health.json" 2>/dev/null; then
        if grep -q '"status":"ok"' "$TMP_DIR/health.json"; then
            health_ok=1
            break
        fi
    fi
    attempt=$((attempt + 1))
    sleep 2
done
if [ "$health_ok" -ne 1 ]; then
    fail "LastDB did not return status ok on /health after 30 checks. Check lastdb status and the service manager that owns this node."
fi
echo "Health: ok"

echo "Running lastdb status"
lastdb status || fail "lastdb status failed."

# 5. Read each app's consent plan before accepting either app.
plan_app() {
    app=$1
    out="$TMP_DIR/$app.install.out"
    err="$TMP_DIR/$app.install.err"
    status="$TMP_DIR/$app.existing.json"
    status_err="$TMP_DIR/$app.existing.err"
    rc=0
    if lastdb app status "$app" >"$status" 2>"$status_err"; then
        if grep -q '"state": "current"\|"state": "inactive"' "$status"; then
            echo "App $app is already installed. Skipping install to avoid upgrading it."
            return 0
        fi
    fi
    if ! grep -q '"state": "not_installed"' "$status"; then
        cat "$status_err" >&2
        fail "Could not determine whether app $app is installed. It was not changed."
    fi
    lastdb app install "$app" >"$out" 2>"$err" || rc=$?
    cat "$out"
    cat "$err" >&2
    if [ "$rc" -ne 0 ]; then
        if grep -q -- '--accept-install' "$err"; then
            NEEDS_CONSENT=1
            echo "App $app needs consent after you review its plan."
            return 0
        fi
        fail "lastdb app install $app failed with exit $rc."
    fi
    echo "App plan: $app does not need a new consent."
}

echo "Installing starter apps: $STARTER_APPS"
NEEDS_CONSENT=0
MISSING_APPS=""
for app in $STARTER_APPS; do
    was_missing=0
    plan_app "$app"
    if [ -f "$TMP_DIR/$app.install.out" ]; then
        was_missing=1
    fi
    if [ "$was_missing" -eq 1 ]; then
        MISSING_APPS="$MISSING_APPS $app"
    fi
done
if [ "$NEEDS_CONSENT" -eq 1 ] && [ "$ACCEPT_INSTALL" -ne 1 ]; then
    echo "Review every plan above, then run: sh install.sh --accept-install"
    echo "RESULT: CONSENT NEEDED"
    exit 3
fi
if [ -n "$MISSING_APPS" ] && [ "$ACCEPT_INSTALL" -eq 1 ]; then
    lastdb app install $MISSING_APPS --accept-install || fail "starter app installation failed. Read the CLI result and rerun after reviewing the plans."
fi

# 6. Check each starter app. --check runs the app's probe steps.
status_app() {
    app=$1
    out="$TMP_DIR/$app.status.out"
    err="$TMP_DIR/$app.status.err"
    rc=0
    lastdb app status "$app" --check >"$out" 2>"$err" || rc=$?
    if [ "$rc" -ne 0 ] || ! grep -q '"state": "current"' "$out"; then
        cat "$err" >&2
        fail "app $app is not current and healthy. Run: lastdb app status $app --check"
    fi
    echo "App status: $app is current"
}

for app in $STARTER_APPS; do
    status_app "$app"
done

# Notice only. The script does not change the PATH.
case ":$PATH:" in
    *":$HOME/.local/bin:"*)
        case ":$ORIGINAL_PATH:" in *":$HOME/.local/bin:"*) ;; *) echo "note: $HOME/.local/bin was not on PATH before this run. Add it to your shell profile yourself if brain is not found after install." ;; esac
        ;;
    *) echo "note: $HOME/.local/bin is not on PATH in this shell. Add it to your shell profile yourself if brain is not found." ;;
esac

echo "Installed: LastDB (lastdb, lastdbd) and apps brain, lastsecrets."
echo "RESULT: PASS"
