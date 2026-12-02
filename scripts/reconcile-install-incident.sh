#!/usr/bin/env bash
# Serialize issue state by workflow run ID, not by job completion order.
set -euo pipefail

title='Public Homebrew quickstart is failing'
run="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
marker="<!-- install-proof-run-id: $GITHUB_RUN_ID -->"

# `gh issue list` without --search uses the issues endpoint; it does not depend
# on GitHub's eventually consistent search index. Include closed incidents so a
# delayed failure cannot reopen one after a newer successful check closed it.
issues="$(gh issue list --repo "$GH_REPO" --state all --limit 1000 --json number,title,state)"
issue="$(jq -er --arg t "$title" '[.[] | select(.title == $t)] | sort_by(.number) | last | .number // empty' <<<"$issues" || true)"

latest_run_id=0
if [[ -n "$issue" ]]; then
    issue_data="$(gh api "repos/$GH_REPO/issues/$issue")"
    comments="$(gh api --paginate "repos/$GH_REPO/issues/$issue/comments?per_page=100" --jq '.[].body')"
    prior="$(printf '%s\n%s\n' "$(jq -r '.body // ""' <<<"$issue_data")" "$comments" |
        sed -nE 's/.*<!-- install-proof-run-id: ([0-9]+) -->.*/\1/p; s#.*actions/runs/([0-9]+).*#\1#p' |
        sort -n | tail -1)"
    [[ -z "$prior" ]] || latest_run_id="$prior"
fi

# A newer run owns the state even if it completed before this older run's
# incident job was scheduled.
if (( GITHUB_RUN_ID < latest_run_id )); then
    echo "Ignoring stale install-proof run $GITHUB_RUN_ID; incident is at run $latest_run_id."
    exit 0
fi

if [[ "$RESULT" == success ]]; then
    if [[ -n "$issue" ]]; then
        state="$(jq -r --argjson n "$issue" '.[] | select(.number == $n) | .state' <<<"$issues")"
        if [[ "$state" == open ]]; then
            gh issue close "$issue" --repo "$GH_REPO" --comment "Verified on a clean Mac: $run $marker"
        else
            gh issue comment "$issue" --repo "$GH_REPO" --body "Verified on a clean Mac: $run $marker"
        fi
    fi
elif [[ -n "$issue" ]]; then
    state="$(jq -r --argjson n "$issue" '.[] | select(.number == $n) | .state' <<<"$issues")"
    if [[ "$state" == closed ]]; then gh issue reopen "$issue" --repo "$GH_REPO"; fi
    gh issue comment "$issue" --repo "$GH_REPO" --body "Public install check $RESULT: $run $marker"
else
    gh issue create --repo "$GH_REPO" --title "$title" --body "Public install check $RESULT: $run $marker"
fi
