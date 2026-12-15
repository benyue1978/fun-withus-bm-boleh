#!/bin/sh
set -eu
# Stage the intended packet before running this script.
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
  node artifacts/CNT-21/build.mjs --check
  node artifacts/CNT-21/validate.mjs --self-test
  shasum -a 256 -c artifacts/CNT-21/SHA256SUMS
)
echo 'Clean archive replay passed without Git history'
