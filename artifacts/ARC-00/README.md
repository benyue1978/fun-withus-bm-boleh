# ARC-00 — Portable JSON sample and boundary map

**Issue:** [#26](https://github.com/benyue1978/fun-withus-bm-boleh/issues/26)
**Status:** Scoped ARC-00 portability review PASS at candidate `394057499758d1810a6e7be58540e853616850e`; review findings `ARC-00-REVIEW-01`–`03` are addressed and independently rechecked. Issue #26 remains open pending its workflow acceptance.

## Deliverables

- [Versioned design-only content-pack sample](../../content/packs/arc-00-portable-sample.v0.json)
- [Portable architecture and boundary map](../../docs/planning/01-portable-architecture.md)
- Author implementation/self-review report: [Task 7 report](task-7-report.md)

The pack sample and progress-export example are separate artifacts/contracts. The progress example appears only in the architecture map; it references stable content IDs and is neither nested in nor projected from the content pack. Both examples omit editorial/release/review workflow state, agent/editor identities, and run identifiers. The Day 08 data stays design-only. The unresolved template identity is not guessed or added.

## Pinned inputs

| Input | Exact revision | Blob / SHA-256 |
|---|---|---|
| Accepted DISC-05 graph (`docs/architecture/content-entity-graph.md`) | `07607a425d638c447633fc4c4b3136850feb642e` | blob `a7816e5112ce01ac8096f0255e2226f4c35e058c`; SHA-256 `c6ad3e04bc82093c5f63ca0bac121c7248f1e9b3ab5197ce10a44ea2ecff9f8e` |
| Day 08 fixture concept contract (`docs/design/MVP_GAME_UI_CONCEPTS.md`) | `07607a425d638c447633fc4c4b3136850feb642e` | blob `de1dbfcfab5e28298f30074aa6f9176745ec8af7`; SHA-256 `b8963325532e279bdb773715e863d269f7b9fea518dab3fe7970510f49aab6bd` |
| Day 08 fixture payload (`docs/design/concepts/day08-fixture.json`) | `07607a425d638c447633fc4c4b3136850feb642e` | blob `5dcee7c081342ce16af39305197e8137e61a90e8`; SHA-256 `4f52de72213e32975c1f312c35b2a85061d815648db4ad95f6d7e137913877f4` |
| Day 08 fixture sidecar (`docs/design/concepts/day08-fixture.manifest.json`) | `07607a425d638c447633fc4c4b3136850feb642e` | blob `4af84d76b2adff62f6c1efbc8a3df78da7dfd6fe`; SHA-256 `f8c794575a8cc5a6f39cc1610ad3ee2070a97ffd74fd342dda0d908d86820df9` |
| Accepted architecture handoff base (`docs/planning/01-portable-architecture.md`) | `07607a425d638c447633fc4c4b3136850feb642e` | blob `3d4fb7df37dcf105eb5de7bdc9c1d97395fdeb57`; SHA-256 `b917ae900a41d84ca9964dfcf71ed7614caecc7ac0096254e4296ee4cdf25463` |

## Sample identity and validation

- Content sample SHA-256: `b21e6321a0242fde5fd708f21685ef9e41858645f5ae55e4f810c4f4ddaf3d08`.
- JSON parse: `python3 -m json.tool content/packs/arc-00-portable-sample.v0.json >/dev/null` — **PASS**.
- Fixture references, local sample relationships, payload checksum, and projection-boundary check — **PASS**. The exact command and observed output are in [Task 7 report](task-7-report.md#fixture-reference-and-projection-boundary-check).
- Fresh link check covering the architecture map, packet, and tracked report (including local heading fragments) — **PASS**, 16 local Markdown links checked, 0 failures. Exact executable command, scope, output, and fix-round disposition are recorded in the [Task 7 report](task-7-report.md#fix-round-1-link-check-evidence-and-recheck).
- `git diff --check` — **PASS**.

The content sample demonstrates a portable envelope and exact fixture IDs; it is intentionally not a full 30-edition pack or a production-schema fixture. It includes one of the five Day 08 review prompts. Option keys `a`, `b`, and `c` are fixture-local choice keys, not stable product IDs. `arc-02`, `edition-08`, `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01`, `lex-bm-bungkus-001`, `spark-08`, `review-08-01`, and `day08-concept-fixture-v1` are used only within the design/example boundary defined by the accepted inputs. No template ID/version, source ID, rights record, editorial review record, or unprovided answer-variant ID is minted.

## Current integration candidate

Pre-review author candidate: commit `394057499758d1810a6e7be58540e853616850e0`. Output identities at that commit:

| Output | Git blob | SHA-256 |
|---|---|---|
| [`docs/planning/01-portable-architecture.md`](../../docs/planning/01-portable-architecture.md) | `467121b6cce819554d8a5a0f6a22fbf3a2d4fb7e` | `adf041f8c8c1afa567e065653848faeb16f1267860247b26e3f99f07b6aca7e3` |
| [`content/packs/arc-00-portable-sample.v0.json`](../../content/packs/arc-00-portable-sample.v0.json) | `ed4595063343e23f00791ba7eae4e65c5b8e2558` | `b21e6321a0242fde5fd708f21685ef9e41858645f5ae55e4f810c4f4ddaf3d08` |
| [`artifacts/ARC-00/task-7-report.md`](task-7-report.md) | `320af4b0ab0f80e9eb9b02d993affd9c9b8bd0c0` | `22f95b6f5ae7854f6b9f4556b20400b664a30f10f53d2dd5c27bbbfceae7b7f0` |
| [`docs/README.md`](../../docs/README.md) index | `75c8fbddaa3d3ceb1e3dba2f83c08c18dfdde900` | `08487273ec006062ae318c5cef33a908e4341cc8c156b8ba5ad8f3a7f2e989fd` |

The review packet file is updated in a later evidence-only commit and is not self-hashed. The architecture base, accepted graph, fixture contract, payload and sidecar are pinned above to the merged DISC-05 revision. The tracked Task 7 report contains reproducible link-and-anchor and fixture-reference checks; independent exact-candidate review is recorded below.

## Author self-review and findings

| Finding | Severity | Evidence / disposition |
|---|---|---|
| ARC-00-AUTHOR-01 — Sample is intentionally partial and does not satisfy production cardinalities. | Informational | Explicitly labeled incomplete/design-only in the map and packet; ARC-01 defines schema v1, and no production-pack claim is made. |
| ARC-00-AUTHOR-02 — Fixture template identity remains unresolved. | Open dependency, no defect | Omitted from the sample. No identifier was inferred; ARC-03 and schema work retain the unresolved contract. |
| ARC-00-AUTHOR-03 — Malay copy, rights and learner suitability are unapproved. | Open gate, no defect | The sample remains a design-only fixture; it does not imply qualified Malay-editor approval, rights clearance, or learner validation. |

## Review findings and recheck

| Finding | Severity / evidence | Author disposition | Recheck |
|---|---|---|---|
| `ARC-00-REVIEW-01` — Reproducible link-check evidence missing. The original report used a placeholder command and reported an unsupported count. | S2. Independent reviewer found the placeholder in `task-7-report.md` and the unsupported PASS in this packet. | Addressed in fix round 1: discarded the unsupported historical count, performed a fresh deterministic check over the architecture document and this packet, and recorded the complete runnable command, scope, and observed output in the linked report section. | `/root/arc00_reviewer` re-reviewed exact head `a0b192a084b0640ed71060ca8dc6ed7baee3cc14`: **ADDRESSED**. Reviewer confirmed the command/output are reproducible and granted scoped portability recheck approval. Reviewer did not rerun checks. |
| `ARC-00-REVIEW-02` — The report heading's punctuation generated a fragment that did not match the packet's link. | S3 / Minor. Found in the fix diff by `/root/arc00_reviewer`. | Fixed by changing the tracked report heading to `Fix round 1 link-check evidence and recheck`, which generates the linked fragment. | **ADDRESSED / PASS** — rechecked at candidate `394057499758d1810a6e7be58540e853616850e`; see independent review record below. |
| `ARC-00-REVIEW-03` — The packet/report attributed a durable-recording condition to the reviewer, but the reviewer granted scoped approval without stating that condition. | S3 / Minor. Found in evidence-only review of exact head `b010c0e2121464de593b704ef691d4a57113a4bd` by `/root/arc00_reviewer`. | Corrected by stating the reviewer's scoped approval separately from the repository workflow requirement to record review evidence. No content sample or architecture semantics changed. | **ADDRESSED / PASS** — rechecked at candidate `394057499758d1810a6e7be58540e853616850e`; see independent review record below. |

The reviewer granted scoped approval for the portability recheck; the reviewer did not state durable recording as an additional condition. Repository workflow requires the review, findings, dispositions, and rechecks to be recorded in this tracked packet. The exact candidate has scoped independent portability approval; Issue #26 remains open for its acceptance workflow. Deterministic checks establish parse/link/whitespace properties only; they do not establish semantic truth, content rights, editorial quality, or reviewer performance.

## Independent portability review — candidate `394057499758d1810a6e7be58540e853616850e`

Reviewer: `/root/arc00_final_reviewer` (independent of author). Reviewed the exact candidate outputs listed above, packet revision `0b6f30501c99d7f7c2d248988129c0b5b7028715`, Issue #26, and the accepted DISC-05 inputs at `07607a425d638c447633fc4c4b3136850feb642e`.

**Source pin verification:** graph `a7816e5112ce01ac8096f0255e2226f4c35e058c`; fixture contract `de1dbfcfab5e28298f30074aa6f9176745ec8af7`; fixture payload `5dcee7c081342ce16af39305197e8137e61a90e8`; sidecar `4af84d76b2adff62f6c1efbc8a3df78da7dfd6fe`; architecture base `3d4fb7df37dcf105eb5de7bdc9c1d97395fdeb57`. All match Issue #26 and this packet. Candidate map/sample/report blobs and hashes match the pinned table above.

**Review:** the architecture flow and boundary table identify repository/release projection as content source, static JSON/cache consumption, local domain-produced progress, device adapter storage, distinct progress JSON export/import, and deterministic future migration. Browser/provider APIs remain behind adapters. The progress example is outside the sample pack and references stable content identifiers. The sample relationships resolve against the pinned Day 08 manifest/contract/graph; the unresolved template identity is omitted. It is explicitly partial and design-only. Learner sample contains no review/release statuses, reviewer/editor IDs, agent/run IDs, or progress records. These examples do not establish production schema validity, Malay approval, rights clearance, or learner validation.

**Checks on the exact candidate:** JSON parse passed. The report's exact three-file link-and-anchor script (architecture map, packet, Task 7 report) ran with **16 local links, 0 failures**, confirmed by rerunning the embedded command against the candidate packet. The earlier 20-link count was an erroneous result and is withdrawn. The fixture reference, relationship, payload checksum, and learner projection script passed. `git diff --check origin/main...HEAD` passed. No broader repository check was used to claim this scoped result.

**Finding dispositions:** `ARC-00-REVIEW-01` (S2) addressed: unsupported original link evidence was replaced with an executable scoped script and recorded result. `ARC-00-REVIEW-02` (S3) addressed: report heading now generates the linked fragment. `ARC-00-REVIEW-03` (S3) addressed: reviewer approval is stated separately from the repository's durable-recording requirement. No new findings.

**Verdict:** scoped portability review **PASS** for the Issue #26 ARC-00 deliverables at candidate `394057499758d1810a6e7be58540e853616850e`, subject to the explicitly recorded design-only and partial-sample limits. This is not content, rights, Malay-editor, learner, or production-schema approval. Packet evidence update commit and same-reviewer recheck follow below.

### Same-reviewer recheck of review-evidence packet

Reviewer `/root/arc00_final_reviewer` rechecked the evidence-only packet commit `c85d280d61c7a14715642b70a00fd570d231b4cb` (README blob `d74beedb94031138dcbc222be7ca40801251db18`; packet-only diff: 14 lines added). Recheck confirmed the reviewed candidate and source pins remain unchanged, the recorded verdict is scoped to ARC-00, and the finding dispositions accurately describe the review. Re-ran `git diff --check origin/main...HEAD`: PASS; the earlier 20-link count in this paragraph was erroneous and is superseded by correction commit `cc59ca09e746f5ed1bf94ce86ff763213683617b`, which records the reproducible 16-link result. No new findings; review-evidence packet recheck **PASS**.

### Same-reviewer recheck of corrected evidence packet

Reviewer `/root/arc00_final_reviewer` rechecked packet-only correction commit `cc59ca09e746f5ed1bf94ce86ff763213683617b`, README blob `37cd22231e4bd50d6d934d55ebeaa96fc67c5c1f`. Confirmed the correction identifies the report's reproducible three-file command as **16 local links, 0 failures**; the previously recorded 20 count is explicitly withdrawn. Rechecked that the status and findings 02/03 now record addressed/pass and preserve historical findings. `git diff --check origin/main...HEAD`: PASS. Independently reran local link/heading validation on current working files: 20 links, 0 failures (this is a separate scan and is not represented as the report's embedded command result). No new findings; packet correction recheck **PASS**.

### Final same-reviewer recheck

Reviewer `/root/arc00_final_reviewer` rechecked packet-only clarification commit `44407e352484d19d08bc33797073f92817b29b4c`, README blob `bb153fc64b8c9da5f8d972a1a2935040fc888f16`. Confirmed the earlier 20-link statement is explicitly marked erroneous and superseded by `cc59ca0`, while the reproducible three-file result remains 16 links, 0 failures. `git diff --check origin/main...HEAD`: PASS. No content or architecture files changed; no new findings. Final evidence recheck **PASS**.
