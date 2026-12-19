# Independent candidate QA review

Issue #229. Reviewed source `b0ea085b1ccc1ffb70a4d0417aab3483feb7a9af`, evidence `3c689d02c95d6fd230e6cf8187c3b8c8e078f44f` and correction `6904a8e56e2dc040dc13935b357174c5eed454a7`. Reviewer is separate from evidence author. The evidence commits change documentation only.

## Findings and recheck

- QA-01 · S3 · The original README called the default build a smoke shell. `vite.config.ts:30` selects `local-assembled` by default; `scripts/production-pack.mjs:68–80` returns null for `unconfigured-test`. Correction `6904a8e` identifies the internal assembled candidate and separate test modes. Independently rebuilt with `BM_BUILD_DIR=/tmp/candidate-qa-independent-build pnpm build`, exit 0 with chunk warning. The resulting manifest reports `learner-projection` and `bm-boleh-public-candidate-v1` version `1.3.0`. Closed on recheck.
- No blocking findings identified in the sampled evidence.

## Verification and limits

The source revision resolves to the parent baseline. Checked the documented command names against package scripts and inspected the cited browser tests for offline failure recovery, migration and transfer, responsive entry and keyboard paths. The suite includes distinct modes and fixtures. The README records command results and counts, without raw logs, so the original full-suite execution is not independently established by this review. Independently ran `node --test tests/public-release-build.test.mjs`, 2 passed. The full browser suite and other recorded commands were not rerun here.

Automated role, focus and status assertions do not establish real assistive-technology behavior. Public authorization, hosted rollback, real devices, qualified language review, rights clearance and learner validation remain outside the verified evidence. This review does not authorize launch.
