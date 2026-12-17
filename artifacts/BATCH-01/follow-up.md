# BATCH-01 follow-up

| ID | Severity | Evidence | Fix |
| --- | --- | --- | --- |
| BATCH-F2 | S2 | PR #267 CLI fails ESM linking | Default console import and positive CLI smoke test |
| BATCH-F3 | S2 | PR #267 asset can have no rights record | Require an asset rights reference and test rejection |
| BATCH-F4 | S3 | PR #267 nested synthesis can recurse before kind rejection | Reject non-daily inputs before recursion and test no receipt access |
| BATCH-F5 | S2 | PR #267 altered byte-pinned historical validators and QA report | Restore pinned files and package, use a separate bounded validator, run tests in CI, verify QA checksums |

Independent recheck pending. The full release gate remains unchanged.

## Independent recheck

Reviewer /root/game_synthesis_author reviewed `ef7fd0062098ce59b2fbbb6fcecd9dc6d3808c4f`.

| ID | Severity | Independent disposition |
| --- | --- | --- |
| BATCH-F2 | S2 | Resolved. CLI uses the default console export and the positive CLI smoke test passes. |
| BATCH-F3 | S2 | Resolved. Assets without rights references are rejected; regression passes. |
| BATCH-F4 | S3 | Resolved. Non-daily references are rejected before recursive validation; regression checks no receipt access. |
| BATCH-F5 | S2 | Resolved. Full v1.3 validator, audit, package, QA report/checksums and OPS04 contract/run record are byte-identical to `db136067`. Scoped validation is separate and included in CI. |

Verified `git diff --exit-code db136067 ef7fd00` for the pinned paths, `shasum -a 256 -c artifacts/QA-01/SHA256SUMS`, and `pnpm content-audit`. All passed. The content-operations, QA-01 and public schema Node tests passed 50/50, and targeted ESLint passed.
