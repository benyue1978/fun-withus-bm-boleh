# ARC-01 — Portable content schema v1

ARC-01 adds the declared JSON Schema 2020-12 content-pack contract, exact-pinned Ajv 8.17.1 validator, offline `pnpm schema:validate` command, a complete synthetic 30-edition fixture, focused invalid mutations, and a deterministic learner-projection allowlist check.

The generated positive fixture is synthetic conformance data only. It does not assert Malay accuracy, editorial approval, rights clearance, or release eligibility. The ARC-00 v0 sample remains partial/design-only and its Day 08 template identity remains unresolved.

Fix round 1 closes entity ownership, learner-projection parity and HighlightRef closure, typed evidence/review references, ContentVersion coverage, and malformed-projection handling with deterministic negative fixtures.

Implementation and verification details, exact outputs, contract boundaries, and final review disposition are recorded in the [Task 8 report](task-8-report.md).

## Final review record

- Initial review of `cc6be21` found S2 findings ARC-01-REVIEW-01 through ARC-01-REVIEW-06.
- Round-1 recheck at `2b40288` closed findings 02–06 and left finding 01 open.
- Round-2 recheck approved exact head `8c837871605e73c9bcb238dee182970a4c526e37`, closed finding 01, and found no new Critical or Important breakage.
- Acceptance is scoped to the schema and validation contract. It does not establish language accuracy, rights clearance, learner validation, or release readiness. Issue acceptance is not public release approval.
- Minor finding ARC-01-REVIEW-07: the report discrepancy is corrected in this revision; the report says the two synthetic records are `not-reviewed` and are not evidence of review or approval. Closed by independent recheck of exact candidate `18b585b5b30b0faf8131144d4bd6fb33f527ae68`: the report wording was verified; no further change required.


## Accepted dependency

Accepted ARC-00 PR #36 merge: `d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7`. Its review packet `artifacts/ARC-00/README.md` is blob `c58760ed5ccda34467e2850d503ad3a5bcc1ab72`, SHA-256 `38de19738f7981805d094dd7035ceb267302fd7ed1fa7b17463a3b9f9f284924`; its partial design-only sample `content/packs/arc-00-portable-sample.v0.json` is blob `ed4595063343e23f00791ba7eae4e65c5b8e2558`, SHA-256 `b21e6321a0242fde5fd708f21685ef9e41858645f5ae55e4f810c4f4ddaf3d08`; its portable map `docs/planning/01-portable-architecture.md` is blob `467121b6cce819554d8a5a0f6a22fbf3a2d4fb7e`, SHA-256 `adf041f8c8c1afa567e065653848faeb16f1267860247b26e3f99f07b6aca7e3`. The Day 08 template identity remains unresolved.

The earlier Issue #27 comment mentions `REV-08`, but the tracked historical review packet records no such finding; the reconciliation is complete: no tracked REV-08 finding exists, and none was invented.

## Independent review — exact candidate 18b585b5b30b0faf8131144d4bd6fb33f527ae68

Reviewer: Codex independent reviewer (not author). Verdict: PASS, scoped to portable schema/validation contract. Reviewed content schema, learner projection schema, validator/build scripts, fixtures, report and Issue #27 historical finding reference. ARC-00 pins were checked against accepted commit `d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7`; Ajv is exactly pinned at 8.17.1. Fixture has two synthetic editorial records, both `not-reviewed`; report expressly states they are not evidence of review or approval. Learner projection is constructed via an explicit allowlist, validated against its schema, and compared with fixture projection. Repository-relative paths derive from the script location; validation is offline. Historical Issue mention of REV-08 has no matching tracked finding; report records that discrepancy without inventing a finding, while tracked REV-07 is the corrected not-reviewed wording.

Commands independently run at the exact candidate: `pnpm schema:validate` PASS (all declared fixtures expected outcomes); `pnpm unit` PASS (2 files, 9 tests); `git diff --check d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7..18b585b5b30b0faf8131144d4bd6fb33f527ae68` PASS; local Markdown link target check PASS (the sole relative link resolves to `task-8-report.md`). Findings: none. No implementation fixes; packet wording and same-reviewer recheck are recorded. Scope limits: does not establish semantic truth, Malay fluency, actual editorial review, rights clearance, learner validation, or release readiness; validator checks structural records and allowlist boundaries, not runtime immutability against arbitrary consumers.


### Review packet recheck

Reviewer rechecked this evidence-only packet at commit `b6fb845e2e58cbc243d1c1c919d69c23d4520989`; REV-08 reconciliation and finding ARC-01-REVIEW-07 are closed. The final packet identity for this review evidence commit is pinned externally in Issue #27.
