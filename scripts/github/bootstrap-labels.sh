#!/usr/bin/env bash
set -euo pipefail

target_repo="${1:-}"
if [[ -z "$target_repo" ]]; then
  echo "Usage: $0 <owner/repo>" >&2
  exit 2
fi

sync_label() {
  gh label create "$1" --repo "$target_repo" --color "$2" --description "$3" --force
}

sync_label "type:task" "1D76DB" "Planned backlog work"
sync_label "type:bug" "D73A4A" "Reproducible defect"
sync_label "type:content" "C5DEF5" "Language, content, source, or rights issue"
sync_label "type:research" "5319E7" "Research or validation work"
sync_label "type:ops" "0052CC" "Repository, CI, or release operations"
sync_label "area:architecture" "0E8A16" "Architecture and data contracts"
sync_label "area:client" "1D76DB" "PWA and browser behavior"
sync_label "area:content" "C5DEF5" "Learning content and provenance"
sync_label "area:design" "FBCA04" "UI/UX and design handoff"
sync_label "area:research" "5319E7" "Learner research and metrics"
sync_label "area:accessibility" "BFD4F2" "Accessibility behavior and evidence"
sync_label "area:release" "0052CC" "CI, deployment, and release"
sync_label "priority:p0" "B60205" "Release-stopping"
sync_label "priority:p1" "D93F0B" "Blocks MVP acceptance"
sync_label "priority:p2" "FBCA04" "Nonblocking, tracked"
sync_label "priority:p3" "C2E0C6" "Low priority"
sync_label "status:blocked" "B60205" "Waiting on an external or prerequisite input"
sync_label "status:needs-review" "5319E7" "Deliverable awaits independent review"
sync_label "gate:external" "D4C5F9" "Qualified-editor, rights, or participant gate"

echo "Labels synchronized for $target_repo"
