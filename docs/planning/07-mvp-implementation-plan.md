# BM Boleh MVP Implementation Plan

> **Status:** Execution plan for the 12-week MVP charter. Agent-role work packages are sized by deliverable and reviewability; no human headcount or FTE is assumed. Work is driven by GitHub Issues. Every package has a distinct artifact and an independent reviewer.
>
> **Delivery rule:** Develop locally, run the documented local checks, open a PR to `main`, and let GitHub Actions run the same checks. Vercel Preview is neither created nor required. Vercel Production remains off until a separate launch decision; merging to `main` is not a public launch.

## Product boundary

The implementation target is the reviewed [MVP charter](00-mvp-charter.md), not a one-screen demo. A credible internal release candidate includes the full learner loop, 30-edition content pack, local progress recovery/transfer, offline use, accessible responsive UI, content integrity, and auditable release evidence. Content production and internal candidate approval are agent-operated capabilities in this project; an independent multi-agent review is the normal release process. It must be described as agent-reviewed, never as human, native-speaker, or qualified-editor approval. Under the current charter, public beta still requires qualified Malay-editor review, rights clearance, and external learner validation. These gates are not staffing assumptions for development; if they are unavailable, finish the internal MVP and keep the public-beta gate explicitly pending.

Editorial workflow labels such as `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` are internal content metadata and build-time policy. They are never displayed in the learner UI. Local development may load clearly separated draft fixtures; an internal MVP candidate manifest may include only packs that pass the independent agent-review workflow and machine gates. Human language review is not an assumed staff role or an internal MVP implementation blocker; it remains a required external gate for public beta under the current charter, recorded separately from agent review.

`release-eligible` means the pack passed the repository's agent and machine gates for an internal MVP candidate. It does not authorize a Vercel Production deployment, public beta claim, or learning-efficacy claim. `released` is reserved for a later, explicitly authorized product release after the separate launch checklist; merging to `main` alone does not set it.

## Execution sequence

| Order | Issue / package | Depends | Size | Deliverable path | Acceptance evidence | Independent review |
|---|---|---|---|---|---|---|
| 1 | `STACK-01` | Existing architecture/charter | S | `docs/architecture/ADR-008-frontend-toolchain.md`; deployment docs/issues | Clean local static-build spike; exact commands/output; docs and Issue #3/#4 no-Preview policy consistent. | Architecture reviewer |
| 2 | `REPO-02` | `STACK-01` | M | `package.json`, lockfile, `src/`, `.github/workflows/ci.yml`, `artifacts/REPO-02/` | Clean install; lint, typecheck, unit, content-audit, build, one Chromium smoke; aggregate fails on child failure/skip; no secrets or deployments. | CI/release reviewer |
| 3 | `CORE-01` | `REPO-02`, Day 08 fixture | M | `src/content/schema/`, `src/engine/`, `content/fixtures/day-08/`, `artifacts/CORE-01/` | TDD red/green; schema/reference/cardinality audit; deterministic fixture outcomes; exact static graph report. | Engine/content graph reviewer |
| 4 | `CONTENT-OPS-01` | `CORE-01` accepted schema + `REPO-02` content-audit | S | `.agents/skills/bm-boleh-content-production/`, `tools/content-review/`, `.github/ISSUE_TEMPLATE/content.yml`, `artifacts/CONTENT-OPS-01/` | Workflow report schema and positive/negative gate fixtures; stale hash, self-review, open S1/S2, unknown rights, missing required lens all fail; valid pack passes. | Independent content-workflow reviewer |
| 5 | `CORE-02` | `CORE-01` | M | `src/engine/`, `src/engine/__tests__/`, `artifacts/CORE-02/` | Each of four templates has TDD evidence, valid/invalid fixtures, hint/wrong/correct/retry/version behavior. | Engine reviewer |
| 6 | `PROGRESS-01` | `CORE-01`, `CORE-02` | M | `src/progress/`, `src/storage/`, `src/time/`, `artifacts/PROGRESS-01/` | Fixed-clock schedule vectors, journal reload/retry/idempotency, memory-only warning, clean-profile export/import diff. | Time/portability reviewer |
| 7 | `UI-01` | `CORE-02`, `PROGRESS-01`, accepted design direction | M | `src/ui/`, `artifacts/UI-01/screenshots/`, `artifacts/UI-01/review.md` | Full journey and viewport/keyboard/accessibility evidence; static, temporal, and learner-journey reviewers independently pass. | Static visual + time + journey reviewers |
| 8 | `OFF-01` | `REPO-02`, `CORE-01`, `PROGRESS-01` | M | `src/pwa/`, `public/`, `artifacts/OFF-01/` | Offline shell/content use, failed update recovery, cache/hash report, service-worker tests. | Offline/runtime reviewer |
| 9 | `CNT-01` … `CNT-18` | `CONTENT-OPS-01`, frozen schema, template contracts | S/M per existing backlog row | `content/packs/`, `content/schema/`, `artifacts/CNT-*/` | Per-batch machine audit and independent agent review; full manifest proves charter counts and no dangling/duplicate/revoked references. | Language, graph, and learner-journey agents distinct from authors |
| 10 | `QA-01` | All implementation/content issues | M | `artifacts/QA-01/`, docs/review log | Fresh clean-checkout verification; whole-branch review/fix/recheck; `ci` green; external learner evidence status explicit; no Production deploy. | Whole-branch independent reviewer |

## Detailed tasks

### Task 1: STACK-01 — choose and record the static stack

- Deliver `docs/architecture/ADR-008-frontend-toolchain.md` with framework, runtime, package manager, exact package-manager/Node pin, static output, router/cache strategy, test tools, portability consequences, and sources.
- Reconcile the no-Preview/local-test/PR/`ci`/no-production-launch policy in `ARCHITECTURE.md`, `AGENTS.md`, `README.md`, roadmap, quality plan, backlog, PR template, and review log. Update Issues #3 and #4 to remove Vercel Preview as gate and defer Production until explicit launch.
- Preserve issue-driven work and add an implementation issue for the agent content-production workflow.
- Acceptance: links and provider policy audit clean; a fresh install can complete one minimal static build; architecture reviewer approves the exact diff.

### Task 2: REPO-02 — scaffold the app and required CI

- Add the selected static app shell, exact design tokens, pinned local fonts/license notices, deterministic scripts, and one small end-to-end browser smoke test.
- Add GitHub Actions with read-only permissions and immutable action references. Publish stable jobs `lint`, `typecheck`, `unit`, `content-audit`, `build`, `browser-smoke`, plus always-running `ci` that fails if any named child fails or is skipped.
- Do not create a Vercel project, Preview deployment, Production deployment, server function, or secret requirement.
- Acceptance: clean install and all scripts pass locally; one accessible route renders at phone and desktop widths; PR CI exposes the expected status contexts; independent release reviewer passes.

### Task 3: CORE-01 — freeze the minimal content contract and fixture audit

- Add only the MVP-required versioned types/schemas for Pack, Arc, Edition, Puzzle, Step, Option/AnswerVariant, Target, LinguisticRecord, EvidenceLink, Source, RightsRecord, Spark, HighlightRef, and ReviewPrompt. Keep editor workflow metadata internal and minimal.
- State exact cardinality: Pack→Arcs→Editions; each Edition has one Puzzle and one Spark as siblings; Puzzle→five ordered Steps; Step→one primary Target plus Options referencing accepted AnswerVariants; Spark→stable HighlightRefs→Targets; ReviewPrompt→one Target; EvidenceLinks bind claims to stable Sources/RightsRecords. Runtime Attempts→Step and selected AnswerVariant snapshot; SavedTarget→Target; ReviewEvent→ReviewPrompt and ReviewSchedule. Completion is derived from progress events.
- Keep static content graph separate from runtime events. Start from the Day 08 fixture to choose required fields, then add only fields needed by the four templates and Charter; no CMS or generalized authoring framework.
- Acceptance: red/green tests for valid/invalid schema and each relationship/cardinality failure; deterministic audit command emits machine-readable JSON with exact input/schema revision and pack SHA-256; CI `content-audit` invokes it; independent graph/engine review passes.

### Task 4: CONTENT-OPS-01 — build the agent author/review/publish workflow

- Add a portable repository skill for research, drafting, self-audit and structured handoff; add separate prompts/checklists for language/evidence, graph/answer-integrity, and learner-journey review.
- Define report evidence with pack SHA-256, schema revision, author role ID, independent reviewer role IDs/lenses, decision, blocker severity, finding IDs/dispositions, and recheck references. CI can verify field presence, IDs differ, artifact hashes match, lenses exist, and no blocking findings remain; it cannot prove semantic truth, legal rights, reviewer independence, or language fluency.
- Define internal states: draft → agent-review-pending → agent-reviewed → release-eligible. Reserve `released` for a separately authorized product release, never a Git merge. Never render these states in learner UI. Rights `unknown` or revoked, stale evidence, self-review, missing lens, or open S1/S2 finding blocks internal release eligibility. Preserve optional human review as a separate evidence type.
- Acceptance: content review script produces an exact artifact/revision report; valid fixture passes; missing review, same author/reviewer ID, stale pack hash, missing lens, unresolved S1/S2, unknown/revoked rights and malformed graph each fail with stable error codes. Independent workflow review passes.

### Task 5: CORE-02 — implement deterministic puzzle evaluation

- Implement template contracts for situation/register choice, word-form/meaning, sentence ordering, and context-to-expression matching behind a pure engine API.
- Preserve stable IDs and answer snapshots in attempts; hints, wrong/correct feedback, retry, edition completion, and Spark-open rules must use chartered contracts.
- Acceptance: each template has valid/invalid fixtures and TDD red/green evidence; test answer variants, distractors, hint outcomes, and versioned attempts; independent engine reviewer passes.

### Task 6: PROGRESS-01 — implement local progress and time rules

- Implement pure timezone/review scheduling vectors plus `ProgressRepository` and IndexedDB adapter; add the local pending-action journal, idempotent retry, save/defer/review events, versioned export/import, and clean-profile conflict report.
- Keep research-event export separate and consent-gated; it is not part of app startup or ordinary progress export.
- Acceptance: fixed-clock tests cover release boundary, profile timezone, +1/+3/+7 schedule, 20:00 deferral, clock rollback, stable equal-deadline order, partial edition, Day 30 with backlog, reload retry, private/quota memory-only path, and import/export diff. Independent time/portability review passes.

### Task 7: UI-01 — implement the full learner journey

- Build the token-driven Jalan Kata responsive interface and Today, Route/Archive, Puzzle, Feedback, Spark/Pocket, Review, history, empty, offline, pending-save, and recovery states.
- Use only the engine and repository interfaces; no hard-coded completion counters, hidden future edition access, editorial badges, streak pressure, or unconfirmed “saved” states.
- Acceptance: Playwright and independent review cover pre-release/no Puzzle CTA; first run; wrong→retry→correct; hint; Spark save/undo; due→answered/empty; missed-day catch-up; any released edition vs locked upcoming edition; non-MYT profile-local due; timezone/DST changes without rewriting `dueAt`; wrong/hinted review reset; defer before/after 20:00; Day 30 with backlog; offline/interrupted-save recovery. Record screenshots at 320/390/768/1440 px; inspect focus, keyboard path, 200% zoom/reflow, contrast pairs, reduced motion, and browser accessibility tree. Do not claim physical screen-reader testing without actually running it.

### Task 8: OFF-01 — implement installable offline PWA behavior

- Cache the shell and each complete released content pack by version/hash. Activate a replacement only after all files validate; retain the prior good cache across interruption/corruption.
- Keep runtime updates provider-independent and avoid remote fonts/assets, vendor SDKs, or Vercel APIs.
- Acceptance: local browser checks prove installability, cold offline start, cached puzzle operation, interrupted update recovery, and stale/corrupt pack rejection; static build/hash report and independent offline review pass.

### Task 9: CNT-01…CNT-18 — author and audit the full pack in bounded batches

- After Tasks 3 and 4 are independently accepted, research and generate batches against the authoring skill while UI/runtime implementation continues. Each CNT issue depends on the exact accepted schema/skill revisions; add issues as needed so no batch exceeds size M.
- Each batch carries source URLs/access dates, source quote limits, independent source cross-checks, context/register notes, variants and rationale, rights status, stable graph references, uncertainty, review findings, and release state.
- Acceptance: per-batch machine audit and different-agent review pass; final pack audit proves all charter counts and no broken/orphaned/colliding references. Record that language review was agent-based unless a real editor contributes evidence.

### Task 10: QA-01 — whole-MVP verification and release record

- Run the documented local commands against a clean checkout, review the full branch independently, resolve or explicitly disposition all findings, and update docs, issue closure, screenshots, and instructions.
- Acceptance: clean PR CI and merge to `main` after all required checks and reviews; leave Vercel Production disabled; report unavailable real-learner validation without claiming it passed. An internal agent-reviewed MVP can be complete while real learner evidence stays unvalidated.

### Parallel content work after the engine contract

Task 3 freezes the minimum schema and answer contract before any production-shaped content batch. Then a repository content-production skill defines research, drafting, self-audit, and report formats; a separate reviewer workflow and deterministic gate must exist before bulk generation. Content research can proceed in small arcs while progress/runtime and UI work continue. Each authoring agent receives an exact schema revision and a bounded batch (initially one edition or one 7-day arc); it returns canonical JSON plus source URL/access date, stable-ID graph, rights state, uncertainty notes, and an audit report. Independent language, content-graph, answer-contract, and learner-journey reviewers return findings against the exact revision. The engine's audit suite validates the same batch automatically. Findings flow back into schema/fixtures or content as versioned changes, with independent re-review. Only the final workflow marks a pack `release-eligible`; this status stays internal and does not imply human language review.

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
- A Figma cloud sync, prototype connection, accessibility audit, browser behavior, and real device storage each require their own evidence. A static frame or passing unit suite cannot stand in for them.
- Do not describe one edition or fixture as the complete MVP. A partial runtime can be called a vertical slice only if its exact scope and remaining charter requirements are listed.
- Do not claim human, native-speaker, or qualified-editor approval unless an identified qualified editor records that decision. Agent approval and its evidence remain explicit and reproducible.
