#!/bin/sh
set -eu
node artifacts/CNT-23/build.mjs --check
node artifacts/CNT-23/validate.mjs --self-test
shasum -a 256 -c artifacts/CNT-23/SHA256SUMS
