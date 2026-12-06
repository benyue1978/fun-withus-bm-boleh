# ARC-01 — Portable content schema v1

ARC-01 adds the declared JSON Schema 2020-12 content-pack contract, exact-pinned Ajv 8.17.1 validator, offline `pnpm schema:validate` command, a complete synthetic 30-edition fixture, focused invalid mutations, and a deterministic learner-projection allowlist check.

The generated positive fixture is synthetic conformance data only. It does not assert Malay accuracy, editorial approval, rights clearance, or release eligibility. The ARC-00 v0 sample remains partial/design-only and its Day 08 template identity remains unresolved.

Fix round 1 closes entity ownership, learner-projection parity and HighlightRef closure, typed evidence/review references, ContentVersion coverage, and malformed-projection handling with deterministic negative fixtures.

Implementation and verification details, exact outputs, contract boundaries, and final review disposition are recorded in the [Task 8 report](../../.superpowers/sdd/2026-12-06-engine-foundations/task-8-report.md).

## Final review record

- Initial review of `cc6be21` found S2 findings ARC-01-REVIEW-01 through ARC-01-REVIEW-06.
- Round-1 recheck at `2b40288` closed findings 02–06 and left finding 01 open.
- Round-2 recheck approved exact head `8c837871605e73c9bcb238dee182970a4c526e37`, closed finding 01, and found no new Critical or Important breakage.
- Acceptance is scoped to the schema and validation contract. It does not establish language accuracy, rights clearance, learner validation, or release readiness. Issue acceptance is not public release approval.
- Minor finding ARC-01-REVIEW-07 is deferred for final branch triage: the report introduction says editorial reviews are empty, while the synthetic fixture contains two `not-reviewed` records. No approval is implied.
