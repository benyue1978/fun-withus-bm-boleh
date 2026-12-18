# EXT-02 independent review

Reviewed revision `6c0e2f4` for Issue #327. Reviewer role was independent of the export author.

## Findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| EXT02-R1 | S2 | `ci.yml` does not run the exporter check or its tests. A stale packet can pass required CI. | Resolved at `cd0224e`. CI runs exporter check, tests and ESLint. Independently rechecked. |
| EXT02-R2 | S2 | Issue #327 requests unresolved alternatives. The export contains dialogue choices and pending decision notes, but no explicit unresolved alternatives field for reviewers. | Resolved at `cd0224e`. Each item records unresolved alternatives; dialogue candidates are scoped to other accepted responses in the scene. Independently rechecked. |

## Evidence and limits

- `node scripts/editorial-rights-handoff.mjs --check` passed.
- `node --test tests/editorial-rights-handoff.test.mjs` passed (2 tests).
- Export covers 30 morphology examples and all choices across eight dialogue graphs. Source file bytes are pinned by SHA-256 and stale input is rejected. Item IDs are deterministic and unique in this packet.
- Language, culture and rights decisions remain pending. The exporter does not authorize release. Source scopes and original content are included for restricted review.
- Packet is checked into the repository and therefore visible to repository readers. The README explicitly directs completed reviews and personal information to the approved restricted system. No personal review records were observed in the packet. Repository visibility and authorized distribution need separate confirmation before sharing.
- This checks structure and workflow, and provides no qualified language, cultural or rights approval.

## Recheck at `cd0224e`

Exporter check, both handoff tests and ESLint for the exporter and test passed locally. The workflow runs all three checks in required child jobs. The README now identifies the checked-in template as public and directs completed decisions to the restricted workspace. No completed decisions or personal review information were observed. Hosted CI remains subject to the PR run.
