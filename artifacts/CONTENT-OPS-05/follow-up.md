# Follow-up review findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| OPS-F1 | S3 | PR #247 projection instructions omitted the pack generation step | Updated README with generation and verification steps |
| OPS-F2 | S2 | PR #247 initial report could bypass report schema validation | Validate initial and final reports against the pinned schema; regression test |
| OPS-F3 | S2 | PR #247 review scope could differ from dispatch scope | Require exact scope equality; regression test |
| OPS-F4 | S2 | PR #247 recheck could downgrade a blocking finding | Preserve or increase original severity; regression test |

Independent recheck pending. The author cannot close these findings.
