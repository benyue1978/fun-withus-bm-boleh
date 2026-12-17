# BATCH-01 follow-up

| ID | Severity | Evidence | Fix |
| --- | --- | --- | --- |
| BATCH-F2 | S2 | PR #267 CLI fails ESM linking | Default console import and positive CLI smoke test |
| BATCH-F3 | S2 | PR #267 asset can have no rights record | Require an asset rights reference and test rejection |
| BATCH-F4 | S3 | PR #267 nested synthesis can recurse before kind rejection | Reject non-daily inputs before recursion and test no receipt access |
| BATCH-F5 | S2 | PR #267 altered byte-pinned historical validators and QA report | Restore pinned files and package, use a separate bounded validator, run tests in CI, verify QA checksums |

Independent recheck pending. The full release gate remains unchanged.
