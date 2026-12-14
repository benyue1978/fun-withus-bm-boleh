# QA-01 — Deterministic content-pack audit

**Issue:** [#31 — QA-01: deterministic content-pack audit](https://github.com/benyue1978/fun-withus-bm-boleh/issues/31)

**Status:** implementation complete; independent review and protected PR checks are the remaining acceptance gates.

**Author role:** `/root` — QA tooling.

**Independent reviewer:** `/root/qa01_independent_review` (`gpt-6-luna`); not the author.

## Delivered outputs

- [Audit implementation](../../tools/content-audit/audit.mjs) and [CLI](../../tools/content-audit/cli.mjs).
- [Stable case manifest](cases.json) and [expected report](expected-report.json).
- [QA-01 test suite](../../tests/content-audit-qa01.test.mjs).
- `pnpm content-audit` is the stable CI entry point. It checks the neutral REPO-02 smoke pack, the accepted v1.0.0/v1.1.0/v1.2.0 schema fixtures, the exact expected report, and ARC-03's four typed templates and 25 response vectors.

The original neutral smoke-pack audit remains a separate learner-bundle boundary check. Schema-bound packs are audited as authoring artifacts and never projected into the smoke shell.

## Audit behavior

The structural pass validates the versioned JSON Schemas, generated learner projection and evaluator consistency, global IDs, source/evidence and rights relationships, review-subject references, version/checksum snapshots, typed interaction/template bindings, NFC strings, and Spark highlight code-point spans and SHA-256 checksums. ARC-03's conformance runner separately checks response routing, malformed/unmatched cases, feedback resolution, and journey-state vectors against the accepted template contract.

Recorded candidate blockers and content checks are reported separately from schema/graph validity:

| Finding | Meaning |
|---|---|
| `RIGHTS-STATUS-001` | A recorded RightsRecord status is not `eligible`. |
| `REVIEW-STATUS-001` | A recorded editorial decision is not `approve`, or expected editorial coverage is absent. |
| `PROV-ATTRIBUTION-001` / `PROV-USAGE-001` | Required attribution or recorded usage basis is blank or absent. |
| `PROV-EVIDENCE-SUBJECT-001` / `PROV-EVIDENCE-MULTI-001` | Evidence does not resolve to exactly one typed subject, or a link is reused by multiple subjects. |
| `PROV-RIGHTS-SUBJECT-001` / `PROV-RIGHTS-MULTI-001` / `PROV-RIGHTS-REF-001` | A RightsRecord has a missing, mismatched, or multiply referenced typed subject. Multiple historical rights records remain representable; duplicate currently eligible records for one subject are ambiguous. |
| `NFC-STRING-001` / `CONTENT-UNICODE-001` | Authored strings are not NFC-normalized or contain ill-formed Unicode. |
| `GRAPH-HIGHLIGHT-001` | A Spark highlight has an orphan, empty, out-of-range scalar span, or stale body checksum. Offsets count Unicode scalar values, not UTF-16 code units. |
| `WORDCOUNT-SPARK-001` | A Spark body is outside the 180–250 word interval from the content backlog. |
| `INTERACTION-TEMPLATE-001` and related `INTERACTION-*` / `FEEDBACK-*` IDs | A typed interaction, answer route, or feedback reference conflicts with its pinned template. |

Word counting uses `unicode-word-token-v1`: Unicode letter/mark/number runs count as words; internal apostrophe and hyphen variants keep a compound token together. Bounds are inclusive. The report stores counts and paths, not authored text.

Findings are sorted by stable code and location, grouped by code/severity, and contain at most five example paths plus an omitted-location count. Input and dependency digests use exact file bytes. The report contains no run time, machine path, model identity, or content copy.

## Commands and exit behavior

```sh
pnpm content-audit
pnpm content-audit --pack path/to/content-pack.json --json
pnpm content-audit --pack path/to/content-pack.json --projection path/to/learner-projection.json --evaluator path/to/evaluation-manifest.json --write-report artifacts/QA-01/local-report.json
```

The default command is a deterministic self-test. Its expected report deliberately records that the synthetic schema fixtures are structurally valid while their recorded rights/editorial fields and short synthetic Sparks block candidate eligibility. The command passes when those known outcomes and exact dependency/input hashes reproduce. It does not silently treat those fixtures as releasable content.

Standalone mode accepts a source pack JSON plus optional explicit learner-projection and evaluator JSON. Missing derived artifacts are generated from the source pack for validation. Exit code `0` means structural and recorded candidate checks are clear, `1` means structural/input validation failed, and `2` means structure passed but recorded candidate/content gates remain blocked. `--json` writes the report to stdout; `--write-report` writes it to a repository-relative path.

## Evidence

The expected report is deterministic at the pinned fixture and dependency revisions. It covers all three accepted schema versions, checks ARC-03 v1.0.0 with four templates and 25 responses, and preserves a separate neutral runtime smoke result. Specialized negative tests cover missing required fields, duplicate IDs, dangling/multiply matched evidence, source attribution/usage basis, NFC, code-point spans/checksums, rights/editorial blockers, word-count edges, typed-template mismatch, duplicate active rights matches, duplicate JSON keys, malformed UTF-8, and unsafe numeric tokens.

The sample complete-pack fixtures currently record 140 unknown rights entries, 591 unresolved editorial-coverage/status findings, 140 missing permitted-use entries, and 30 short synthetic Sparks per schema version. Across the three versions the report records 90 Spark word-count findings. These are expected fixture limitations, not a release candidate.

## Static, temporal, journey, and portability review boundary

- **Static graph:** typed subject cardinality, ID/reference resolution, exact projection/evaluator agreement, typed response/template binding, and highlight spans are deterministic checks.
- **Temporal/version:** v1.1/v1.2 immutable pack/entity checksums are checked. Historical expired/revoked rights records remain representable. The current accepted schema does not define a complete effective-rights interval or review-expiry policy; QA-01 reports recorded status and date fields without inferring legal permission or review validity from wall-clock time.
- **Journey/process:** ARC-03 vectors cover ready, hints, submit, accepted/rejected/unmatched, retry/exit, debrief/exit, and interruption recovery contract states. QA-01 validates authored artifacts; it does not exercise a rendered learner journey or claim an agent actually performed a review.
- **Portable handoff:** the audit is plain Node ESM over UTF-8 JSON, uses stable codes and relative paths, hashes exact inputs, and emits deterministic JSON suitable for local or CI use. No backend, database, hosted service, or model-specific runtime is required.
- Agent checks do not establish Malay fluency, factual truth, qualified Malay-editor approval, copyright/license clearance, learner comprehension, or accessibility conformance. `recorded-fields-clear` is not `release-eligible`; merge and this tool never authorize Production.

## Independent review record

| Artifact/revision | Independent role | Result |
|---|---|---|
| Issue #31 dependency recheck | `/root/arc02_issue_plan_review` | ARC-03 merge and nine artifact pins match; no stale blocker. |
| `8fe4b9ee4eb220d394e8159f7625701bcda63861` | `/root/qa01_independent_review` | Found `QA-01-R1` (P2): standalone exit status conflated structural failure and candidate blockers. Fixed in `b55d3ef42f746ec64b0b2708dec56d19743845c2` with exit code 1 for structural/input failure and 2 for recorded candidate/content blockers; added CLI-level exit assertions and this contract text. |
| `b55d3ef42f746ec64b0b2708dec56d19743845c2` | `/root/qa01_independent_review` | Independently rechecked `QA-01-R1`: closed. Confirmed missing input exits 1, structural-invalid exits 1, structurally valid candidate-blocked exits 2, default self-test and packet hashes pass, all 29 QA-01 tests pass. No remaining blocking findings across the requested review lenses. |

## Reproducible verification

Toolchain pins remain Node `24.21.0` and pnpm `12.9.1` from `package.json`. Local verification at fix revision `b55d3ef42f746ec64b0b2708dec56d19743845c2` passed:

| Command | Result |
|---|---|
| `pnpm lint` | Passed. |
| `pnpm typecheck` | Passed. |
| `pnpm unit` | Passed: Vitest 9/9 and Node tests 39/39, including 29 QA-01 cases and CLI exit-code assertions. |
| `pnpm content-audit` | Passed deterministic expected-report check; 3/3 schemas structurally pass, synthetic candidate blockers and 90 short-Spark findings are retained in the report. |
| `pnpm schema:validate` | Passed every existing positive/negative fixture against expected stable error IDs. |
| `pnpm template:fixtures:arc03` | Passed; regenerated the accepted ARC-03 fixture without a tree change. |
| `pnpm template:conformance:arc03` | Passed: 4 templates, 25 response cases (accepted 5, rejected 5, unmatched 15). |
| `pnpm build` | Passed production static build. |
| `pnpm browser-smoke` | Passed 2/2 neutral-shell offline/recovery browser checks; this is not game UI verification. |
| `git diff --check` | Passed. |

The independent QA/tooling review is complete at the revisions above. Hosted PR checks are still required before acceptance; this table is local author verification only.

Verify the packet hashes from the repository root with:

```sh
shasum -a 256 -c artifacts/QA-01/SHA256SUMS
```

`SHA256SUMS` excludes this README and itself. The accepted commit and review record identify the README revision; every implementation, case, expected-report, and test output is included.
