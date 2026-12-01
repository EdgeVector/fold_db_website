#!/usr/bin/env bash
# Rehearse only on a disposable macOS runner. Both binaries are published builds.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && $(uname -m) == arm64 && ! -e "$HOME/.lastdb" ]]
for label in com.edgevector.lastdbd com.edgevector.lastdb-app-registry; do
    [[ ! -e "$HOME/Library/LaunchAgents/$label.plist" ]]
    if launchctl print "gui/$(id -u)/$label" >/dev/null 2>&1; then exit 1; fi
done
exec </dev/null
source scripts/quickstart-record.sh
out="$(mktemp -d "$RUNNER_TEMP/stable-upgrade.XXXXXX")"
brew install edgevector/lastdb/lastdb
version="$(brew list --versions lastdb | awk '{print $2}')"
repo=EdgeVector/homebrew-lastdb
asset=lastdb-aarch64-apple-darwin.tar.gz
gh api "repos/$repo/releases?per_page=100" > "$out/releases.json"
# Choose the largest stable version strictly below the installed formula.
previous="$(jq -er --arg v "$version" '
    def semver: split(".") | map(tonumber);
    [.[] | select(.draft == false and .prerelease == false) | .tag_name |
     select(test("^v[0-9]+\\.[0-9]+\\.[0-9]+$")) | ltrimstr("v") |
     select(semver < ($v | semver))] | max_by(semver) // empty' "$out/releases.json")"
sha="$(jq -er --arg tag "v$previous" --arg asset "$asset" '
    .[] | select(.tag_name == $tag) | .assets[] | select(.name == $asset) |
    .digest | select(test("^sha256:[a-f0-9]{64}$")) | ltrimstr("sha256:")' "$out/releases.json")"
gh release download "v$previous" -R "$repo" -p "$asset" -D "$out"
unset GH_TOKEN
(cd "$out" && printf '%s  %s\n' "$sha" "$asset" | shasum -a 256 -c -)
mkdir "$out/previous"
tar -xzf "$out/$asset" -C "$out/previous"
old="$(find "$out/previous" -name lastdb -type f)"
[[ -x "$old" && -x "$(dirname "$old")/lastdbd" ]]
"$old" service install --json
export PATH="$HOME/.local/bin:$PATH"
wait_for_release "$previous"
"$old" app install lastsecrets --accept-install --json > "$out/app.json"
revision="$(lastdb app status lastsecrets --check --json | jq -er '.[0] | select(.state == "current") | .installed_release')"
write_first_record
verify_home() {
    wait_for_release "$1"
    read_first_record
    lastdb app status lastsecrets --check --json | jq -e --arg r "$revision" '.[0] | .state == "current" and .installed_release == $r'
}
# The candidate is the actual pair from the public tap. Use the managed
# updater on the old home, then roll it back without withdrawing a real release.
lastdb upgrade --pair "$(brew --prefix lastdb)/bin" --json
verify_home "$version"
lastdb upgrade --rollback --json
verify_home "$previous"
echo "Stable $previous → $version → $previous retained both records and LastSecrets at $revision." >> "$GITHUB_STEP_SUMMARY"
