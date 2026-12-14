# DES-02 — Shared Day 08 content fixture

**Issue:** [#46 — DES-02](https://github.com/benyue1978/fun-withus-bm-boleh/issues/46)

**Scope:** One portable design/content fixture for the Day 08 comparison task.
**Status:** Provisional design input. It is not a released pack, approved Malay copy, rights-cleared material, learner research, or a schema-valid content pack.

## Outputs

- [`day-08-fixture.v1.0.0.json`](day-08-fixture.v1.0.0.json) — canonical internal fixture with stable candidate IDs, provisional interaction copy, source/evidence records, explicit rights/editorial state, linked Spark highlight, and a save action that points to the existing target.
- [`validate-fixture.mjs`](validate-fixture.mjs) — deterministic structural validator for ID/reference closure, ordered choices, answer/feedback mapping, highlight scalar offsets/checksum, and explicit blocked gates.
- [`SHA256SUMS`](SHA256SUMS) — output checksums. It excludes this README and itself; the accepted Git commit identifies this packet revision.

The human-readable concept file remains an editable-design handoff. Its Day 08 summary points to the JSON above as the shared content identity so visual directions do not drift onto different prompts or answer choices.

## Exact inputs

| Input | Accepted/source revision | Git blob | SHA-256 | Scope |
|---|---|---|---|---|
| DISC-05 graph/review packet | PR #34 merge `07607a425d638c447633fc4c4b3136850feb642e` | `93560b45e9bd404ef59b00f9e757fb20cf4e2e70` | `2edb8b7f1c9639a155829bc6e3541387157ce6a68b6342be86b632d7478e0a23` | Accepted entity/provenance graph only; does not approve Day 08 language, rights, or release. |
| Existing concept copy | `3dde71e5662cc855e98b13221379e0cc9cd2d313` | `de1dbfcfab5e28298f30074aa6f9176745ec8af7` | `b8963325532e279bdb773715e863d269f7b9fea518dab3fe7970510f49aab6bd` | Provisional copy snapshot used to preserve the prior comparison task. |
| ARC-03 template registry | Accepted with Issue #28 / PR #44 | `da8caaa13c4e5c05aeea393edaec75ff1055f1d0` | `a41d302bc3ec921339bb69df0b150912fea354888d6a60915ee568b218559cab` | Confirms `situation-register.v1` version 1. This fixture is not asserted to conform to ARC-01. |

The earlier ARC-00 sample is a partial design-only artifact introduced by later PR #36. It is not an input to DISC-05 and is not treated as the complete Day 08 fixture.

## Bounded source research and rights

Research actor `/root/day08_source_research` checked DBP/PRPM sources on 2026-12-15 (Asia/Shanghai). The retained PRPM entry supports the general wrapped/packaged meaning of *bungkus*. It does not establish that **“Bungkus, ya.”** is a natural reply in the drink takeaway scenario, or verify the other candidate responses and transfer wording. [DBP/PRPM, Kamus Bahasa Melayu: *bungkus*](https://prpm.dbp.gov.my/Cari1?d=178260&keyword=bungkus)

The PRPM page displays a copyright-reserved notice. No reuse license or written permission was established in this bounded research. The fixture contains no copied dictionary definition or example. Keep source-derived learner text blocked until rights are cleared or the text is independently authored from a suitable source. Rights status is `unknown`; the recorded claim and status do not establish legal permission.

The search did not retain authoritative evidence for the exact cafe pragmatics of **“Bungkus, ya.”**, **“Makan sini.”**, or **“Kurang manis.”**, or for the transfer answer. This is a bounded-search limitation, not evidence that the phrases are invalid. They remain provisional and require qualified Malay-editor review before learner use. The Spark excerpt and prompt/hints/feedback are English layout placeholders; the final Spark must be 180–250 Malay words under the accepted QA-01 tokenizer.

## Verification

Run from the repository root:

```sh
node artifacts/DES-02/validate-fixture.mjs
shasum -a 256 -c artifacts/DES-02/SHA256SUMS
```

Expected validator summary:

```text
DES-02 fixture validation: PASS (IDs/references, ordered choices, answer/feedback closure, Unicode highlight/checksum, save-to-target linkage and retry states, provisional editorial and rights gates).
DES-02 fixture validation: schemaConformance=none; learnerPackEligible=false; releaseEligibility=blocked.
```

This fixture is not a complete v1.2 content pack, so `schema:validate` and QA-01's standalone pack audit do not apply to this JSON object. No schema-conformance result is claimed. `pnpm content-audit`'s default self-test is repository tooling evidence and is not evidence about this fixture.

## Review lenses

- **Static relationships:** `edition-08` → `edition-08-puzzle-01` → step → ordered options/answer candidates/feedback → `lex-bm-bungkus-001`; `spark-08` highlights that target; `saveAction` creates a saved-target record referencing the same ID; `review-08-01` transfers that target to a new context. The local validator checks each included relationship and the exact scalar span.
- **Time and version:** the `2027-02-08` date is deterministic fixture data, not a release date. `fixtureVersion` pins this snapshot. A wording/body change requires a new fixture revision and a renewed source, highlight, rights, and editorial review. No rights expiry or review-validity clock is inferred.
- **Learner journey:** comparison copy describes selection/revision, optional hints in order, candidate-specific feedback, Spark reading, save → write pending → confirmed acknowledgement, pending-retry recovery, and later transfer. A saved record references the existing target; failed or unacknowledged writes are not shown as saved. The accepted-answer evaluator is deliberately absent while the language contract is unreviewed. This artifact does not prove runtime, save recovery, learner comprehension, or learning efficacy.
- **Process and handoff:** the JSON carries exact upstream pins, source/claim/rights IDs, uncertainty, and a bounded reviewer scope so a later authoring task can consume it without guessing. Internal editorial/rights data stay in this `artifacts/` packet and do not enter the learner pack or client bundle.
- **Portability and access:** UTF-8 JSON uses stable locale-tagged IDs and Unicode scalar offsets; it has no Figma-only behavior, framework/browser/database types, network dependency, or model call. Keyboard, screen reader, contrast, and responsive behavior are outside this content-only artifact and remain design/implementation checks.

## Independent review record

The Issue #46 task scope was independently reviewed by `/root/contentops01_dependency_review` (`gpt-6-luna`). Finding `DES02-PLAN-01` (P2, incorrect attribution of the later ARC-00 sample to DISC-05) was fixed in Issue #46's dependency/source text and independently closed against its updated body. This is a plan review only, not the required independent review of this fixture.

Fixture reviewer `/root/day08_fixture_independent_review` (`gpt-6-luna`) reviewed exact candidate `fe1ef87262425825b6267565cfdac75160a157fe` and reported one P2 finding. The finding was fixed and rechecked at exact revision `b2e5e8442f2bce4b12e0f222ea84948b3b38d100`. The reviewer found no other static, temporal, journey, source/rights, process, portability, or claim-boundary findings.

| Finding | Severity and evidence | Disposition / fix | Independent recheck |
|---|---|---|---|
| `DES02-R1` — save journey not represented in canonical JSON. | P2. The concept summary promises `Save bungkus`, but the first fixture omitted a save action and `SavedTarget → target` edge. | Added `saveAction`, a distinct saved-record ID linked to `lex-bm-bungkus-001`, the write-pending/acknowledged states, and pending-retry recovery. The validator and this packet now check and describe that contract. Fixed in `b2e5e8442f2bce4b12e0f222ea84948b3b38d100`. | Closed by `/root/day08_fixture_independent_review` at the same exact revision. The reviewer reran the fixture validator and SHA256 manifest; no remaining findings. |

The final content review is an agent review only. It does not replace qualified Malay-editor review, source-rights clearance, or learner validation.

## Limits

This fixture is an internal design/authoring input only. It does not claim a qualified Malay-editor review, rights clearance, a real agent content review, learner validation, accessibility conformance, release eligibility, or product release. Internal status and source metadata must not be projected into learner UI, accessibility tree, browser storage, or client assets.
