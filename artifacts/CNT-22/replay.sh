#!/bin/sh
set -eu
# Run from the repository root. No Git, network, or package installation is needed.
node artifacts/CNT-22/generate.mjs --check
node artifacts/CNT-22/verify.mjs
shasum -a 256 -c artifacts/CNT-22/SHA256SUMS
