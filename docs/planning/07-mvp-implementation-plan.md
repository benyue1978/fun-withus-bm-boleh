# BM Boleh MVP Implementation Plan

> **Status:** Execution plan for the 12-week MVP charter. Agent-role work packages are sized by deliverable and reviewability; no human headcount or FTE is assumed. Work is driven by GitHub Issues. Every package has a distinct artifact and an independent reviewer.
>
> **Delivery rule:** Develop locally, run the documented local checks, open a PR to `main`, and let GitHub Actions run the same checks. Vercel Preview is neither created nor required. Vercel Production remains off until a separate launch decision; merging to `main` is not a public launch.

## Product boundary

The implementation target is the reviewed [MVP charter](00-mvp-charter.md), not a one-screen demo. A credible internal release candidate includes the full learner loop, 30-edition content pack, local progress recovery/transfer, offline use, accessible responsive UI, content integrity, and auditable release evidence. Content production and internal candidate approval are agent-operated capabilities in this project; an independent multi-agent review is the normal release process. It must be described as agent-reviewed, never as human, native-speaker, or qualified-editor approval. Under the current charter, public beta still requires qualified Malay-editor review, rights clearance, and external learner validation. These gates are not staffing assumptions for development; if they are unavailable, finish the internal MVP and keep the public-beta gate explicitly pending.

Editorial workflow labels such as `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` are internal content metadata and build-time policy. They are never displayed in the learner UI. Local development may load clearly separated draft fixtures; an internal MVP candidate manifest may include only packs that pass the independent agent-review workflow and machine gates. Human language review is not an assumed staff role or an internal MVP implementation blocker; it remains a required external gate for public beta under the current charter, recorded separately from agent review.

`release-eligible` means the pack passed the repository's agent and machine gates for an internal MVP candidate. It does not authorize a Vercel Production deployment, public beta claim, or learning-efficacy claim. `released` is reserved for a later, explicitly authorized product release after the separate launch checklist; merging to `main` alone does not set it.

## Execution sequence

| Phase | Issue / package | Depends | Size | Deliverable path | Acceptance evidence | Independent review |
|---|---|---|---|---|---|---|
| W0 | `REPO-01` + `STACK-01` | — | S each | `artifacts/REPO-01/`, `artifacts/STACK-01/`, `docs/architecture/ADR-008-frontend-toolchain.md` | Public repo/settings and toolchain/build spike are evidenced independently; no Preview or Production deployment. | Repository-operations and architecture reviewers |
| W0 | `REPO-02` | `REPO-01`, `STACK-01` | S | `package.json`, lockfile, `src/`, `.github/workflows/ci.yml`, `artifacts/REPO-02/` | Clean install; lint, typecheck, unit, content-audit, build and Chromium smoke; aggregate fails on failed/skipped child. Only a neutral smoke shell is included; it is not approved game UI. | CI/release reviewer |
| W0 | `REPO-03` | `REPO-02` | S | `artifacts/REPO-03/` | Protect `main` with PR and verified `ci`; direct/force pushes blocked; no Preview requirement and Production remains disabled. | Repository-operations reviewer |
| W2 | `DES-02`, `ARC-00` | `DISC-05` | S each | `docs/design/MVP_GAME_UI_CONCEPTS.md`, `docs/planning/01-portable-architecture.md`, fixture and `artifacts/ARC-00/` | One exact Day 08 fixture and a versioned portable sample/map provide the shared design/schema input. | Content/design and portability reviewers |
| W2 | `DES-03`–`DES-05` | `DES-01`, `DES-02` | M/S | Editable repository alternatives, `docs/design/DESIGN_HANDOFF.md`, dated browser captures | Three distinct directions use the identical fixture; the recommended direction covers four template families and full learner states. | Visual-design reviewer |
| W3 | `ARC-01` | `ARC-00` | M | `content/schema/content.schema.json`, valid/invalid fixtures, `artifacts/ARC-01/` | Canonical relationships, cardinalities, IDs and provenance validate; graph report ties to schema revision. | Data-contract reviewer |
| W3 | `ARC-02`–`ARC-06` | Each issue's backlog dependencies | S each | `docs/architecture/`, `content/schema/`, test vectors and `artifacts/<issue-id>/` | Version/history, four template contracts, progress/event ports, review-v1 time rules and accessibility state matrix have portable examples and independent reviews. | Portability, game, engineering, temporal and access reviewers |
| W3 | `DES-08`–`DES-11` | Their exact backlog dependencies, including `ARC-05/06` | S each | `docs/design/DESIGN_HANDOFF.md`, dated captures, prototype path report, `artifacts/DES-*/` | Reproduce repository source; fix known date/state/desktop defects; add responsive/time variants; wire and walk journeys; final five-lens review has no blocking findings. | Independent visual, accessibility, journey/time, and process reviewers |
| W3 | `FONT-01` | `STACK-01`, `DES-03` | S | `public/fonts/`, license notices, `artifacts/FONT-01/` | Exact font revision/hash/license and Malay/UI glyph coverage verified; no runtime font request to an external host. | Licensing/portability reviewer |
| W3 | `QA-01` | `ARC-01` | S | `tools/content-audit/`, `artifacts/QA-01/` | Stable report for schema, graph, provenance, rights state, Unicode spans, hashes and content counts; expected-error fixture passes. | QA/tooling reviewer |
| W4 | `VS-01`, `VS-02`, `VS-05` | `DES-11`, `FONT-01`, and each issue's engine/data prerequisites | M/M/S | `src/`, `artifacts/VS-*/` | Implement designed Today, puzzle, and due-review UI from the accepted handoff; capture named state/viewport evidence. | Visual, game, journey, and time reviewers |
| W4 | `VS-03` | `VS-02` | S | `src/`, `artifacts/VS-03/` | Spark/highlight/save connects to the exact target ID and confirms only after persistence acknowledgement. | Static-graph reviewer |
| W4 | `VS-04` | `ARC-04` | M | `src/storage/`, `artifacts/VS-04/` | IndexedDB journal survives/retries acknowledged actions; memory-only failure is not called saved. This domain/persistence work may proceed in parallel with design handoff. | Persistence reviewer |
| W4 | `VS-06` | `VS-01`–`VS-05` | S | `artifacts/VS-06/` | Independent static, time, learner-journey, process, portability/access review; all S1/S2 findings fixed and rechecked. | Independent five-lens reviewer |
| W5 | `CONTENT-OPS-01` | `ARC-01`, `ARC-03`, `DES-02` | S | `skills/bm-boleh-content-author/`, `docs/content/`, `artifacts/CONTENT-OPS-01/` | Portable author skill completes one schema-valid, hash-bound sample author packet. | Independent content-authoring reviewer |
| W5 | `CONTENT-OPS-02` | `CONTENT-OPS-01`, `ARC-01`, `ARC-03`, `ARC-05`, `VS-06` | S | `skills/bm-boleh-content-review/`, `content/reviews/`, `artifacts/CONTENT-OPS-02/` | Independent review skill records all five required lenses and exact evidence on the sample; findings are dispositioned and rechecked. | Independent content-review workflow reviewer |
| W5 | `CONTENT-OPS-03` | `CONTENT-OPS-02`, `QA-01`, `REPO-02` | S | `tools/content-release/`, `artifacts/CONTENT-OPS-03/` | Deterministic CI gate accepts a valid reviewed sample, rejects required negative fixtures, and emits a clean learner-pack projection. It makes no model call and never authorizes Production. | Independent release-gate reviewer |
| W5–W9 | `TPL-01`–`TPL-04`, `QA-02` | Declared template dependencies, `DES-11`, `FONT-01` | S/M | `src/engine/`, fixtures, `artifacts/TPL-*/`, `artifacts/QA-02/` | Four objectives have reusable contracts, the reviewed UI patterns, and deterministic conformance reports. | Engine and accessibility reviewers |
| W5–W9 | `CNT-01`–`CNT-18` | `CONTENT-OPS-03`, accepted schema/template contracts and prior CNT batches | S/M per backlog row | `content/packs/`, `content/schema/`, `artifacts/CNT-*/` | Every bounded batch is machine-audited and independently reviewed; full manifest proves charter counts and no invalid/dangling/revoked references. | Independent language, graph, answer and journey reviewers |
| W7–W9 | `JOUR-01`, `REV-01`, `OFF-01`, `EXP-01`, `ACC-01`, `GATE-01` | Declared UX, scheduler and implementation dependencies | S/M | `src/`, screenshots and `artifacts/<issue-id>/` | First-use/catch-up, due schedule, offline recovery, transfer, import/export, implemented access and gate status are reproducible. | Journey, temporal, offline, portability, access and release reviewers |
| W10–W11 | `BETA-*`, `MET-01`, `TRI-*` | Real external participants and consent where applicable | S/M | `artifacts/<issue-id>/` | Run only with real consenting participants; otherwise record unavailable evidence. Agents are never counted as learners. | Independent research, privacy, metrics and language reviewers |
| W12 | `FIX-*`, `QA-04`, `QA-05`, `REL-01`–`REL-04`, `DOC-01` | Prior implementation, pack and review findings | S/M | `artifacts/REL-*/`, final audit reports and docs index | Clean-checkout checks pass; final findings rechecked; internal completion and public-beta eligibility are separate decisions; no Production deployment. | Original finding reviewers and independent release reviewer |

## Detailed tasks

### Bootstrap: canonical repository issues

- `REPO-01` and `STACK-01` establish public-repository settings and the exact local toolchain. `REPO-02` depends on both and creates the static app scaffold plus stable local/CI commands. `REPO-03` protects `main` after `ci` exists; its verified settings are recorded at [`artifacts/REPO-03/`](../../artifacts/REPO-03/README.md). It does not enable Preview or Production.
- Acceptance evidence belongs to each issue's `artifacts/<issue-id>/` path. Do not substitute branch state or a green build for an artifact/review record.

### Portable contracts and audit command

- Accept `DES-02` as the shared exact Day 08 fixture and `ARC-00` as the versioned JSON/portability map before `ARC-01` schema v1.
- Keep contracts in their existing issues: `ARC-01` defines canonical content relationships; `ARC-02` defines IDs and version validation; `ARC-03` defines the four template contracts; `ARC-04` defines progress/event ports; `ARC-05` defines scheduler/time behavior; `ARC-06` defines accessibility states. Each has its own bounded output and reviewer in the backlog.
- `QA-01` is the deterministic pack-audit tool. It is not the final whole-MVP review. Its report binds the input pack hash and schema revision and emits stable errors for malformed structure, references, provenance, rights states, Unicode spans and counts.

### First vertical slice

- Complete `VS-01` through `VS-05` as separate Issue-sized steps with their own fixtures and evidence: shell/calendar boundary, puzzle behavior, Spark/save, persistence recovery, and a due review item.

### Agent-operated content loop

Agent authoring, independent review, and internal release eligibility are implementation scope for the internal MVP. Build this loop only after the content schema, template-answer contracts, source fixture, and time policy are stable; it can then proceed alongside template implementation. Do not require a human content team or put model-provider calls/secrets in GitHub Actions.

1. A GitHub content Issue names the bounded batch, accepted input artifact revisions, output paths, required reviewer role, and acceptance evidence.
2. The authoring agent follows `CONTENT-OPS-01` and returns portable content JSON plus source/rights/uncertainty records, hashes, and a reproducible handoff packet.
3. A different agent follows `CONTENT-OPS-02`, reviews the exact content hash through all five required lenses, and records evidence, findings, dispositions, and rechecks. An author cannot approve or close their own findings.
4. `CONTENT-OPS-03` and the pack audit run from `content-audit` in local checks and pull-request CI. The gate checks report shape, revision/hash binding, required handoff and lens evidence, rights fields, graph validity, finding closure, and distinct recorded actor IDs; it emits only an internal eligibility result.
5. The build consumes an allowlisted learner-pack projection. A bundle check inspects generated pack files, the built client bundle, learner copy, rendered DOM, and accessibility tree for workflow labels, reports, reviewer IDs, and eligibility metadata; these remain in repository/CI evidence only.

The CI step verifies recorded structure and hashes; it does not launch the reviewer agent or prove that an agent performed the review, that the actors are genuinely independent, that Malay is correct, or that rights are legally cleared. The skills remain vendor-neutral and GitHub Issues/artifacts are the portable handoff, so a future agent runner can replace the current orchestration without changing the learner pack contract. Every content batch is a small iteration: author packet → audit/review findings → fix/recheck → engine/content integration → next bounded batch.
- The neutral REPO-02 smoke page is not a game UI. Do not start player-facing VS/TPL UI before `DES-11` and `FONT-01` pass; persistence/domain work may proceed where its dependency graph allows. `QA-03` also checks that internal author/review/release workflow labels never surface in learner copy, rendered DOM, or the accessibility tree.
- `VS-06` is the exit review for the working vertical slice. It inspects static relationships, time, learner path, process handoff, and portability/access; blocking findings must be fixed and rechecked before expanding templates or content.

### Agent content operations

- `CONTENT-OPS-01` creates the portable author skill and authoring guide. It describes bounded source research, attribution/usage/rights capture, schema-bound generation, uncertainty reporting, stable IDs, and exact-hash handoff. It includes one small valid sample packet, not a claim of learner validation.
- `CONTENT-OPS-02` creates the independent reviewer skill and report schema with required lens IDs `language-source-evidence`, `static-graph-answer-integrity`, `temporal-release-review-state`, `learner-journey-transfer-recovery`, and `process-portable-handoff`. The handoff lens checks exact dependency/skill revisions, issue and artifact paths, portable output and re-review ownership. The author and reviewers use distinct actor IDs. Every finding has severity, evidence, disposition, fix and recheck.
- `CONTENT-OPS-03` connects structured review evidence to `QA-01` and the existing `content-audit` CI command. It enumerates those exact required lens IDs and tests that omission of each one fails with a stable code. Positive and negative fixtures prove deterministic gates. The result `release-eligible` means only “internal candidate may be built”; it cannot enable a Vercel deployment or claim public approval.
- Keep these as three small Issues, each independently reviewed. No `CNT-*` authoring starts until all three accepted artifacts exist and their revisions are attached to the content Issue.

### Templates, journeys, time and access

- Implement `TPL-01` through `TPL-04` behind the pure engine contract; `QA-02` records expected/actual template conformance. `JOUR-01` and `QA-03` examine the current, missed-day, error, retry, archive and catch-up journeys.
- `REV-01` records deterministic input→`dueAt`/queue vectors; `OFF-01` proves versioned shell/content cache and interrupted update recovery; `EXP-01` proves portable progress round-trip and conflict reporting; `ACC-01` checks the implemented journey against the keyboard/screen-reader/zoom/contrast/target-size criteria.
- `VS-*`, `TPL-*`, `JOUR-*`, and these quality issues remain separate tasks. A broad UI milestone does not replace their issue-level evidence.

### Complete the content pack in bounded batches

- Start `CNT-01` only after `CONTENT-OPS-03` is accepted. Follow every existing CNT dependency in the backlog; each batch is small enough to review, pins exact schema/skill versions, and records source URLs/access dates, source usage limits, evidence links, answer variants/rationale, rights state and uncertainty.
- An independent agent reviews each batch against the required lenses; the author cannot review its own work. The pack audit runs after each batch and again for `CNT-18` and final QA. Do not omit rights-unknown content from the candidate and do not report external editor approval unless an actual qualified editor provides it.

### Internal completion and separate external gates

- Complete `GATE-01` and the W10–11 research issues only when real participants are available and consented. If not, record unavailable evidence and continue internal hardening; agents are never substitute learners.
- In W12, use `FIX-*`, `QA-04`, `REL-01`, `REL-02`, `FIX-03`, `QA-05`, `REL-04`, and `DOC-01` for candidate audit, the five-lens review, fixes/rechecks, and the internal decision. `REL-03` always emits a public-beta eligibility ledger and lists any missing qualified-editor, rights, consent, or learner evidence.
- Acceptance of internal MVP means the charter's local product, content and quality requirements are evidenced. It does not imply public beta, deployment, human language approval, or learning efficacy. Vercel Production remains disabled until a separate explicit launch decision.

### Parallel content work after the engine contract

`ARC-01` freezes the versioned content schema and `ARC-03` freezes the answer/template contracts before any production-shaped content batch. Then the repository content-author skill defines research, drafting, self-audit, and report formats; a separate reviewer workflow and deterministic gate must exist before bulk generation. Content research can proceed in small arcs while progress/runtime and UI work continue. Each authoring agent receives an exact schema revision and a bounded batch (initially one edition or one 7-day arc); it returns canonical JSON plus source URL/access date, stable-ID graph, rights state, uncertainty notes, and an audit report. Independent language/source-evidence, graph/answer-integrity, temporal, learner-journey, and process/portable-handoff reviewers return findings against the exact revision. The pack-audit suite validates the same batch automatically. Findings flow back into schema/fixtures or content as versioned changes, with independent re-review. Only the final workflow marks a pack `release-eligible`; this status stays internal and does not imply human language review.

The pipeline is agent-orchestrated from GitHub Issues and repository skills, not an undisclosed network call from CI. CI deterministically verifies the evidence left by those agent roles, checks that the recorded author and reviewer role IDs differ, that evidence cites the exact content hash, and that required lenses/findings are present and dispositioned. This does not prove the review actually occurred or establish semantic truth, legal rights, or language fluency. CI builds internal candidate packs only from eligible source and does not waive the separate public-beta editorial/research gates in the charter. No API key, public runtime telemetry, or paid AI service is required to run the app or its tests.

## Branch and verification sequence

1. Start from `main` in an isolated `codex/<issue-id>-<slug>` branch/worktree.
2. Use GitHub Issues as the task source; record input artifact revisions and reviewer before changing files.
3. For behavior changes, write a failing test first, verify the expected failure, implement the smallest change, then run focused and full local suites.
4. Ask an agent that did not author the artifact to review the exact diff; fix blocking findings and obtain reviewer recheck.
5. Create a PR linked to its Issue. Required GitHub status is the `ci` aggregate. Do not wait for or require a Vercel Preview deployment.
6. Merge only after required checks pass and blocking review findings are closed. Keep Vercel Production disabled until launch is explicitly approved.

## Stop conditions and truthful claims

- A missing external participant group blocks claims about real learner behavior, not agent-only implementation. Unknown/uncleared third-party content rights block distribution of that content. A qualified Malay editor is not an assumed development role, but the current charter keeps that review as a public-beta gate; continue the internal MVP if nobody is available and report the gate as pending. Production deployment still requires a separate explicit launch decision.
- Repository source reproduction, prototype paths, accessibility audit, browser behavior, and real device storage each require their own evidence. A static frame or passing unit suite cannot stand in for them.
- Do not describe one edition or fixture as the complete MVP. A partial runtime can be called a vertical slice only if its exact scope and remaining charter requirements are listed.
- Do not claim human, native-speaker, or qualified-editor approval unless an identified qualified editor records that decision. Agent approval and its evidence remain explicit and reproducible.
