#!/usr/bin/env bash
# Reconcile only from the newest complete, qualifying proof run on main.
set -euo pipefail

[[ "$GITHUB_REPOSITORY" == EdgeVector/fold_db_website ]]
[[ "$GITHUB_REF" == refs/heads/main ]]
[[ "$GITHUB_RUN_ID" =~ ^[0-9]+$ ]]
[[ "$WORKFLOW_FILE" =~ ^[a-z0-9-]+\.yml$ ]]

run_url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"

# Workflow dispatch is relevant only for this run when the caller explicitly
# requested the public-site check. Historical dispatch inputs are not exposed
# by the runs-list endpoint, so they cannot supersede an auditable scheduled or
# post-publication check.
events="$SOURCE_EVENTS"

runs="$(gh api "repos/$GH_REPO/actions/workflows/$WORKFLOW_FILE/runs?branch=main&per_page=100")"
latest_id="$(jq -er --argjson events "$events" '
    [.workflow_runs[] | select(.head_branch == "main") |
      select(.event as $event | ($events | index($event)) != null)] |
    max_by(.id) | .id // empty
' <<<"$runs" 2>/dev/null || true)"

# Historical dispatch inputs are not exposed by the runs-list endpoint. A
# current explicitly qualifying dispatch may supersede only older scheduled
# proofs; it cannot supersede a newer scheduled or post-publication check.
if [[ "$QUALIFY_CURRENT_DISPATCH" == true && "$GITHUB_EVENT_NAME" == workflow_dispatch ]] &&
    (( GITHUB_RUN_ID > ${latest_id:-0} )); then
    latest_id="$GITHUB_RUN_ID"
fi
if [[ -z "$latest_id" || "$latest_id" != "$GITHUB_RUN_ID" ]]; then
    echo "No incident update: this is not the newest qualifying main run."
    exit 0
fi

jobs="$(gh api "repos/$GH_REPO/actions/runs/$latest_id/jobs?per_page=100")"
decision="$(jq -r --argjson required "$REQUIRED_JOBS" --argjson prefixes "$REQUIRED_JOB_PREFIXES" '
    [.jobs[] | select(.name as $name |
      (($required | index($name)) != null) or any($prefixes[]; . as $prefix | $name | startswith($prefix)))] as $proofs |
    if any($proofs[]; .conclusion == "failure" or .conclusion == "timed_out") then "failure"
    elif ($proofs | length) > 0 and
      all($required[]; . as $name |
        any($proofs[]; .name == $name and .status == "completed" and .conclusion == "success")) and
      all($prefixes[]; . as $prefix |
        any($proofs[]; .name | startswith($prefix))) and
      all($proofs[]; .status == "completed" and .conclusion == "success")
    then "success" else "incomplete" end
' <<<"$jobs")"
if [[ "$decision" == success ]]; then
    step_result="$(jq -r --argjson required "$REQUIRED_STEPS" '
      [.jobs[] as $job | $job.steps[]? as $step |
        $required[] | select(.job == $job.name and .step == $step.name) |
        $step.conclusion] as $results |
      if any($results[]; . == "failure" or . == "timed_out") then "failure"
      elif ($results | length) == ($required | length) and
        all($results[]; . == "success") then "success"
      else "incomplete" end
    ' <<<"$jobs")"
    [[ "$step_result" == success ]] || decision="$step_result"
fi
if [[ "$decision" == incomplete ]]; then
    echo "No incident update: required proof jobs are skipped, incomplete, or unavailable."
    exit 0
fi

# Read issues directly (with pagination), never through GitHub's search index.
# Only the official bot's incident records are eligible for reconciliation.
issues="$(gh issue list --repo "$GH_REPO" --state all --limit 1000 --json number,title,state,author |
    jq --arg title "$INCIDENT_TITLE" '[.[] | select(.title == $title and .author.is_bot == true and (.author.login == "app/github-actions" or .author.login == "github-actions[bot]"))]')"
issue="$(jq -r 'sort_by(.number) | last | .number // empty' <<<"$issues")"
if [[ -n "$issue" ]]; then
    state="$(jq -r --argjson n "$issue" '.[] | select(.number == $n) | .state' <<<"$issues")"
else
    state=''
fi

if [[ "$decision" == success ]]; then
    if [[ "$state" == OPEN ]]; then
        gh issue close "$issue" --repo "$GH_REPO" --comment "Verified by the latest complete proof run: $run_url"
    fi
elif [[ "$decision" == failure ]]; then
    if [[ -z "$issue" ]]; then
        gh issue create --repo "$GH_REPO" --title "$INCIDENT_TITLE" --body "The latest complete proof run failed: $run_url"
    else
        if [[ "$state" == CLOSED ]]; then gh issue reopen "$issue" --repo "$GH_REPO"; fi
        gh issue comment "$issue" --repo "$GH_REPO" --body "The latest complete proof run failed: $run_url"
    fi
fi
