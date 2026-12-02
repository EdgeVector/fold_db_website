#!/usr/bin/env bash
# Reconcile only from the newest complete, qualifying proof run on main.
set -euo pipefail

[[ "$GITHUB_REPOSITORY" == EdgeVector/fold_db_website ]]
[[ "$GITHUB_REF" == refs/heads/main ]]
[[ "$GITHUB_RUN_ID" =~ ^[0-9]+$ ]]
[[ "$WORKFLOW_FILE" =~ ^[a-z0-9-]+\.yml$ ]]

run_url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"

# A dispatched run qualifies only if its required proof step completed; a
# skipped dispatch is ignored while looking for the newest complete proof.
events="$SOURCE_EVENTS"

proof_result() {
    local jobs="$1" job_result step_result
    job_result="$(jq -r --argjson required "$REQUIRED_JOBS" --argjson prefixes "$REQUIRED_JOB_PREFIXES" '
    [.jobs[] | select(.name as $name |
      (($required | index($name)) != null) or any($prefixes[]; . as $prefix | $name | startswith($prefix)))] as $proofs |
    if ($proofs | length) == 0 then "incomplete"
    elif any($proofs[]; .status != "completed" and .conclusion != "failure" and .conclusion != "timed_out") then "incomplete"
    elif any($proofs[]; .conclusion == "failure" or .conclusion == "timed_out") then "failure"
    elif any($proofs[]; .status != "completed" or .conclusion != "success") then "incomplete"
    elif
      all($required[]; . as $name |
        any($proofs[]; .name == $name and .status == "completed" and .conclusion == "success")) and
      all($prefixes[]; . as $prefix |
        any($proofs[]; .name | startswith($prefix))) and
      all($proofs[]; .status == "completed" and .conclusion == "success")
    then "success" else "incomplete" end
' <<<"$jobs")"
    step_result="$(jq -r --argjson required "$REQUIRED_STEPS" '
      [.jobs[] as $job | $job.steps[]? as $step |
        $required[] | select(.job == $job.name and .step == $step.name) |
        $step.conclusion] as $results |
      if ($results | length) != ($required | length) then "incomplete"
      elif any($results[]; . != "success" and . != "failure" and . != "timed_out") then "incomplete"
      elif any($results[]; . == "failure" or . == "timed_out") then "failure"
      elif
        all($results[]; . == "success") then "success"
      else "incomplete" end
    ' <<<"$jobs")"
    if [[ "$job_result" == incomplete || "$step_result" == incomplete ]]; then
        printf 'incomplete'
    elif [[ "$step_result" == failure || "$job_result" == failure ]]; then
        printf 'failure'
    else
        printf '%s' "$job_result"
    fi
}

required_step_was_skipped() {
    jq -e --argjson required "$REQUIRED_STEPS" '
      [.jobs[] as $job | $job.steps[]? as $step |
        $required[] | select(.job == $job.name and .step == $step.name) |
        $step.conclusion] | any(.[]; . == "skipped")
    ' <<<"$1" >/dev/null
}

runs="$(gh api "repos/$GH_REPO/actions/workflows/$WORKFLOW_FILE/runs?branch=main&per_page=100")"
candidate_ids="$(jq -r --argjson events "$events" '
    [.workflow_runs[] | select(.head_branch == "main") |
      select(.event as $event | ($events | index($event)) != null) |
      select(.conclusion != "skipped" and .conclusion != "cancelled")] |
    sort_by(.id) | reverse | .[] | [.id, .status, .event] | @tsv
' <<<"$runs")"
latest_id=''
decision=incomplete
while IFS=$'\t' read -r candidate_id candidate_status candidate_event; do
    [[ -n "$candidate_id" ]] || continue
    jobs="$(gh api "repos/$GH_REPO/actions/runs/$candidate_id/jobs?per_page=100")"
    candidate_result="$(proof_result "$jobs")"
    if [[ "$candidate_result" != incomplete ]]; then
        latest_id="$candidate_id"
        decision="$candidate_result"
        break
    fi
    if (( candidate_id > GITHUB_RUN_ID )) && [[ "$candidate_status" != completed ]]; then
        if [[ "$candidate_event" == workflow_dispatch ]] && ! required_step_was_skipped "$jobs"; then
            echo "No incident update: a newer manual run has not reached its opt-out step."
            exit 0
        fi
    fi
done <<<"$candidate_ids"
if [[ -z "$latest_id" || "$latest_id" != "$GITHUB_RUN_ID" ]]; then
    echo "No incident update: this is not the newest complete main proof run."
    exit 0
fi
if [[ "$decision" == incomplete ]]; then
    echo "No incident update: required proof jobs are skipped, incomplete, or unavailable."
    exit 0
fi

# Read issues directly (with pagination), never through GitHub's search index.
# Only the official bot's incident records are eligible for reconciliation.
issues="$(gh api --paginate "repos/$GH_REPO/issues?state=all&per_page=100" | jq -s 'add' |
    jq --arg title "$INCIDENT_TITLE" '[.[] | select(.title == $title and .user.type == "Bot" and (.user.login == "app/github-actions" or .user.login == "github-actions[bot]") and .pull_request == null) | {number, state: (.state | ascii_upcase)}]')"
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
