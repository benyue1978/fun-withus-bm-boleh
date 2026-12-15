#!/bin/sh
set -eu
# From repository root. No Git, network or installed packages are required.
node artifacts/CNT-24/build.mjs --check
node artifacts/CNT-24/verify.mjs --ready
shasum -a 256 -c artifacts/CNT-24/SHA256SUMS
