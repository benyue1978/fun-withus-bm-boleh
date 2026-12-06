# Verifiable MVP Task Backlog

> GitHub Issues is the canonical work queue for this project. This repository backlog remains the portable source for task IDs, role, dependencies, output, acceptance evidence, size, and reviewer; each active Issue links its row and accepted artifact. Do not operate a second tracker as a competing source of truth.

## How to use it

- **Role** means the capability to apply, not a person or team-size assumption. A worker and reviewer must be different agents for the same artifact.
- **Size:** XS = one narrow bounded change; S = one small work package; M = a batch that must remain independently reviewable. Split anything that grows beyond M. Size is relative scope, not person-hours or team capacity.
- **Acceptance evidence** is required in addition to “done”: schema report, frame link, screenshot, content manifest, structured observations, or reproducible command/output.
- **Dependency IDs** are hard prerequisites. Parallelize independent IDs; serialize shared-write work until its artifact handoff and required review are complete. The plan does not assume a fixed team size or agent concurrency.
- **Review:** P0/P1 defects block acceptance; reviewer records finding IDs and rechecks fixes. Content marked editor-pending cannot be described as publication-approved.
- **Portable evidence:** store canonical document outputs under `docs/<domain>/`, pack/schema outputs under `content/packs/` and `content/schema/`, tooling under `tools/`, and each task's acceptance packet at `artifacts/<task-id>/`. When a row does not name a more specific output path, its default deliverable is `artifacts/<task-id>/README.md` plus all source/evidence files referenced there; do not leave task outputs in an agent-local scratch area. Every acceptance record names repo-relative paths plus revision/commit. Figma outcomes include page/frame name and ID, viewport, version/date, and a repo screenshot; no result may exist only in chat or a vendor canvas.
- **Inputs in tracker migrations:** the `Depends` IDs are the hard input set. When copying a task to another tracker, attach the accepted artifact path and revision from every dependency to that task; root tasks use the existing indexed docs or a clearly named external input. Do not treat a dependency as satisfied by status alone without its output artifact.
- **GitHub Issue fields:** form titles use `[TASK]`, `[BUG]`, or `[CONTENT]`; the canonical backlog ID is required in the Issue body because forms cannot generate titles from submitted fields. The body records role, dependency IDs and artifact revisions, deliverable path, acceptance evidence, size, reviewer, risks/blockers, and completion evidence. Link the implementing PR with `Closes #N` or `Refs #N`. Use task, bug, and content/editorial forms; route security reports only through private vulnerability reporting, not a public Issue form. Issue forms warn against posting PII, credentials, learner records, answers, notes, or private research data. See the canonical label catalog and bootstrap script in `.github/labels.md` and `scripts/github/bootstrap-labels.sh`.

## W0 — Repository bootstrap

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| REPO-01 | Repository operations | — | S | Create/link public `benyue1978/fun-withus-bm-boleh`; verify `origin`, default branch, Issues, task/bug/content forms, labels from `.github/labels.md` created with `scripts/github/bootstrap-labels.sh`, secret scanning/push protection, dependency alerts, and `SECURITY.md` private vulnerability-reporting instructions. Require PRs and disallow force-push/direct-push; configure status-check rules only after REPO-02. Evidence: public URL, `git remote -v`, one sample Issue, and settings checklist. | Repository-operations reviewer |
| STACK-01 | Architecture + client | — | S | Record frontend framework/runtime, package manager pin/lockfile, static build output, PWA/service-worker strategy, cache key/integrity/update recovery, test commands, and eventual Vercel static-host path in ADR-008. Evidence: clean static-build spike, exact commands/output, and independent portability/DX review; no backend/database or deployment. Offline interruption/stale-cache fixtures and content hashes/cache headers are implementation evidence for REPO-02/OFF-01, not this stack-selection spike. | Independent architecture reviewer |
| REPO-02 | Client + release engineering | REPO-01, STACK-01 | S | Minimal static PWA scaffold builds locally; GitHub Actions publishes stable jobs (`ci`, `lint`, `typecheck`, `unit`, `content-audit`, `build`, `browser-smoke`) with `ci` aggregating the six checks and failing if any is failed or skipped. No Vercel Preview is created or required; Production remains disabled pending a separate explicit launch decision. Evidence: reproducible local build and exact GitHub check contexts. CI evidence does not prove Malay accuracy, rights clearance, or that an agent actually performed a review. | Independent release reviewer |
| REPO-03 | Repository operations | REPO-02 | S | Apply branch rules requiring PRs and the latest `ci` aggregate; disallow force-push/direct-push; document independent agent review evidence. Keep Vercel Production disabled. Any future Production launch requires a separate explicit decision and launch task; a merge to the protected branch is not authorization. Verify a failed/skipped-check PR is blocked. Evidence: settings export/checklist and blocked-check PR. No Preview or Production deployment evidence is expected. | Independent repository-operations reviewer |

## W1 — Discover and frame

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| DISC-01 | Product | — | S | Seed inputs: `docs/README.md`, `docs/research/unedo-product-teardown.md`, `docs/design/DESIGN_STRATEGY.md`. `docs/research/learner-brief.md`; separates evidence, assumptions, unknowns, target learner and non-goals. | Product reviewer |
| DISC-02 | UX research | DISC-01 | S | Interview guide and consent/data-minimization note; every question maps to a decision and avoids collecting unnecessary PII. | Research reviewer |
| DISC-03 | UX research | DISC-02 | M | 8–10 discovery sessions if participants available; anonymized synthesis includes n/N, dissent and assumption changes. If unavailable, records recruitment blocker without simulated findings. | Independent research reviewer |
| DISC-04 | Product | DISC-03 | S | Decision record for first learner, use case, language policy, calendar and success hypotheses; links evidence or marks unresolved. | Independent product reviewer |
| DISC-05 | Architecture + content | DISC-01 | S | Static entity graph and initial provenance inventory; each relationship has stable ID proposal and cardinality. | Data-model reviewer |
| EXT-01 | Product + language QA | DISC-01 | S | `docs/research/malay-editor-review-brief.md` defines qualification criteria, review scope, per-item decision format, rights/context checks and desired W6–W9 handoff dates; records editor availability as confirmed or blocked, without fabricated approval. | Independent language QA reviewer |

## W2 — Compare the experience

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| DES-01 | UX design | DISC-04 | S | First-visit, daily, missed-day, due-review and recovery journey map; each step has trigger, state, next action and exit. | Journey reviewer |
| DES-02 | Content + language QA | DISC-05 | S | Exact shared Day 08 fixture in `MVP_GAME_UI_CONCEPTS.md`; prompt, choices, answer variants, hints, feedback, transfer, provenance state all filled. | Malay/content reviewer |
| DES-03 | Visual design | DES-01, DES-02 | M | Editable Figma Direction A / Jalan Kata: compare the shared Day 08 task against both alternatives, then specify the selected direction across the complete MVP learner journey, error/recovery/time states and 320/390/768/1440 layouts. Record source page/frame IDs in `docs/design/FIGMA_HANDOFF.md`; dated repo exports and independent review evidence required before acceptance. | Visual-design reviewer |
| DES-04 | Visual design | DES-01, DES-02 | S | Editable Figma Direction B / City Signal comparison screen using the identical Day 08 fixture and task; document hierarchy, game cue, readability cost and why it is or is not selected. No duplicate full journey is required unless learner evidence changes the direction. | Visual-design reviewer |
| DES-05 | Visual design | DES-01, DES-02 | S | Editable Figma Direction C / Pocket Quest Log comparison screen using the identical Day 08 fixture and task; document text-first/material character, game readability cost and why it is or is not selected. No duplicate full journey is required unless learner evidence changes the direction. | Visual-design reviewer |
| ARC-00 | Architecture + portability | DISC-05 | S | W2 schema v0 and portability map in `docs/planning/01-portable-architecture.md`: serialize one shared fixture as versioned JSON; map canonical content/progress IDs, producer/consumer boundaries, export/import and future migration; keep browser/vendor types behind adapters. Acceptance: a portable sample and a diagram/table of source, storage, UI and export boundaries; cite the sample and contract revision. | Independent portability reviewer |
| DES-06 | UX research | DES-03, DES-04, DES-05 | M | 5–8 concept sessions when recruitable; fixed task, preference plus comprehension evidence, n/N, no selection by preference alone. | Independent research reviewer |

## W3 — Freeze portable contracts

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| ARC-01 | Architecture | ARC-00 | M | `content/schema/content.schema.json` v1 expands the W2 portability map: Pack (fixed edition timezone/release slot), Arc, Edition, Target, LinguisticRecord, template/step/answer variant, Spark/HighlightRef, transfer prompt, Source/EvidenceLink with discriminated one-of subject refs, creator/attribution metadata and usage mode, RightsRecord for source/asset subjects, EditorialReview and immutable content version; valid/invalid fixtures and cardinality/provenance report. | Data-contract reviewer |
| ARC-02 | Architecture | ARC-01 | S | Stable ID/history policy; conformance examples cover immutable release versions, highlight body offsets/checksums, attempt snapshots, version retirement, rights redaction and migration events. | Portability reviewer |
| ARC-03 | Game design/engineering | ARC-01 | S | Four template contracts with objective, input, answer normalization, hint, rationale and keyboard interaction. | Game-system reviewer |
| ARC-04 | Architecture | — | S | Seed input: `docs/design/PRODUCT_AND_ENGINE_ARCHITECTURE.md`. Define `ProgressRepository` journal-aware `WriteOutcome`, local `pendingActions` recovery journal, and local-only research `EventSink`; specify `research-events-v1.json` separately from `PortableProgressFile`, event allowlist including initial/subsequent `session-start`, `sessionId`, UTC/timezone/localDate, activation-timezone D7 window, study pseudonym, local consent/revocation record, explicit export/deletion, consent-based external retention, and prove no network upload. No browser or vendor type crosses the domain boundary. | Engineering/DX reviewer |
| ARC-05 | Product + architecture | DISC-04 | S | `review-v1` decision record covers pack-local 00:00 edition release immediately before/at boundary, profile-local review date/05:00 slot, +1/+3/+7 stages, reset, defer edges, device-clock jumps, timezone/DST, equal-deadline stable queue ordering, Day30 and revised/withdrawn content; input→expected-state/`dueAt`/queue-order vectors. | Temporal-logic reviewer |
| ARC-06 | Accessibility | DES-01 | S | State and responsive matrix at 320/390/768/1440; keyboard/screen-reader/reduced motion/200% zoom and 44×44 CSS px target evidence; WCAG 2.2 AA color-pair report: SC 1.4.3 text ≥4.5:1 (large text ≥3:1; ≥24 CSS px regular or ≥18.66 CSS px bold), SC 1.4.11 meaningful control/state and graphic indicators ≥3:1 against adjacent colors; ratios computed without rounding, with criterion exceptions noted. | Accessibility reviewer |

## W4 — Prove the vertical slice

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| VS-01 | Client | ARC-01, ARC-04, DES-01 | M | Today → Puzzle → Feedback shell with semantic selected/submitting/error states and the pack-local prelaunch/00:00 Day 01 boundary; screen captures or recording at 390 and 1440 include just-before/at-boundary outputs. | Journey/accessibility reviewer |
| VS-02 | Client + game | ARC-03 | M | First situation/register puzzle uses versioned JSON, all answer variants and targeted distractor rationale; evidence from valid and invalid fixture. | Game reviewer |
| VS-03 | Client + content | VS-02 | S | Spark text/highlight/save connects to same target ID; save confirmation appears only after repository acknowledgement. | Static-graph reviewer |
| VS-04 | Client | ARC-04 | M | IndexedDB adapter persists attempt/save across reload and has a `pendingActions` write journal; acknowledged pending actions recover/retry after reload, memory-only fallback warns reload may lose it, and commit/retry is idempotent. Evidence includes offline/reload walkthrough for both outcomes. | Persistence reviewer |
| VS-05 | Client + game | ARC-05, VS-04 | S | Due review screen supports one new-context item and displays why it is due in learner-friendly language. | Time/journey reviewer |
| VS-06 | Quality | VS-01–VS-05 | S | End-to-end vertical slice review log covering static relationships, time, learner journey, production/handoff and portability/access as applicable; severity, fixes and recheck result attached. | Independent reviewer |

## W5 — Author the first arc, build template 1

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| TPL-01 | Client + game | VS-06 | M | Situation/register template finalized with reusable state contract; two distinct fixtures conform without UI-specific content copy. | Template reviewer |
| CNT-01 | Content author | ARC-01, ARC-03 | M | Editions 01–03 introduce 15 unique target IDs (five each); 2–3 linked linguistic records per target, evidence links, first-step IDs and an allocation manifest pass schema/reference audit. | Content graph reviewer |
| CNT-02 | Content author | CNT-01 | S | Sparks 01–03 written to 180–250 Malay words each, linked highlights and scene sources; editor status explicit. | Malay/content reviewer |
| CNT-03 | Content author | CNT-01 | M | Puzzle steps 01–03 with accepted answers, two-level hints, distractor rationale and one new-context transfer prompt per unique target. | Language/game reviewer |
| QA-01 | Tooling | ARC-01 | S | Pack audit emits missing field, duplicate ID, dangling or multiply matched evidence/rights subject, missing source attribution/usage basis, non-NFC Spark body, orphan/invalid Unicode-scalar highlight span or SHA-256 checksum, unresolved rights/review and word-count errors; sample expected-output report checked. | QA/tooling reviewer |

## W6 — Add morphology and sentence ordering

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| TPL-02 | Client + game | ARC-03, TPL-01 | M | Word-form/meaning template supports reviewed forms and meaningful feedback; keyboard and screen-reader flow recorded. | Template/accessibility reviewer |
| TPL-03 | Client + game | ARC-03, TPL-01 | M | Sentence-order template supports documented accepted natural variants and deterministic scoring; conformance fixture report attached. | Language/game reviewer |
| CNT-04 | Content author | CNT-01–CNT-03 | M | Editions 04–07 introduce 20 unique target IDs (five each); linked records and allocation manifest reconcile to 35 cumulative Arc 1 targets without duplicates. | Content graph reviewer |
| CNT-05 | Content author | CNT-04 | S | Sparks 04–07 and puzzle steps 04–07 pass schema/word count/link checks; add 20 target-specific transfer prompts, per-item evidence and rights state. | Content/language reviewer |
| LANG-01 | Qualified Malay editor (external gate) | CNT-05 | M | Per-item decisions for Arc 1's 35 targets, linguistic records, puzzle copy, transfer prompts and Sparks; signed manifest or explicit unavailable/revision blocker. | Independent language QA reviewer |
| QA-02 | Client + quality | TPL-02, TPL-03 | S | Template conformance vectors for normalization, punctuation/case, hints, retry and accepted variants; expected vs actual output report. | Independent game reviewer |

## W7 — Complete template breadth and return journeys

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| TPL-04 | Client + game | ARC-03, TPL-01 | M | Context-to-expression matching template; same learning target references and same completion contract. | Template reviewer |
| JOUR-01 | UX + client | DES-01, VS-06 | M | Today, Archive and catch-up journeys for first-time/current/missed-week states; linked frame and implemented states. | Journey reviewer |
| CNT-06 | Content author | CNT-04 | M | Arc 2 editions 08–14; allocate 35 new target IDs and five per edition, 2–3 linguistic records per target, evidence links, and exact Day 08 IDs reconciled with the design fixture. | Static/time reviewer |
| CNT-07 | Content author | CNT-06 | M | Sparks and five-step puzzles for Editions 08–14; five prompt records per edition, 35 new-context reviews, per-item rationale, source/version refs, 180–250-word checks and pack audit; agent-reviewed, editor-pending. | Malay/editorial reviewer |
| LANG-02 | Qualified Malay editor (external gate) | CNT-07 | M | Per-item decisions for Arc 2's targets, linguistic records, puzzle copy, transfer prompts and Sparks; signed manifest or explicit unavailable/revision blocker. | Independent language QA reviewer |
| QA-03 | Quality | TPL-01–TPL-04, JOUR-01 | S | Cross-template review report walks correct, wrong, hinted, quit/resume, archive and catch-up flows; includes static, time, journey, process and access findings. | Independent reviewer |

## W8 — Expand and run formative review

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| CNT-08 | Content author | CNT-06 | M | Arc 3 editions 15–17: 15 new targets, linked linguistic records, evidence, puzzle steps and 15 transfer prompts; pack-audit report attached. | Content graph reviewer |
| CNT-09 | Content author | CNT-08 | S | Sparks 15–17 with linked highlights and source metadata; word-count and reference report attached. | Malay/content reviewer |
| CNT-10 | Content author | CNT-08 | M | Arc 3 editions 18–21 with 20 new targets, linked records, answer variants, evidence, puzzle steps and 20 transfer prompts; arc manifest resolves. | Content graph reviewer |
| CNT-11 | Content author | CNT-10 | S | Sparks 18–21 with linked highlights and source metadata; word-count and reference report attached. | Malay/content reviewer |
| LANG-03 | Qualified Malay editor (external gate) | CNT-11 | M | Per-item decisions for Arc 3's targets, linguistic records, puzzle copy, transfer prompts and Sparks; signed manifest or explicit unavailable/revision blocker. | Independent language QA reviewer |
| RES-01 | UX research | VS-06 | M | 8–10 formative task sessions when recruitable; observations grouped by first-session, hint/error, save, review, catch-up and access needs. | Research reviewer |
| DES-07 | Visual design + research | DES-06, RES-01 | S | Concept decision record with five-lens scorecard, unresolved tradeoffs and chosen/reopen criteria; no score-only decision. | Independent design reviewer |

## W9 — Finish the pack, review, offline and portability

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| REV-01 | Game + client | ARC-05, VS-05 | M | Input→UTC `dueAt` and stable queue-order vectors for +1/+3/+7, equal deadlines, stage reset, 04:59/05:00/20:00 boundaries, defer, DST/timezone shift, backward/forward device-clock jumps, Day 30 and revised/withdrawn prompts; deterministic expected/actual report. | Temporal reviewer |
| OFF-01 | Client | VS-04 | M | Versioned content cache and offline reading/play; interruption report covers integrity/version mismatch, interrupted service-worker update, stale-cache messaging, private browsing/disabled IndexedDB, quota/eviction, reload after a journaled pending write (restores/retries), reload after a memory-only failure (explicit warning), and import into a clean profile; no confirmed progress is lost. | Offline reviewer |
| EXP-01 | Client + architecture | ARC-02, VS-04 | M | Progress export/import preview, version validation, idempotent merge and conflict report; fixture round-trip diff is clean. | Portability reviewer |
| ACC-01 | Client + accessibility | ARC-06, VS-06, JOUR-01, REV-01, OFF-01 | M | Implementation pass sheet for core journeys covers keyboard, screen reader/status, reduced motion, 200% zoom, target size, and rendered CSS color pairs for text plus meaningful controls/states/graphics. Report unrounded WCAG 2.2 AA SC 1.4.3/1.4.11 contrast ratios by implemented state, applicable exceptions, audit method, artifact revision and screenshot or reproducible output; findings have severity and evidence. | Accessibility reviewer |
| CNT-12 | Content author | CNT-10 | M | Arc 4 editions 22–24: 15 new targets, linked records, variants, evidence, puzzle steps and 15 transfer prompts; pack audit attached. | Content graph reviewer |
| CNT-13 | Content author | CNT-12 | S | Sparks 22–24 with target highlights and source metadata; word-count and reference report attached. | Malay/content reviewer |
| CNT-14 | Content author | CNT-12 | M | Arc 4 editions 25–28 with 20 new targets, linked records, answer variants, evidence, puzzle steps and 20 transfer prompts; arc manifest resolves. | Content graph reviewer |
| CNT-15 | Content author | CNT-14 | S | Sparks 25–28 with linked target highlights and source metadata; word-count and reference report attached. | Malay/content reviewer |
| CNT-16 | Content author | CNT-14 | S | Capstone Days 29–30 each contain a five-step puzzle instance (ten capstone steps total); manifest proves only existing target IDs are reused and no duplicate first-transfer prompts are created. | Learning/content reviewer |
| CNT-17 | Content author | CNT-16 | S | Capstone Sparks 29–30 connect at least two earlier targets; link graph and word-count report attached. | Content graph reviewer |
| LANG-04 | Qualified Malay editor (external gate) | CNT-17 | M | Per-item decisions for Arc 4 plus synthesis Days 29–30; confirm reused target IDs and approve new contexts, Spark copy and answer models; signed manifest or explicit unavailable/revision blocker. | Independent language QA reviewer |
| CNT-18 | Content QA | CNT-01–CNT-17 | M | Whole-pack audit at `artifacts/CNT-18/`: prove 30 editions × one puzzle × five ordered steps; four templates assigned 7–8 editions each; 150 total steps including ten synthesis steps; 140 unique targets with five first introduced on each of Days 01–28; exactly one first-transfer prompt per unique target; 280–420 linked linguistic records; 30 editions × one Spark. Include allocation report, all typed evidence subject/source references and provenance, every highlight ID and NFC body span/checksum. | Independent content reviewer |
| GATE-01 | Release | CNT-18, OFF-01, EXP-01, REV-01, ACC-01, QA-03, EXT-01, LANG-01–LANG-04 | S | Closed-beta entry packet includes static graph, scheduler vectors, journey/access reports, per-item external editorial approvals, rights/sample status, open risks and rollback/recovery steps; unavailable external gates block participant entry and stay explicitly named. | Release reviewer |

## W10 — Enter closed beta

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| BETA-01 | Research + privacy | GATE-01 | S | Consent, participant instructions, support route and data minimization reviewed; before events start, the beta flow captures consent version/time and study-assigned pseudonymous participant code, explains local storage/export/retention, and offers withdrawal/deletion. No event log before acknowledged consent and no participation without consent. | Privacy/research reviewer |
| BETA-02 | Release + client | GATE-01 | S | Beta candidate with version/commit/pack manifest, known issues and rollback record; install/open/offline recovery walkthrough. | Release reviewer |
| BETA-03 | UX research | BETA-01, BETA-02 | M | Recruit 20–30 external pilot users if available; enrollment and sample counts recorded; no internal agents counted as users. | Independent research reviewer |
| BETA-04 | Product analytics | BETA-01, BETA-02 | S | Event report uses allowlisted schema and n/N activation/return/transfer windows from consented participant exports or clearly identified direct observation. Events are local until explicit export; no automatic transmission or raw answer/notes/PII. If no participant exports/observations exist, report the metrics as unavailable. | Privacy/metrics reviewer |

## W11 — Complete beta and triage

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| BETA-05 | UX research | BETA-03 | M | 14-day observations and feedback synthesis; disclose attrition, censoring, sample, dates, and unavailable data. | Independent research reviewer |
| TRI-01 | Product + quality | BETA-05 | S | Issue register maps evidence → severity → decision → backlog ID; no finding disappears into a narrative summary. | Product/quality reviewer |
| TRI-02 | Content + language QA | BETA-05 | S | Language/culture corrections traced to item/version and source; editor-approved decisions distinguished from agent suggestions. | Malay/editorial reviewer |
| MET-01 | Product analytics | BETA-04, BETA-05 | S | Metrics note reports task success, activation, D7 return, delayed transfer as n/N with denominator/window and limitations. | Metrics reviewer |

## W12 — Fix, recheck and release decision

| ID | Role | Depends | Size | Output and acceptance evidence | Independent reviewer |
|---|---|---|---|---|---|
| FIX-01 | Client/game/content | QA-03, REV-01, ACC-01 | M | Internal QA P0/P1 fixes linked to findings; before/after evidence and regression case for each. External beta triage may add fixes if real findings exist, but is not a prerequisite for internal MVP completion. | Original finding reviewer |
| FIX-02 | Portability + quality | EXP-01 | S | Final export/import compatibility report against earlier pack/progress version and clean-profile scenario. | Independent portability reviewer |
| QA-04 | Content QA | CNT-18, FIX-01 | S | Re-run full schema/reference/provenance/count audit against the release-candidate pack after all content changes; attach new pack hash and report. If content bytes are unchanged, record hash equality and the accepted report reused. | Independent content reviewer |
| REL-01 | Release | FIX-01, FIX-02, QA-04, OFF-01, EXP-01, REV-01, ACC-01, QA-03 | S | Internal-MVP release-candidate packet: checklist, build/pack hashes, support/recovery, risk disposition, draft release notes, known limits, and editor/rights/participant status. Does not require beta metrics; validation-pending status stays explicit. | Release reviewer |
| REL-02 | Independent reviewer | REL-01 | S | Final five-lens review report (static, time, learner journey, production/handoff, portability/access), evidence links and severity IDs; recommend internal complete or enumerate blockers. Findings are not marked rechecked until a separate recheck task. | Reviewer not involved in authoring |
| FIX-03 | Product + artifact owners | REL-02 | M | Resolve internal S1/S2 findings from REL-02 or record why scope is removed; attach before/after evidence and rerun affected audits. If there are no S1/S2 findings, attach a no-fix disposition tied to the reviewed revision. | Original finding reviewers |
| QA-05 | Content QA | QA-04, FIX-03 | S | Re-run the full pack audit after final-review fixes; attach final pack hash and report, or prove the pack hash is unchanged and reuse the accepted QA-04 result. | Independent content reviewer |
| REL-04 | Independent reviewer | FIX-03, QA-05 | S | Recheck every REL-02 finding and every QA-05 audit finding against the final revision. Sign internal complete only when no S1/S2 remains; otherwise record blocked/external-validation pending with severity and artifact evidence. The original reviewer rechecks; if unavailable, a documented independent substitute receives the full finding/evidence history and takes ownership. | Original reviewer, or documented independent substitute |
| REL-03 | Public-beta release | REL-04 | S | Always emit a signed eligibility ledger. Read status evidence from GATE-01, LANG-01–04, rights, BETA-03/05, MET-01 and TRI-01/02 when available; mark public beta ready only if every gate passes, otherwise name missing/blocked evidence. External gate artifacts are conditional inputs, not prerequisites to record blocked status. | Release reviewer independent of product/content |
| DOC-01 | Product/documentation | REL-04, REL-03 | XS | Update docs index and review log with final internal and public-beta decisions (including blocked/unavailable status), accepted versions and commit reference; Markdown links checked. | Documentation reviewer |

## Backlog invariants

- Every source-backed content batch cites the source record and leaves rights status explicit; an unresolved license is a release blocker.
- Every independent review writes a review-log entry tied to artifact version and fixes. Reviews inspect static relationships, time, user journey, process, and portability as applicable.
- User studies are conditional on real participants; no agent simulation is reported as user research.
- If a task grows beyond M, split it into smaller IDs and update dependencies before taking it into progress.
- `Depends` IDs are hard prerequisites whose accepted artifacts are inputs. `REL-03` is the exception: it reads external-gate status as conditional evidence and emits a completed eligibility ledger even when public beta is blocked, so internal documentation can always record the decision.
- The backlog describes future product implementation. The current repository contains planning/design docs only; these rows are not evidence that application code already exists.

## Related documents

- [12-week roadmap](02-12-week-roadmap.md)
- [Review protocol and log](05-review-protocol-and-log.md)
- [Quality and release gates](04-quality-release-and-risks.md)
