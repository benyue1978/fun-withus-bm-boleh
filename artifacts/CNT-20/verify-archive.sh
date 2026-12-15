#!/bin/sh
set -eu
# Run after staging the intended changes. The tree includes the staged snapshot.
tree=$(git write-tree)
temporary=$(mktemp -d)
trap 'rm -rf "$temporary"' EXIT HUP INT TERM
git archive "$tree" | tar -x -C "$temporary"
(
  cd "$temporary"
  unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR
  if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo 'Archive unexpectedly has Git history' >&2
    exit 1
  fi
  pnpm install --offline --frozen-lockfile
  node artifacts/CNT-20/validate.mjs --self-test
  node artifacts/CNT-25/verify.mjs
  node artifacts/CNT-25/verify-review-record.mjs
  shasum -a 256 -c artifacts/CNT-20/SHA256SUMS
)
echo 'Clean archive replay passed without Git history'
