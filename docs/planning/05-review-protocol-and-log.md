# Review Protocol and Review Log

> Historical review log. Findings and dispositions below record the specification at the time of review. Earlier migration proposals are not current runtime commitments.

## 1. Why review is built into the plan

The product's risk is distributed across static content, changes over time, human journeys, production handoffs, and portability. A page-by-page visual pass misses broken references and due-date drift; schema validation misses confusing journeys; a successful flow misses rights or answer quality. Every material intermediate and final artifact therefore gets an independent review appropriate to its risks.

### DISC-01 evidence packet status

The evidence-aware learner brief is recorded at [`artifacts/DISC-01/README.md`](../../artifacts/DISC-01/README.md) and links [`docs/research/learner-brief.md`](../research/learner-brief.md). Independent reviewer `/root/disc_01_reviewer` reviewed head `d3d083de43d8d10f554f689bbf28294ed7d51484` and brief blob `8d8ef6b04584b8967a64e001d42029eb314b7137` on 2026-12-06 UTC. That original review found no Critical/Important issues and two Minor wording issues. Candidate `6e662399e75cd8e3a9f8dda536b91a84147e3cf9` then prematurely claimed that the same-reviewer evidence recheck was complete and the gate was PASS; the reviewer raised a separate Important evidence-integrity finding. The claim was reset to pending in `cff11099c6b8aee44059108d1248a51efbb93df4`, which passed the substantive scoped recheck. A final acceptance-record check at `119775933443a9edd4eeeec9d95e650ee3777970` also passed. Current gate: **PASS / Approved (evidence complete)**. The review did not assess user behavior, learner validation, runtime accessibility, or app implementation behavior.

#### REV-DISC-01 — original independent product review

- **Reviewer / lenses:** `/root/disc_01_reviewer`; A / D, with B / C / E implications.
- **Exact reviewed revisions:** repository head `d3d083de43d8d10f554f689bbf28294ed7d51484`; learner-brief blob `8d8ef6b04584b8967a64e001d42029eb314b7137`.
- **Findings:** No Critical or Important findings in the original review. `DISC-01-MINOR-01` (S4) — packet said “pending exact artifact revision” despite the known revision. `DISC-01-MINOR-02` (S4) — task report said four changed Markdown files while the diff contained five.
- **Disposition and gate:** Both Minor findings were accepted for correction; the learner brief was approved contingent on the evidence-record corrections. The acceptance packet recheck remained pending. Candidate `6e662399e75cd8e3a9f8dda536b91a84147e3cf9` introduced a separate chronology finding, recorded below.
- **Static (A):** Evidence, assumptions, unknowns, decisions, provenance links, and internal-only workflow boundaries remain distinct; no content-pack or language-truth claim was made.
- **Time (B):** The provisional pack timezone and time-related product decisions remain hypotheses; no scheduler or clock runtime behavior was checked.
- **Journey (C):** First job, catch-up, offline, save, and transfer are scope/planning statements only; no participant journey or implemented learner behavior was observed.
- **Process (D):** Independent review, exact revisions, findings, corrections, scoped recheck, and final gate are recorded; downstream DISC-02/DISC-04 work must preserve provisional assumptions.
- **Portability/access (E):** Local Markdown links pass and static/local-first/access boundaries remain documented; no runtime portability or accessibility conformance test was performed.

#### REV-DISC-01-FIX-1 — Important evidence-integrity finding

- **Candidate:** `6e662399e75cd8e3a9f8dda536b91a84147e3cf9`, reviewed against base `d3d083de43d8d10f554f689bbf28294ed7d51484`.
- **Finding:** **Important — evidence integrity.** The candidate described the corrected packet/report as already rechecked and set the gate to PASS even though no same-reviewer recheck had happened.
- **Disposition:** Accepted and corrected in `cff11099c6b8aee44059108d1248a51efbb93df4`, which restored the pending status until actual recheck.

#### REV-DISC-01-RECHECK — substantive scoped evidence re-review

- **Exact recheck head:** `cff11099c6b8aee44059108d1248a51efbb93df4`.
- **Verdict:** **PASS** — confirmed the premature chronology/status claim was corrected; no new breakage.
- **Scope and binding:** Rechecked the corrected acceptance packet, review log, and task report. The original learner-brief review remains bound to head `d3d083de43d8d10f554f689bbf28294ed7d51484` and blob `8d8ef6b04584b8967a64e001d42029eb314b7137`.
- **Gate:** **PASS / Approved (evidence complete).**

#### REV-DISC-01-RECORD-RECHECK — final acceptance-record check

- **Exact evidence-record head:** `119775933443a9edd4eeeec9d95e650ee3777970`.
- **Verdict:** **PASS** — chronology, exact review revisions, historical pending status, and current PASS gate are consistent.
- **Scope:** Reviewed only the final acceptance-record diff; the learner brief was not re-reviewed and application tests were not run. The substantive recheck remains bound to `cff11099c6b8aee44059108d1248a51efbb93df4`.
- **Gate:** **PASS / Approved (evidence complete).**

#### REV-DISC-01-RECONCILIATION-RECHECK — final chronology correction

- **Exact correction head:** `9475b3a28ac89e61adba79388f8eeba827776d3e`.
- **Verdict:** **PASS** — original review, Important fix-round finding, substantive recheck, and final record check are accurately distinguished.
- **Scope:** Reviewed the evidence packet and review-log correction, including current gate wording and removal of the internal SDD report from Git. No learner behavior or application tests were assessed.
- **Gate:** **PASS / Approved (evidence complete).**

## 2. Required review lenses

| Lens | Inspect | Minimum evidence to cite |
|---|---|---|
| **A. Static content and relationships** | IDs, graph edges/cardinality, target-option-Spark-review joins, source/rights/editorial provenance, answer variants, version/history semantics | Diagram or pack path, referenced record IDs, schema/audit output, reviewer observation |
| **B. Dynamic time** | Edition date/resolution, local timezone vs UTC, date boundary/DST where applicable, +1/+3/+7 review schedule, overdue/defer, missed-day catch-up, revised content, clock/timezone shift | State/date matrix or deterministic clock vector with input and expected result |
| **C. Journey** | First use, in-session path, hint/wrong/correct states, Spark/save, later return, archive, offline, interruption and recovery | Task ID, entry/exit criteria, viewport/accessibility mode, observed obstruction or evidence |
| **D. Process and handoff** | Small task boundaries, dependencies, role suitability, input/output, acceptance proof, review independence, external gates, content/editor/support process | Backlog IDs, handoff artifact path, status/decision and verification owner role |
| **E. Portability and accessibility** | JSON portability, stable IDs, adapter boundaries, version validation, current-format export/import, replaceability outside Figma/browser vendor, strings/time/assets, responsive and assistive behavior | Contract/schema, portability fixture or token table, viewports, keyboard/screen-reader evidence |

Lenses A–D are mandatory for design, content, calendar, game-flow, release and roadmap artifacts. E is mandatory for UI, architecture, data, storage and release artifacts. Reviewers should also call out a material issue outside their assigned primary lens rather than assuming another reviewer will catch it.

## 3. Review loop

1. Author records an artifact version, purpose, known assumptions, and review questions.
2. A different agent reviews against named lenses and reports findings with severity (S1–S4), evidence, user consequence, and suggested correction.
3. Author accepts, rejects with evidence, or asks a focused follow-up. Each accepted blocking issue maps to a change/commit and a reproducible evidence update.
4. S1/S2 fixes require an independent recheck. S3/S4 may be deferred with a rationale, owner role and follow-up reference or review date; record them as deferred, never fixed. Recheck the changed scope and affected risks, expanding to shared contracts or cross-cutting behavior when warranted. The original reviewer rechecks the fix. If unavailable, a named independent substitute receives the full finding history, evidence and before/after revisions before taking ownership; record that substitution. A new final reviewer confirms milestone-level coherence and checks that fixes did not introduce a cross-lens regression.
5. Log review date, artifact revision, reviewer agent role/name, findings, disposition, recheck, and gate result. `Accepted` means evidence passed; `Conditionally accepted` retains named conditions; `Pending` is not a sign-off.

Use parallel agents only for independent artifact/lens reviews; serialize work when dependencies, shared artifacts, or reviewer independence require it. The plan makes no fixed team-size or agent-concurrency assumption. The author cannot self-approve, and tool availability or model strength is not substituted for qualified Malay editorial review or real learner research.

## 4. Review template

```markdown
### REV-<id> — <artifact and revision>
- Date/time:
- Author role:
- Reviewer role/agent:
- Lenses: A / B / C / D / E
- Evidence inspected:
- Findings: <ID, severity, lens, evidence, user impact>
- Author disposition: accepted / rejected with rationale / deferred
- Fix evidence:
- Reviewer recheck:
- Gate: pending / conditionally accepted / accepted / blocked
```

## 5. First-pass reviews and author responses

The following independent subagent reviews inspected the initial charter and UI concept draft. The status column records how those first-pass findings stand after the later package reviews; unresolved visual/source evidence is deliberately not presented as a pass.

| Review | Artifact at review time | Findings | Response in current draft | Recheck status |
|---|---|---|---|---|
| `PRE-01` / `prereq_audit` | Workspace, tools and skill readiness | No blocker; docs-only repository means implementation estimates are assumptions; no source baseline, editor or learners; do not claim five hours until elapsed. This review initially observed a three-agent session-slot limit, but that was environment-specific and is not a product staffing or planning constraint. | User clarified that work is assigned to agent capabilities/roles; the backlog has no assumed human headcount or fixed concurrency. External editor/learner gates remain explicit. | Tool/permission readiness rechecked: no blocker. First observed task activity was 2026-12-05 14:23:36 UTC; final audit at 2026-12-05 19:23:47 UTC confirms more than five hours elapsed, as requested. |
| `TOOL-01` / `design_tool_review` | Figma/tool readiness | Figma, frontend-design, and browser visual review can support editable concepts; compare the same fixture and include answer, hint, feedback, completion states; gstack optional. | Three Figma directions use one fixture, portable frame-key/handoff contract, and five review lenses; gstack lenses adapted without installation. | Independent visual review did not pass source sign-off. Earlier A/B/C desktop exports remain in the pack; one refreshed B desktop frame now shows the exact due/source dates and adjusted button text. Independent post-fix review, mobile date labels and broader frame evidence remain open under Section 9. |
| `SCOPE-01` / `mvp_scope_review` | Initial MVP scope | Earlier 28-day/3-template/84-step draft risked undershooting substance; language/content quality and validation need external gates. | Charter expanded to 30 editions, 4 templates, 150 puzzle steps across all editions (including 10 synthesis steps), 140 unique targets, 140 transfer prompts, 280–420 linked records, 30 Sparks; editor and learner gates separated. | Final static review passes corrected count arithmetic and allocation at specification level; editorial and learner gates remain external evidence requirements. |
| `CHARTER-01` / `review_mvp_charter` | Initial charter | Metrics needed numerator/denominator/windows; distinguish learning targets and puzzle steps; independent reviews cannot be self-approval; editor approval must be distinct from agent review. | Charter defines `n/N`, eligibility/windows, distinct counts, independent two-stage review and explicit editor-pending state. | Time/journey reviewer passes specification clarity across the charter, quality plan and backlog. Metric thresholds remain hypotheses; no learner results or qualified-editor approval are claimed. |
| `UI-01` / `review_ui_concepts` | Initial UI concept document | Fixture was too approximate; release/timezone/review timing missing; Today/Review absent; graph needed IDs/cardinality/source/version; mobile/accessibility checks needed measurable viewports; A/C were too similar. | The seven-screen acceptance contract, exact graph/IDs/cardinality, +1/+3/+7 model, responsive/access matrix, and portable handoff map are recorded. A/C have distinct written visual hypotheses. | Independent final visual review is recorded in Section 9 and is not passed. The refreshed B queue fixes exact dates for one desktop frame only; mobile time labels, missing journey frames, A/C dates and other visual blockers remain open pending independent recheck. |
| `PORT-01` / `review_portability_scope` | Initial scope and concept draft | Align 30-day depth; distinguish puzzle instances from vocabulary records; define time behavior, static links, Today/Review, measurable metric denominators, local previews. | Charter separates 150 total puzzle steps across the 30 editions (including 10 synthesis steps), 140 unique targets, 140 transfer prompts and 280–420 linked linguistic records; portable architecture, exact date-state journey, and image captures added to the worktree. | Process/portability reviewer rechecked task inputs and final handoff sequence: pass; runtime implementation remains future evidence. |

The first-pass findings remain for traceability. Sections 6–10 record the fresh package evidence, author dispositions, same-reviewer rechecks, and remaining visual/evidence blockers; those different statuses are intentional.

## 6. Final review batch

| Review ID | Independent reviewer focus | Artifacts | Required exit condition |
|---|---|---|---|
| `FINAL-STATIC` | Product/data graph and provenance | Charter, portable architecture, content fixture, backlog, existing design docs | No unresolved S1/S2 reference, count, version or provenance contradictions; report IDs/cardinality. |
| `FINAL-TIME` | Time-aware behavior | Charter, portable architecture, UI concepts/Figma, roadmap, quality plan | Walk Day 08 before/after completion, Day 09 due state, Day 30, missed week, +1/+3/+7 stage/reset, defer edges, timezone/DST, device-clock changes and revised/withdrawn content; report input → expected state. |
| `FINAL-JOURNEY` | Learner journey and recovery | Charter, UI concepts/Figma, roadmap, quality plan | Walk first visit, hinted/wrong/correct answer, Spark/save, delayed return, empty queue, catch-up, offline interruption and recovery; cite entry/exit and obstruction evidence. |
| `FINAL-PROCESS` | Production/handoff process | Roadmap, backlog, quality/release, review protocol | Every milestone/task has bounded role, input, output, dependency, acceptance evidence and independent reviewer; beta/release gate cannot skip scheduler, access, journey, or editorial approvals. |
| `FINAL-PORTABLE` | Portability and access | Architecture, backlog, quality/release, UI concepts/assets | JSON/data/version/time/storage/media/UI contracts have explicit replaceable boundaries and exportable evidence; no required Figma/cloud/runtime vendor behavior; keyboard/screen-reader/responsive criteria are testable. |
| `FINAL-VISUAL` | Actual Figma frames and visual alternatives | Figma source, UI concepts, committed frame captures | Same fixture; seven phone screens/direction, named responsive boards and interaction galleries; editable layers; hierarchy, legibility, access and five-lens coherence assessed. |

**Named reviewer register and evidence scope:** These rows identify the agent that returned each independent review and the portable evidence it inspected. Findings below summarize those subagent reports; this Markdown log is a reconstructed narrative record, not a signed review artifact or content-addressed snapshot. All final rechecks in this batch inspected the updated working-tree candidate before commit. The commit should contain this exact reviewed content; any post-review content change requires an additional focused recheck.

| Review | Reviewer agent / role | Evidence inspected |
|---|---|---|
| `FINAL-STATIC` | `/root/final_static_graph`, `/root/final_static_review` — static model/count/provenance review | `00-mvp-charter.md`, `01-portable-architecture.md`, `03-task-backlog.md`, `04-quality-release-and-risks.md`, `PRODUCT_AND_ENGINE_ARCHITECTURE.md`; named contract sections/findings in Section 8 |
| `FINAL-TIME` | `/root/final_time_journey_review` — calendar/scheduler specification review | `00-mvp-charter.md`, `01-portable-architecture.md`, `02-12-week-roadmap.md`, `04-quality-release-and-risks.md`, `MVP_GAME_UI_CONCEPTS.md`; Day 08/09, Day 30 and review-v1 vectors |
| `FINAL-JOURNEY` | `/root/final_learner_journey` — learner-flow/recovery review | `00-mvp-charter.md`, `02-12-week-roadmap.md`, `03-task-backlog.md`, `04-quality-release-and-risks.md`, `MVP_GAME_UI_CONCEPTS.md`; first-use through catch-up/offline states |
| `FINAL-PROCESS` | `/root/final_process_visual_review` — task graph/process and visual evidence review | `02-12-week-roadmap.md`, `03-task-backlog.md`, `04-quality-release-and-risks.md`, this log, `MVP_GAME_UI_CONCEPTS.md`, all then-present captures |
| `FINAL-PORTABLE` | `/root/independent_portability_plan_review` — portability, task graph and release process review | All six planning documents, `MVP_GAME_UI_CONCEPTS.md`, design architecture docs, original 11 capture paths and the corrected 12th B capture; backlog arithmetic/DAG/link audit. Post-fix review confirms the image/table links, pixel sample, inventory classification and reference-only handoff scope. |
| `FINAL-VISUAL` | `/root/independent_ui_spec_review` — Figma/UI/accessibility evidence review | `MVP_GAME_UI_CONCEPTS.md`, `PUZZLE_SYSTEM_DESIGN.md`, original state/narrow/tablet/empty-state captures, historical A queue, earlier A/B/C desktop exports, the first refreshed B export and the corrected B export after pixel-level re-export. Focused final recheck confirmed date fit and this button-label pair. |

**Status:** Final package reviews cover static content/relationships, dynamic time, learner journey, production/handoff, portability/access, and captured visuals as distinct lenses. Static distribution (`STATIC-07`), time behavior through `TIME-09`, the Day 09 capture consistency, player-journey evidence boundary, and portability checks have passed at the documentation/contract level. The earlier A/B/C desktop queue exports omit the year and Day 08 source issue date. The latest B desktop export shows both full dates, and independent visual review confirms one button-label pair at `#0A2A25` on `#EF765B` passes at 5.407:1. This does not clear the other A/B contrast failures, missing exact dates in A/C and mobile, or visual sign-off. Remaining visual/evidence issues (V6–V10 below) and the B tablet composition remain open; V11 wording has passed. Mobile due-state exports and other journey states remain open. The package has no UI/content-pack implementation evidence.

## 7. Author visual and time-journey inspection

**Date:** 2026-12-05–06. **Artifact:** Figma file `BM Boleh — MVP Game UI Concepts`, `MVP_GAME_UI_CONCEPTS.md`, and the 12 visual captures currently present in the worktree. The 11-capture statements in bullets below record the earlier inspection and export state; the refreshed B capture was added afterward.

- Author-inspected the three 390×844 Today/Puzzle directions, seven-screen mobile journeys, 320×720 narrow boards, 768×1024 tablet boards, 1440×900 desktop Today/Puzzle/Review boards, and interaction-state galleries. This is a first-hand in-editor inspection only; at that inspection the local evidence set contained 11 PNGs and did not preserve every inspected viewport or state.
- Found a time-state contradiction: the Day 08 `bungkus` transfer prompt appeared under a Day 08 review header and was labelled as originating on Day 07. Updated all three mobile queue headers to `DAY 09 / 30`, all three mobile source labels and all three desktop source labels to `Day 08 · takeaway in a new setting`.
- Rechecked the Figma search results: `DAY 09 / 30` returns the three queue headers; `Day 07` returns no remaining source labels. The empty-state board remains Day 08 and is now specified as the pre-completion state. It preserves its bottom navigation.
- Captured the A/B/C interaction galleries, B’s narrow/tablet puzzle layouts, and A/B empty states to `docs/design/assets/figma-review/`. These files are in the worktree and will be included with the documentation commit; the editable source remains linked above.
- The connected Figma account reports the Starter plan. On 2026-12-06 MYT, after source reload, exact-string searches found six `5 items · oldest first`, six `1 / 5 due`, three `Review-v1 · 1 of 5`, and zero old `Review-v1 · 1 of 2` labels. A later source search returned zero `Review · 2` and three `Review · 5` navigation labels; the selected A navigation text fill was `#B54431`. Earlier A/B desktop queue exports were exported through Figma UI; C was captured with the Figma MCP before its quota limit. Finder copied the UI exports from Downloads into the repo because terminal access to Downloads was denied. These three earlier captures each show `DAY 09/30 · 9 FEB · 05:00 MYT`, `Review · 5`, `1 / 5 due`, and the Day 08 source label, but omit the year and source issue date. An independent visual reviewer confirmed those original capture limits and the A/B failures visible in the then-current captures. After the Figma MCP call limit blocked further API edits, the native Figma UI refreshed one B frame with full due/source dates. Pixel inspection found the first refreshed export still rendered the button label as `#123F3A`; inspection of the actual `Button label` text layer found it unchanged, so that layer in frame `8:301` was set to `#0A2A25`, the 1440×900 frame was exported again, and the latest PNG was pixel-sampled. Its button-label region contains `#0A2A25` (174 exact-color pixels) and no `#123F3A`; independent visual review confirms the 5.407:1 ratio passes for this instance only. The 12 captures include 7 non-queue files, 4 earlier queue exports including historical A, and this refreshed B export. A/C and mobile dates, other B component states, remaining contrast failures, and required journey frames remain open.

This is an **author check**, not independent sign-off. The five-lens batch and same-reviewer specification rechecks are recorded in Sections 8–10; visual sign-off remains open despite the corrected source navigation count.

## 8. Round-two findings and author disposition

**Artifact revision:** current working tree before final commit. **Review period:** 2026-12-05 UTC / 2026-12-06 MYT. Finding IDs below are from independent review batches; an author change is not a reviewer sign-off. The desktop queue evidence in Section 7 was added after those visual findings; its post-fix visual and time rechecks are recorded in Sections 9–10.

| Finding | Reviewer / severity | Evidence and user consequence | Author correction | Reviewer recheck |
|---|---|---|---|---|
| `STATIC-01` | `FINAL-STATIC` / S2 | Target/record arithmetic could exceed the release cap; edition allocations were absent. | Set 140 unique targets: 5 new targets on each of Editions 01–28; Days 29–30 reuse them. Each target has 2–3 linked records (280–420). | Same-reviewer recheck passes counts; wording says 150 total steps including 10 synthesis steps. |
| `STATIC-02` | `FINAL-STATIC` / S2 | Missing Arc/LinguisticRecord entities and conflated source, rights and editorial review could not validate content and license gates. | Added Arc, Example/Variant/UsageNote, EvidenceLink, RightsRecord, EditorialReview, ContentVersion and ContentAsset entities with relationships/cardinality; updated graph. | Same-reviewer recheck passes; source/rights provenance fields also pass as `PROV-01/02`. |
| `STATIC-03` | `FINAL-STATIC` / S2 | “One per edition/target group” did not say what a group was or whether targets were covered. | Defined exactly one target-specific first-transfer prompt per unique target (140 total, five on each of Editions 01–28); capstones add no duplicate first prompt. | Same-reviewer recheck passes. |
| `STATIC-04` | `FINAL-STATIC` / S2 | A content version ID alone could not replay historical attempts/reviews after a cache update or import. | Added immutable attempt and pending-review snapshots/version lookup, export handling and rights-withdrawal redaction/migration rules. | Same-reviewer recheck passes. |
| `STATIC-05` | `FINAL-STATIC` / S3 | `puzzle-01` conflicted with `edition-08-puzzle-01`. | Standardized the canonical ID in the graph and relationship contract to `edition-08-puzzle-01`. | Same-reviewer recheck passes. |
| `TIME-01` | `FINAL-TIME` / S2 | Interval anchors, slot application and reset behavior could yield different due dates. | Defined local-calendar arithmetic at 05:00, +1/+3/+7 stage progression, +7 cap, wrong/hint reset and deterministic stored input/output. | Same-reviewer recheck passes at specification level. |
| `TIME-02` | `FINAL-TIME` / S2 | Revised/retired prompt handling could show invalid content or silently drop due work. | Pin pending reviews to valid versions; require explicit same-target migration preserving schedule or a redacted withdrawal event for critical correction/rights loss. | Same-reviewer recheck passes at specification level. |
| `TIME-03` | `FINAL-TIME` / S3 | The app had no defined state after the last edition. | Pack-complete Today is available only when every one of the 30 editions has all five puzzle steps complete and its Spark opened. If Day 30 is released or completed while any earlier edition is incomplete, the oldest incomplete edition remains the catch-up route. There is no synthetic Day 31; archive/library and due reviews continue. | Same-reviewer recheck passes at specification level. |
| `TIME-04` | `FINAL-TIME` / S3 | Manual clock changes could make due status appear/disappear unexpectedly. | Device time is authoritative; a persisted UTC high-water mark prevents backwards hiding, while forward jumps are disclosed and do not rewrite history. | Same-reviewer recheck passes at specification level. |
| `TIME-05` | `FINAL-TIME` / S3 | A defer near midnight had no deterministic return deadline. | Persist absolute `deferUntil`: same-day 20:00 before that slot, otherwise next-day 05:00; honor deadline across timezone changes. | Same-reviewer recheck passes at specification level. |
| `TIME-06` | `FINAL-TIME` / S3 | Prelaunch behavior existed in the charter/schema but not as a named UI state or boundary vector. | Added a prelaunch Today state, explicit content hierarchy and 23:59:59.999→00:00:00.000 pack-timezone vector with a profile in the prior date. | Same-reviewer recheck passes at specification level. |
| `JOURNEY-01` | `FINAL-JOURNEY` / S2 | Closed beta could advance without scheduler, accessibility or cross-template journey evidence. | Added `REV-01`, `ACC-01`, `QA-03`, `EXT-01`, and all four qualified-editor arc approvals as hard `GATE-01` prerequisites. | Same-reviewer recheck passes at specification level; no user testing is implied. |
| `JOURNEY-02` | `FINAL-JOURNEY` / S3 | Lens count drift merged handoff and portability and could omit one. | Made all five lenses distinct in the charter, roadmap, quality model, UI rubric and backlog gate. | Same-reviewer recheck passes. |
| `PROV-01` | `FINAL-STATIC` / S2 | Evidence graph made one claim link appear to belong simultaneously to five entity types. | Replaced five parent edges with an abstract tagged subject reference and documented mutually exclusive discriminator validation. | Same-reviewer recheck passes. |
| `PROV-02` | `FINAL-STATIC` / S2 | Source schema lacked creator attribution and rights-use metadata required by release gates. | Added structured creator, publisher/citation, attribution text, usage mode and typed rights decisions for source records and content assets. | Same-reviewer recheck passes at specification level. |
| `COUNTS-01` | `FINAL-STATIC` / S3 | “150 initial steps” could be read as excluding the ten Day 29–30 synthesis steps. | Updated charter, roadmap, backlog and quality gate to say 150 total steps including ten synthesis steps; W8/W9 allocations are 105+45. | Same-reviewer recheck passes; arithmetic and allocation confirmed. |
| `STATIC-06` | `FINAL-STATIC` / S3 | `HighlightRef` specified offsets in normalized UTF-8 but did not name normalization form, index unit or end convention; clients could highlight different text. | Defined NFC body storage, zero-based Unicode scalar-value indices, inclusive start/exclusive end, SHA-256 over exact NFC UTF-8 bytes, and rejection/client mapping rules in the portable contract and UI relationship contract. | Same-reviewer recheck passes at specification level; schema/client implementation is not assessed. |
| `TIME-07` | `FINAL-TIME` / S2 | Architecture said pack-complete after the last issue while charter said after Day 30 completion; Day 30 could be mistaken as complete by release date. | Defined an edition as five puzzle steps completed plus Spark opened; pack-complete requires this for all 30 editions. Added vectors for Day 30 released/incomplete, Day 30 complete with an earlier gap, and full pack completion. | Same-reviewer recheck passes at specification level; no runtime scheduler is assessed. |
| `TIME-08` | `FINAL-TIME` / S3 | Edition sequence `Day 09` was used like a review-local due date even though the profile may use another timezone. | Reserved `Day N` for pack edition sequence; review deadlines use saved profile-zone dates/times. Added a Los Angeles profile vector where Day 09 is available while the due review date remains Feb 08. | Same-reviewer recheck passes at specification level; no user timezone state is assessed. |
| `TIME-09` | `FINAL-TIME` / S3 | Five Day 08 review prompts share one `dueAt`, but `oldest first` did not define a stable tie-break, so queue position `1 of 5` and the first item could vary. | Added immutable `scheduledAt` to the schedule projection and `occurredAt` to review events. `listDue` now sorts by effective deadline, then initial schedule-created instant, then locale-independent ordinal `reviewPromptId`. The vector completes steps at 14:00–14:04 and expects `review-08-01` first. | Same-reviewer recheck passes at specification level; no scheduler runtime is assessed. |
| `ACCESS-01` | `FINAL-PROCESS` / S3 | Accessibility tasks named contrast evidence without a WCAG version/level or measurable text/non-text thresholds. | Set WCAG 2.2 AA thresholds for SC 1.4.3 and SC 1.4.11, color-pair reporting, unrounded calculations, applicable exceptions, and implementation evidence requirements in architecture, backlog, quality and UI handoff. | Same-reviewer recheck passes for the specification and `ACC-01` artifact requirements; no implemented CSS or runtime conformance is assessed. |
| `PROCESS-01` | `FINAL-PROCESS` / S2 | W12 content fixes could leave the W9 full-pack audit stale. | Added QA-04 after candidate fixes and QA-05 after final-review fixes, both tied to final pack hash and report/reuse rule. | Same-reviewer recheck passes; REL-04 also checks QA-05 findings before sign-off. |
| `PROCESS-02` | `FINAL-PROCESS` / S3 | Documentation could precede the public-beta eligibility decision. | DOC-01 now depends on both final internal sign-off and a completed eligibility ledger; REL-03 always records ready or blocked status, including missing external evidence. | Same-reviewer recheck passes; no external gate blocks recording a blocked decision. |
| `LOG-01` | `FINAL-PROCESS` / S3 | Section 6 said specification fixes awaited recheck while Sections 8–10 recorded completed passes. | Reworded Section 6 to say Section 8 specification findings are closed at the spec level and Section 9 visual/source findings remain open; explicitly withheld visual sign-off and implementation evidence. | Same-reviewer recheck passes; status now distinguishes V1–V3/V5/V6–V9 evidence blockers from V4 specification-only pass. |
| `LOG-02` | `FINAL-PROCESS` / S3 | Section 5 said a “next pass” still had to verify evidence after Sections 6–10 already recorded the completed evidence reviews. | Replaced the stale instruction with a traceability note pointing to Sections 6–10 for current evidence, rechecks and blockers. | Same-reviewer recheck passes; no implication of an unrecorded review pass remains. |
| `PORT-INPUT-01` | `FINAL-PORTABLE` / S3 | Tracker migration did not say how dependency artifacts become task inputs. | Added a rule to attach each dependency artifact path and revision to the migrated task; root tasks name their seed input. | Same-reviewer recheck passes. |
| `PORT-INPUT-02` | `/root/independent_portability_plan_review` / S3 | Two root backlog tasks (`DISC-01`, `ARC-04`) had no dependencies but did not name the seed inputs required by the tracker-migration rule. | Added indexed repository seed paths to both task rows. | Same reviewer rechecked both rows: pass; paths resolve to existing docs. |
| `EVID-01` | `FINAL-STATIC` / evidence boundary | Planning documents might be mistaken for completed product/content validation. | Confirmed there is no `content/` or `artifacts/` implementation output in this checkout; backlog outcomes remain future work and UI captures are partial. | Accepted limitation; only document/contract consistency is reviewed here. |
| `STATIC-07` | `FINAL-STATIC` / S3 | The charter/backlog/quality gate allocated 7–8 editions per template, but the architecture template contract only required four template IDs. | Architecture now requires each of the four templates to be assigned 7–8 of the 30 editions, with per-template counts reported in the manifest. | Same reviewer rechecked and passed the distribution, task paths and pack counts; implementation validation remains future work. |

`FINAL-JOURNEY` reported that first-use, answer, Spark/save, delayed-return, catch-up, offline, and access states are covered at the specification level. That is not implemented behavior or learner-test evidence. `FINAL-PROCESS`/`FINAL-PORTABLE` found and prompted fixes for audit freshness and final decision ordering; the same reviewer rechecked those fixes and the final-decision chain.

## 9. Visual findings and author disposition

| Finding | Reviewer / severity | Evidence and user consequence | Author correction / disposition | Reviewer recheck |
|---|---|---|---|---|
| `V1` | `FINAL-VISUAL` / S2 | Local PNGs omit most of the three seven-screen journeys, all-direction mobile puzzle/feedback comparison, Direction C empty state, due queue, and desktop boards; hierarchy cannot be checked from local captures. | Updated the document to inventory available captures and mark absent boards as unverified. Added a canonical handoff map requiring source-frame links and dated exports. Added A/B/C desktop due-queue captures and a refreshed B-only export; the additional frame improves reviewability but does not supply the missing journey and responsive states. | Partially addressed, not passed. Twelve captures now exist; missing journey/layout evidence remains open. |
| `V2` | `/root/independent_ui_spec_review` / S2 | No concrete calendar date distinguished edition sequence from issue/due date; earlier source showed `2 items` despite the five-item Day 09 fixture; save durability was uncertain. | Added the deterministic 2027-02-08 → 2027-02-09 fixture and pack-date/profile-date distinction. Corrected six queue labels, six due counters and three review progress labels in Figma; reload searches verify those text changes. Earlier A/B/C desktop exports show `Review · 5`, `DAY 09/30 · 9 FEB · 05:00 MYT`, five queued items and position 1 of 5. The refreshed B-only export adds year and source issue date. | Sequence and month/day/time-of-day are evidenced in A/B/C; exact dates are now visible in one B desktop frame only. Mobile labels, save durability and complete journey exports remain open. Independent time reviewer previously passed vector/capture consistency, not this post-review correction or runtime behavior. |
| `V3` | `/root/independent_ui_spec_review` / S3 | Direction B tablet capture has substantial unused upper space; the task begins around y=723 in the 1024 px artboard despite the 128 px header-distance criterion. Captures lack the same full puzzle/feedback across all directions. | Kept the measurable reflow target and all-direction evidence requirement. Tablet pixels were not changed; a corrected tablet image has not been exported. A later B desktop queue export succeeded through Figma's native UI after MCP calls hit quota; it does not address the tablet finding. | Not passed; tablet composition and all-direction captures remain open. |
| `V4` | `FINAL-VISUAL` / S3 | Captures cannot verify component-to-copy/ID mapping, editing boundaries, or keyboard/screen-reader/contrast/zoom/target-size/reduced-motion conformance. | Added direction/frame keys, fixture IDs, repo-owned content mapping, and measurable WCAG 2.2 AA text/non-text contrast criteria. These remain requirements; implementation behavior is not verified. | Same-reviewer recheck passes for specification criteria; visual/implementation conformance remains unverified. |
| `V5` | `/root/independent_ui_spec_review` / S3 | Direction B tablet image contradicts its specified content-start and balance criteria. | Recorded the visual defect as unresolved. Tablet pixels were not changed, and no corrected tablet capture exists; the refreshed B desktop queue export does not address it. | Not passed; pixel correction/re-export remains open. |
| `V6` | `/root/independent_ui_spec_review` / S2 | Measured text color pairs fail the document's AA contract: A chili/paper `3.822:1`, A white/chili button `4.496:1`, B guava/chalk `2.643:1`, B teal/guava button `4.123:1`. The C row's original `#E5E5E5` background was unsupported by the capture. | Added exact ratios/candidate colors and changed three A navigation text layers to candidate `#B54431` (computed on paper at `4.654:1`); the current A queue export visibly contains this candidate. Replaced the unsupported C pair with the visible signal-blue-on-warm-white text pair at `5.471:1`. After pixel inspection showed the first refreshed B export still used `#123F3A`, corrected the actual B `Button label` text layer to `#0A2A25` and re-exported. The latest image contains that exact color in the button-label region. | Independent visual reviewer confirms the latest B label pair passes at 5.407:1 for this instance. A's button, B's other states, B guava-on-chalk and the full affected-pair audit remain open; no palette sign-off. |
| `V7` | `/root/independent_ui_spec_review` / S2 | B narrow and tablet captures show `STEP 03 OF 05`, but canonical fixture `edition-08-puzzle-01-step-01` uses the same-looking `Bungkus, ya.` task and lacks a step mapping. | Direct Figma source read reconfirmed `STEP 03 OF 05` on B 320×720 and 768×1024 frames. Canonical fixture still says step 01; mapping is unproven. No step edit made yet. | Open; align screens to step 01 or provide distinct, stable step IDs/data and recapture. Reviewer must verify the trace. |
| `V8` | `/root/independent_ui_spec_review` / S2 | The historical A 1440×900 queue screenshot has `1 / 5 due` but navigation says `Review · 2`, contradicting the queue state it records. | Retained that file with an explicit historical label. Three new A/B/C desktop exports show the corrected `Review · 5` badge alongside five due items; source searches return zero `Review · 2` and three `Review · 5` navigation labels. | Desktop evidence sync is now author-verified across all three directions. Historical file remains explicitly labeled; independent visual recheck requested. |
| `V9` | `/root/independent_ui_spec_review` / S2 | Desktop due queue showed `DUE TODAY` and the Day 08 source but not the `Day 09 / 30` edition sequence or any calendar due date/time. | Updated the three desktop queue headers to `DAY 09/30 · 9 FEB · 05:00 MYT` and exported all three directions. The same screen shows the Day 08 source label. A refreshed B-only export now adds year/source dates for that fixture frame. Mobile queue headers still lack a concrete date/time. | Partially addressed: independent visual review confirms the full due/source dates fit in one B desktop frame; independent time review confirms those values match the default vector. A/C and mobile exact-date evidence remain open. |
| `V10` | `/root/final_visual_recheck` / S2 | The earlier A/B/C desktop images show `DAY 09/30 · 9 FEB · 05:00 MYT` and `Day 08 · takeaway in a new setting`; they omit the year and source issue date, so do not visually establish 2027-02-09 or 2027-02-08. | After Figma MCP quota was exhausted, used the native Figma UI to update B's due text to `DAY 09/30 · 9 FEB 2027 · 05:00 MYT`, its source text to `Day 08 · 8 Feb 2027 · transfer practice`, and the B desktop button label to `#0A2A25`. Pixel inspection then found the first refreshed export retained `#123F3A`; the actual `Button label` text layer in frame `8:301` was corrected and re-exported to `docs/design/assets/figma-review/review-queue-day09-b-final.png`. A/C and mobile frames were not changed. | Independent visual and time rechecks confirm the dates are legible, fit, and match the default vector. Independent visual review also confirms the corrected button-label pixels and 5.407:1 pass for this instance. A/C/mobile dates, other contrast pairs, responsive and journey gaps remain open and block visual sign-off. |
| `V11` | `/root/final_visual_recheck` / S3 | The capture inventory phrase “with `review-08-01` first” could imply that the stable ID is visible in the PNGs; it is not. | Clarified that the fixture contract maps the displayed first item to `review-08-01`; the ID remains contract evidence, not screenshot text. | Same reviewer rechecked and passed the evidence wording; the visual sign-off blockers V6/V10 and other responsive/journey issues remain open. |

## 10. Final decision record

| Final review lens | Independent reviewer | Result on this package | Boundary |
|---|---|---|---|
| Static content and relationships | `/root/final_static_graph` | Pass: counts, IDs, fixture relationships, and capture notes agree. | Contract and documentation review; schema/content implementation is future evidence. |
| Dynamic time | `/root/final_time_journey_review` | Pass: the refreshed B default-MYT Day 09 frame's due and source dates match the written vector and tie-break. | Written vector and one screenshot's text only; no scheduler/runtime output. A/C/mobile dates and boundary transitions remain unverified and visual sign-off remains blocked. |
| Learner journey | `/root/final_learner_journey` | Pass: the document does not mistake the single queue screen for the whole journey; all absent states remain requirements. | Specification/evidence-boundary review; no implementation walkthrough or learner study. |
| Production and handoff process | `/root/final_process_visual_review` | Pass: bounded task outputs/reviewers and capture inventory/status are coherent. | Backlog and documentation review; no task artifact or product build is claimed complete. |
| Portability and accessibility | `/root/independent_portability_plan_review` | Pass: the 79-task plan, relative asset links, updated 12-image inventory, corrected B pixels and reference-only handoff scope agree. | File-reference and contract review; runtime portability/accessibility remains future evidence. |
| Visual alternatives and access | `/root/final_visual_recheck` | Independent visual recheck passes the refreshed B date/source labels and the `#0A2A25`/`#EF765B` button-text pair at 5.407:1 for that one instance; visual sign-off **not passed**. The three directions are distinct. | Open S2 issues: other A/B contrast pairs, A/C/mobile exact dates, tablet composition, step mapping, mobile and full-journey evidence. No implementation/accessibility runtime or user testing. |

**Current status:** `Written planning specifications reviewed; UI visual sign-off and implementation evidence remain open`. Static relationships, time behavior (including equal-deadline ordering), learner journey, production handoff and portability contracts pass at the documentation and capture-contract level. Earlier A/B/C desktop exports show the corrected navigation count and `9 FEB · 05:00 MYT`; the refreshed B desktop export also shows `9 FEB 2027 · 05:00 MYT` and the Day 08 source date `8 Feb 2027`. Those dates are independently confirmed against the fixture for this one frame only. Independent visual review confirms the latest B button-label color and 5.407:1 contrast for that instance, but other contrast defects remain; A/C and mobile full dates are unverified, as are queue behavior at boundaries and the wider learner journey. The canonical-step mismatch, unbalanced B tablet layout, and missing journey states also block visual sign-off. Both the screenshot-ID wording and root-task seed-input corrections passed same-reviewer recheck. No UI or content-pack implementation evidence is present, so this package does not claim MVP implementation completion. Public-beta readiness remains separately gated on qualified editorial approvals, rights, and real learner validation.

## 11. Jalan Kata current design review — 2026-12-06

**Review basis:** current working-tree documents, the 42 numbered state/annotation frames visible on Figma page [02 — Jalan Kata / Product Journey](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119), and the comparison board. The Figma UI reported “Some changes won't be synced until Figma is able to reconnect”; its page is visible in the connected Chrome session, but cloud persistence is unconfirmed. The Figma MCP Starter plan call limit prevented further source inspection/export and prototype wiring. No dated PNG export or browser implementation is included here.

| Lens | Independent reviewer | Result and evidence boundary |
|---|---|---|
| Static content and relationships | `/root/final_static_graph` | **Pass after recheck:** `edition-08 → review-08-01 → lex-bm-bungkus-001` is closed; runtime relations remain distinct; Day 08 options remain candidates, not stable IDs. The user-supplied research body is byte-identical to the 34,215-byte attachment. Pre-release date and Hint 1 enabled-CTA defects remain open Figma findings. |
| Dynamic time | `/root/final_process_visual_review` | **Pass at contract/vector level:** Day 09 05:00 MYT five-item oldest-first queue, first-answer result 4 remaining/position 2 of 5, isolated single-item empty branch, and 17:00 defer → 20:00 return agree with charter/architecture. Frame 01 and 24 mismatches remain open; non-MYT due and Day 30-with-backlog have specifications but no visual variant or runtime evidence. |
| Learner journey | `/root/independent_portability_plan_review` | **Pass at specification level:** first-use, wrong/correct/hint, Spark/save/retry, return, catch-up, review/empty and offline recovery have entry/exit/recovery contracts. The 42 frames are not verified as a clickable prototype and do not constitute a learner session. |
| Production and handoff process | `/root/final_process_visual_review` | **Pass at documentation level after recheck:** Week 2 schema-v0/portability deliverable now maps to ARC-00, ARC-01 depends on it, and M1 includes both artifacts. The 12-week estimate remains a planning hypothesis; UI task outputs/reviewers are explicit. Figma sync, prototype wiring and dated exports remain separate acceptance gates. |
| Portability and accessibility | `/root/independent_portability_plan_review` | **Pass for handoff specification and file links:** frame inventory, relative document links, CSS/PWA scope, non-Figma behavioral authorities, and unsynced/prototype boundary are clear. Runtime portability, full contrast, zoom, keyboard and assistive-technology behavior are not verified. |

### Resolved during this review cycle

| Finding | Lens / severity | Evidence and user consequence | Correction / recheck |
|---|---|---|---|
| `JK-STATIC-03` | Static relationships / S3 | Content graph showed `review-08-01` linked to its Target but omitted the source Edition edge, making fixture provenance less clear. | Added `edition-08 → review-08-01`; `/root/final_static_graph` rechecked `edition-08 → review-08-01 → lex-bm-bungkus-001` against `reviewPromptIds` and `introducedByEditionId`: PASS. |
| `JK-PROCESS-01` | Production/handoff / S3 | Week 2/M1 promised schema v0 and a portability map without assigning an output task/reviewer. | Added W2 `ARC-00`, made W3 `ARC-01` depend on it, and updated M1; `/root/final_process_visual_review` rechecked the deliverable, evidence and reviewer: PASS. |
| `JK-LOG-01` | Portability / S2 | UX and plan linked to a Section 11 anchor before the current design-review section existed, breaking finding traceability. | Added this Section 11 and unified the anchor; `/root/independent_portability_plan_review` confirmed relative paths and anchor references resolve: PASS. |
| `JK-RESEARCH-01` | Static archive / S3 | The preserved research body initially had a wrapper-added terminal line feed, so its bytes differed from the supplied attachment by one byte. | Removed only the wrapper line feed; `/root/final_static_graph` rechecked exact body length (34,215 bytes), SHA-256 and line count: PASS. |

### Open findings and disposition

Nine findings remain open at this snapshot; the table below is the complete set for this Figma handoff.

| Finding | Lens / severity | Evidence and user consequence | Disposition / next evidence |
|---|---|---|---|
| `JK-SYNC-01` | Portability / S2 | Figma says changes will not sync until reconnect. A visible local canvas cannot establish that the shared source of truth is persisted. | Keep the design tab open; after reconnect, reopen Page 02 in a fresh session and confirm the 42 frames and listed IDs before treating it as a stable handoff. |
| `JK-TIME-01` | Dynamic time / S2 | Frame `41:119` says 8 Feb 2027 at 00:00 MYT; the pack start fixture is 1 Feb 2027 at 00:00 MYT. This can give a learner the wrong release date. | Correct and re-export frame 01; time reviewer must recheck the rendered date and layout. |
| `JK-STATE-01` | Static state / S2 | Frame `42:236` (numbered 08, Hint 1 open) has no selected answer but displays an enabled “Check answer”; the contract disables submit without a choice. | Use the neutral disabled button state and helper text; export and have the visual reviewer recheck. Check Hint 2 in the same pass. |
| `JK-TIME-02` | Dynamic time / S2 | Frame `43:558` (numbered 24) offers “Review now” although the fixture’s next review is tomorrow. | Change to “View route” or an equivalent non-due action; recheck the due-time label and outgoing journey. |
| `JK-LAYOUT-01` | Visual / S2 | The 1440×900 Today and Review frames have overlapping brand/navigation after desktop coordinate correction. | Re-space the header and export both frames for visual review. |
| `JK-FLOW-01` | Journey / S2 | Five prototype flow start points and click paths have not been verified; no evidence proves a user can follow the first-run, hint, save-retry, due/empty, catch-up or offline paths. | Wire the five starts and named paths; record start/action/result and absence of dead ends. A static frame map is not a passed prototype. |
| `JK-TIME-03` | Dynamic time / S3 | Non-MYT profile-local due and Day 30 complete with earlier incomplete edition exist only as text vectors, without explicit visual variants. | Keep visual sign-off scoped to the default MYT states, or add and review both variants. Preserve the written vector checks either way. |
| `JK-EVIDENCE-01` | Accessibility / S3 | Dated repo PNGs, 200% zoom/reflow, safe-area, keyboard focus, screen-reader, reduced-motion, and all visible color-pair results are not included. | Add dated source-frame exports and implementation-side evidence to the named backlog tasks; do not claim runtime conformance. |
| `JK-CONTENT-01` | Content / S3 | Step 2–5 screens are sample layout shells; Day 08 Malay copy is provisional, and Day 07/09 screens do not carry full edition copy or approved IDs. | Keep drafts visibly marked. A qualified Malay editor, stable content IDs, provenance and rights review are required before publication. |

**Current decision:** `Jalan Kata is a reviewed visual and product-flow proposal; Figma visual sign-off, cloud-sync confirmation, clickable-prototype verification, implementation/accessibility evidence, learner research, and qualified Malay editorial approval remain open.` Specification-level PASSes above do not close those separate gates. Sections 8–10 document the earlier UI concept review; this Section 11 is the current record for the new Page 02 direction.

## 12. Static-PWA and repository readiness review — 2026-12-06 (historical; policy superseded by Section 13)

**Review basis:** user-confirmed MVP choice of a pure frontend PWA; current working-tree architecture, charter, design and planning documents; GitHub issue forms, PR template, security policy, and label bootstrap script. This is a planning/specification review. No app source, GitHub Actions workflow, Vercel project, runtime behavior, or learner session exists yet.

| Lens | Independent reviewer | Result and evidence boundary |
|---|---|---|
| Static relationships and portability | `/root/static_runtime_review`, `/root/infra_arch_review` | **Pass at contract level:** static versioned JSON is host-independent; IndexedDB owns guest progress; progress transfer and `research-events-v1.json` are separate; the local pending-action journal is not a network outbox. No runtime implementation was inspected. |
| Dynamic time | `/root/journey_time_review`, `/root/infra_arch_review` | **Pass at contract level:** pending-write recovery is distinct from memory-only failure; review dates remain profile-timezone based; research session starts use the 30-minute rule; D7 uses days 2–7 in the activation event's timezone with device-clock limits disclosed. No scheduler or event runtime was executed. |
| Learner journey | `/root/journey_time_review` | **Pass at specification level:** first-use consent for external studies, opt-out, withdrawal/deletion, explicit research export, local save/retry, and reload-recovery states have entry/result rules. No clickable prototype, implementation, or participant validation was reviewed. |
| Production and handoff process | `/root/github_flow_review` | **Pass as target policy:** GitHub Issues are canonical; templates and label bootstrap are present; `ci` aggregates named checks; Vercel Preview and Production ordering is specified; bootstrap is split into REPO-01/02/03. Controls remain inactive until the repository, Actions, Vercel, and branch rules are configured and verified. |
| Runtime architecture | `/root/infra_arch_review` | **Pass:** Vercel hosts a static PWA; MVP has no Railway service, application backend, database, account, or cloud progress sync. Server-side features require a later scope and privacy decision. |

### Resolved during this review cycle

| Finding | Lens / severity | Evidence and user consequence | Correction / recheck |
|---|---|---|---|
| `PREP-ARCH-01` | Architecture / S2 | Previous docs selected local-only IndexedDB and static hosting, while the initial infrastructure question named Railway backend/database. That would have changed auth, progress, offline and privacy contracts. | User confirmed a pure frontend MVP. Added root `ARCHITECTURE.md`, ADR-007, and matching charter/backlog/design guidance: Vercel static PWA, versioned JSON, IndexedDB, no Railway/backend/database/accounts/cloud sync. `/root/infra_arch_review` and `/root/static_runtime_review` rechecked consistency: PASS. |
| `PREP-RESEARCH-01` | Privacy/time / S2 | A no-op event sink could not support the D7/event-report backlog; session boundaries and consent/export were unspecified. | Defined local-only, consent-gated `research-events-v1.json`, its allowlist and deletion/retention boundaries, initial and subsequent session-start events, 30-minute session boundary, activation-timezone D7 window, and opt-out/unavailable reporting. `/root/infra_arch_review` and `/root/journey_time_review` rechecked: PASS. |
| `PREP-PERSIST-01` | Journey/portability / S2 | In-memory pending state could not recover on reload, and write APIs did not reveal whether an action was durable. | Added the IndexedDB `pendingActions` journal, atomic commit/removal, idempotent retry, shared `WriteOutcome`, and explicit memory-only warning. Aligned UX, charter, quality, VS-04 and OFF-01; `/root/static_runtime_review` and `/root/journey_time_review` rechecked: PASS. |
| `PREP-CI-01` | Process/release / S2 | The repo had no remote, workflow, issue forms, or named merge status contexts. A passing-tests policy could not yet be enforced. | Added GitHub Issue/PR forms, security policy, label catalog/script, exact job names and `ci` aggregate policy, and REPO-01/02/03 sequencing. `/root/github_flow_review` rechecked: PASS. GitHub and Vercel controls remain future setup work. |

### Open implementation gates

- Create and link public `benyue1978/fun-withus-bm-boleh`; activate Issue/security settings and create the configured labels (REPO-01).
- Select the frontend framework/package manager, add the static PWA scaffold and GitHub Actions checks. Current policy: no Vercel Preview; see Section 13 (STACK-01/REPO-02).
- Apply branch protection to the verified `ci` context and verify a blocked-check PR (REPO-03). Keep Production disabled pending a separate explicit launch decision; no Preview status context is required (Section 13).
- Figma sync, known frame corrections, clickable journey paths, dated exports, accessibility evidence, qualified Malay editing, and external learner validation remain open as recorded in Section 11 and the linked backlog.
- No application test was run because the repository still contains no app code or test suite. The following checks ran on the reviewed working tree:
  - `git diff --check`: pass.
  - Relative Markdown links: 23 files checked, 0 broken links.
  - GitHub Issue-form YAML parsing: all four `.github/ISSUE_TEMPLATE/*.yml` files parsed.
  - `bash -n scripts/github/bootstrap-labels.sh`: pass.
  - High-confidence secret-pattern scan across working files and Git history: 0 matching paths.

These are documentation/configuration checks only; they do not substitute for application tests or active GitHub/Vercel settings.

**Current decision:** documentation and repository-bootstrap specifications are reviewed and ready to publish. Implementation readiness remains conditional on REPO-01/02/03 and resolution of the separate Figma/content/research gates; no runtime or public-beta readiness is claimed.

## Related documents

- [MVP charter](00-mvp-charter.md)
- [Portable architecture](01-portable-architecture.md)
- [12-week roadmap](02-12-week-roadmap.md)
- [Task backlog](03-task-backlog.md)
- [Quality/release gates](04-quality-release-and-risks.md)
- [UI concepts](../design/MVP_GAME_UI_CONCEPTS.md)

## 13. STACK-01 toolchain and delivery-policy update — 2026-12-06

**Scope:** STACK-01 documentation and repository setup on `codex/stack-01-toolchain`; architecture decision [ADR-008](../architecture/ADR-008-frontend-toolchain.md), Node pin [.nvmrc](../../.nvmrc), and [clean static-build evidence](../../artifacts/STACK-01/README.md). This records implementation and independent-review evidence for the selected local toolchain.

| Lens | Evidence and disposition |
|---|---|
| Toolchain and portability | Selected Vite + React + TypeScript, Node `24.21.0`, pnpm `12.9.1`, and static `dist/` output. Fresh temporary project install/build succeeded. The spike verifies only static output, not app behavior, offline cache updates, or hosting. |
| Pull request and deployment policy | Current policy is local checks plus GitHub Actions `ci`; no Vercel Preview is created or required. Vercel remains the eventual static host. Production remains disabled until a separate explicit launch decision; merge is not launch approval. Updated `AGENTS.md`, root `ARCHITECTURE.md`, `README.md`, roadmap, backlog, quality plan, PR template, and Issues #3/#4. |
| Agent content operations | Created Issue [#5 CONTENT-OPS-01](https://github.com/benyue1978/fun-withus-bm-boleh/issues/5) as a first-class MVP deliverable. `release-eligible` is explicitly an internal candidate state; workflow metadata stays out of learner UI. CI can verify recorded evidence but cannot establish that review happened, Malay accuracy, semantic truth, or legal rights. |

The earlier Section 12 review captured a superseded target policy that included Preview deployment/status and a merge-then-Production sequence. STACK-01 changes that policy. Section 12 remains a historical record of its review date; its deployment-policy PASS must not be read as current authorization. No Vercel Preview, Production project/deployment, application code, CI workflow, or runtime tests were created by this change.

**Review evidence:** `/root/stack_task_reviewer` (Luna) reviewed exact diff `f9b2bbe..c10ab2496bd319bb7d71e4c03451c1137ecb2c12`: spec compliance **PASS**, task quality **PASS**. Finding `STACK-01-S3-01` was fixed in `c10ab24`; the same reviewer confirmed it addressed. `/root/product_scope_review` rechecked the no-Preview deployment policy across changed docs and Issues #2–#5: **PASS**.

**Current status:** `STACK-01 decision, static spike, repository-policy update and Issue outputs reviewed and accepted. Application scaffold, Actions workflow, Vercel project/deployment, runtime tests, and branch rules remain unimplemented and are tracked in later tasks.`

## 14. MVP implementation plan review — 2026-12-06

**Artifact:** [07-mvp-implementation-plan.md](07-mvp-implementation-plan.md), reviewed in the working tree before its first commit.

| Review lens | Independent reviewer | Result |
|---|---|---|
| Static architecture, host portability, and CI evidence limits | `/root/static_arch_review` (Luna) | **PASS:** no-Preview policy, schema → content-workflow → content-batch sequence, internal-only editorial metadata, exact-hash evidence, and CI claim limits are clear. |
| MVP scope, static relationships, and temporal/learner journey | `/root/product_scope_review` (Luna) | **PASS after correction:** full non-toy MVP counts and journeys are retained; task dependencies/outputs/reviewers are explicit; internal agent-reviewed completion is distinct from public-beta gates for qualified Malay editing, rights, and real learner evidence. No human staffing is assumed. |

The plan requires the content engine/schema to be accepted before bulk generation, followed by a separate agent author/reviewer/publish workflow. Content authoring may then run in bounded batches alongside UI/runtime work. Review states remain internal and are never rendered to learners. CI checks the evidence structure and exact hashes but does not claim to prove language accuracy, legal rights, semantic truth, or that an agent actually performed a review. The reviewed file is included with this implementation branch; downstream implementation changes must follow its task/review sequence.

## 15. Agent content operations and issue-map review — 2026-12-06

**Candidate:** The documentation working tree based on `d1ebd3b`, including the implementation plan, canonical backlog, charter, portable architecture, roadmap, quality gates, agent instructions, docs index and this review-log entry; GitHub Issues #5–#7 as edited on this date. `/root/plan_task_reviewer` reviewed the final candidate across the 10 changed documentation files and Issues #5–#7. The disposition IDs below are local labels, not IDs assigned by the reviewers.

| Disposition ID | Finding from independent review | Author correction | Independent recheck |
|---|---|---|---|
| `PLAN-MAP-01` | The execution plan used invented/colliding `CORE-*`, `PROGRESS-*`, `UI-*`, and `QA-01` identifiers; it omitted canonical backlog tasks and the `REPO-01` prerequisite. | Rewrote the sequence using canonical `REPO-*`, `ARC-*`, `VS-*`, `TPL-*`, `CNT-*`, `QA-*`, `REL-*`, and `CONTENT-OPS-*` IDs and their declared dependencies. Final whole-MVP verification uses `QA-04/05` and `REL-*`; `QA-01` remains the pack-audit tool. | `/root/plan_task_reviewer`: PASS after recheck; no mapping/dependency blocker. |
| `CONTENT-OPS-01` | Issue #5 described qualified-editor review as optional without limiting that to the internal MVP. | Clarified that editor evidence may be absent for internal completion but qualified Malay-editor approval remains a public-beta gate. | `/root/product_scope_review`: PASS. |
| `CONTENT-OPS-02` | The first review protocol lacked a required production-process/portable-handoff lens; a candidate could otherwise pass without evidence of input/dependency/skill revisions and handoff ownership. | Added exact required lens IDs: `language-source-evidence`, `static-graph-answer-integrity`, `temporal-release-review-state`, `learner-journey-transfer-recovery`, and `process-portable-handoff`. The final lens requires bounded inputs/outputs, dependency/schema/skill revisions, source Issue, artifact paths/hashes, portable format, and re-review ownership. The automated gate tests omission of each lens and missing handoff evidence. | `/root/content_lifecycle_lens_review`: PASS after S2 fix. `/root/plan_task_reviewer`: exact lens IDs and omission cases aligned across backlog, plan, and Issues #6–#7. |
| `CONTENT-OPS-03` | Issue #7 acceptance criteria and the backlog did not initially match on malformed-report, test/report, and missing-handoff negative cases. | Aligned Issue #7, backlog, and plan: deterministic tests/report; malformed report/graph; stale hash/revision; same actor; every missing required lens; missing dependency/source/artifact handoff; unresolved S1/S2; unknown/revoked rights; valid internal candidate. | `/root/plan_task_reviewer` and `/root/product_scope_review`: PASS after recheck. |
| `PLAN-MAP-02` | The content sequencing paragraph retained the superseded numbered-task reference “Task 3” after the plan had switched to canonical Issue IDs. | Replaced it with `ARC-01` and `ARC-03`, aligned the reviewer lens list with the exact five content-review IDs, and replaced numbered group headings with topic headings. | `/root/plan_task_reviewer`: final **PASS**; no superseded numbered task reference remains. |

**Final specification verdict:** PASS across canonical task mapping/dependencies, internal-vs-public release boundaries, static content/provenance, temporal state, learner journey/transfer/recovery, and production/portable handoff. The three S-sized Issues #5–#7 make authoring, independent review, and eligibility automation separate work packages. `CNT-01` is blocked until `CONTENT-OPS-03` is accepted; later content batches inherit the dependency chain. Internal states remain outside learner UI. CI is limited to deterministic recorded structure/evidence and makes no claims about actual review, semantic truth, Malay fluency, legal rights, or learner outcomes.

**Local documentation checks:** `git diff --check` and relative Markdown-link validation passed for the changed documents. No runtime implementation or application test was run for this planning change. Issues #5–#7 remain open; the skills, review schema, release tool, fixtures, CI integration, content packs, and learner UI are future implementation work and are not claimed as complete.

## 16. Agent-operated content loop clarified — 2026-12-06

**Scope:** The user confirmed that content authoring may remain agent-operated and that authoring skills plus independent review/release automation are development deliverables. Updated `README.md`, `docs/planning/02-12-week-roadmap.md`, `docs/planning/03-task-backlog.md`, and `docs/planning/07-mvp-implementation-plan.md`; clarified GitHub Issue [#3 REPO-02](https://github.com/benyue1978/fun-withus-bm-boleh/issues/3). Issues [#5 CONTENT-OPS-01](https://github.com/benyue1978/fun-withus-bm-boleh/issues/5), [#6 CONTENT-OPS-02](https://github.com/benyue1978/fun-withus-bm-boleh/issues/6), and [#7 CONTENT-OPS-03](https://github.com/benyue1978/fun-withus-bm-boleh/issues/7) define the author skill, review protocol, and internal eligibility gate.

| Review item | Finding and disposition | Independent review |
|---|---|---|
| Bootstrap audit boundary | The existing REPO-02 `content-audit` only validates the versioned smoke fixture and rejects internal workflow metadata; it is not the complete content schema/review/release pipeline. README, backlog, and Issue #3 now say this explicitly. | `/root/agent_content_plan_review` — **PASS**, no S1/S2 finding. |
| Agent-only MVP sequencing | CONTENT-OPS-01 → CONTENT-OPS-02 → CONTENT-OPS-03 are explicit, separately reviewed issues and required before CNT-01. The workflow begins after schema/template/time contracts and proceeds alongside engine implementation; a synthetic author-review-gate-projection loop is accepted before bounded content batches. | `/root/agent_content_plan_review` — **PASS** on Issue #3 and #5–#7 consistency. |
| Built learner artifact exclusion | Reviewer identified an S3 gap because the implementation plan did not explicitly say to inspect the built client bundle. Added generated pack, client bundle, learner copy, rendered DOM, and accessibility-tree inspection. | `/root/agent_content_process_review` — **PASS after recheck**; no remaining mismatch. |

The flow uses portable agent skills and GitHub Issue/artifact handoffs. Pull-request CI validates recorded evidence and deterministic content rules without invoking a model; it cannot prove that a review happened, actor identity independence, Malay correctness, semantic truth, legal rights, or learner validation. Internal workflow states and reports remain excluded from runtime packs and learner-facing output. This makes agent content operations part of internal MVP completion without treating agent review as qualified Malay-editor approval or public-beta readiness.

**Local documentation checks:** `git diff --check` passed; relative Markdown-link validation checked 14 changed Markdown files with 0 broken links. This clarification changed plans and Issue text only; no new app test was needed. Issues #3 and #5–#7 remain open; the author/reviewer skills, content review schema, release tool, fixtures, and pack projection are still future implementation work.

## 17. REPO-02 scaffold code review — 2026-12-06

**Candidate:** REPO-02 implementation in the worktree based on `d1ebd3be66a764335c297b25e143ab7ad899126c`, including the PWA shell, service worker, versioned smoke pack, CI workflow, content smoke audit, tests, and local evidence. `/root/repo02_code_review` reviewed the exact working-tree implementation and performed a read-only recheck after fixes.

| Finding | Disposition | Independent recheck |
|---|---|---|
| `I1` — the manifest icon was not in the offline cache | Added a scope-relative app-icon URL to the service-worker install cache; browser smoke asserts the icon is cached and fetchable offline with SVG content. | `/root/repo02_code_review`: **closed**, browser smoke PASS. |
| `M1` — standalone actor identity keys could pass the smoke pack guard | Added normalized actor/author/reviewer ID field keys and negative unit fixtures for `actorId`, `authorId`, `reviewerId`, and `reviewerActorId`. | `/root/repo02_code_review`: **closed**, unit suite PASS. |
| `M2` — supplemental Python Playwright screenshot helper is not a named CI check | Keep the TypeScript `pnpm browser-smoke` command as the authoritative automated check; document the Python helper only as supplemental reproducible visual evidence. It adds no unpinned CI dependency. | `/root/repo02_code_review`: minor/non-blocking; disposition documented. |

**Local verification on the reviewed worktree:** frozen pnpm install passed; `pnpm lint`, `pnpm typecheck`, `pnpm unit` (2 files / 9 tests), `pnpm content-audit` (`PASS smoke-pack@smoke-pack-1`), `pnpm build`, and `pnpm browser-smoke` (2 tests, including offline shell/content/icon fetch) passed. `git diff --check` passed. The current content-audit remains only the bootstrap smoke fixture guard; CONTENT-OPS-01–03 remain separate required future MVP tasks.

**Reviewer assessment:** no Critical or remaining Important findings; the implementation is **ready to merge subject to the GitHub PR checks and independent PR review**. This is a neutral static PWA scaffold, not learner gameplay, full content authoring/review tooling, or launch approval.

## 18. REPO-03 branch protection configured — 2026-12-06

**Artifact:** `artifacts/REPO-03/README.md` and `branch-protection.json`. GitHub's live API reports `main` protected, requires a PR and strict `ci`, enforces the rule for administrators, disables force pushes/deletion, and requires conversation resolution. Required GitHub approval count is zero because this project has agent reviewers rather than real GitHub reviewer identities; the independent review process remains mandatory and is evidenced separately. No Preview check is required.

| Review item | Finding / disposition | Independent review |
|---|---|---|
| `R03-01` / P2 — snapshot fidelity | First candidate omitted/flattened endpoint fields. Replaced it with the unmodified full API response at commit `39e1076`; structural comparison to live GitHub response returned no difference. | `/root/repo03_settings_review`: **PASS** at `39e1076144780c3522577644e4d17a99f9d049b5`. |
| Failure and skip enforcement | Live PR #14 produced `unit=FAILURE` → `ci=FAILURE` and `mergeStateStatus=BLOCKED`; live PR #15 produced `unit=SKIPPED` → `ci=FAILURE` and `mergeStateStatus=BLOCKED`. Both temporary test PRs were closed without merging. | `/root/repo03_settings_review`: **PASS** after final evidence recheck at `84ca8c5098c994f54029b2cad7ad0ba67b974bc9`. |
| `R03-02` / P2 — stale test status | A candidate sentence still said the failure/skip test was required after the evidence table showed both tests complete. Corrected it in commit `84ca8c5`; README and table now agree. | `/root/repo03_settings_review`: **PASS** at `84ca8c5098c994f54029b2cad7ad0ba67b974bc9`. |
| `R03-03` / P2 — issue closure status | Candidate `5a006c1` said to keep Issue #4 open until review was recorded, although it also reported a pass. Updated the evidence to say the issue closes when PR #16 merges. | `/root/repo03_settings_review`: **PASS** at `371f445483587cb0300adb328ec2984734d8abf8`. |
| `R03-04` / P2 — deployment review status | Candidate `5a006c1` marked the Production/Preview boundary review pending despite the same review confirming no deployment job/records and appropriately limiting the Vercel claim. Changed its disposition to PASS while retaining the project-level limitation. | `/root/repo03_settings_review`: **PASS** at `371f445483587cb0300adb328ec2984734d8abf8`. |
| Production/Preview boundary | No deployment job or Preview requirement was added. GitHub deployment records were empty; external Vercel project settings were not read or changed, so no project-level disablement claim is made. A Production launch remains a distinct decision. | `/root/repo03_settings_review`: **PASS** at `5a006c1`. |

**Status:** settings, fail/skip behavior, bounded deployment statements, and the corrected evidence statuses passed independent review at `371f445483587cb0300adb328ec2984734d8abf8`; both temporary test PRs are closed. PR #16 merged as `097c1821d821795497f856f46bf6c7bcfbccd50a` after required CI passed and closed Issue #4. `release-eligible` remains an internal content workflow status, not a learner-facing app state or a server-side state in this pure frontend MVP.

## 19. REPO-01 public repository security baseline — 2026-12-06

**Artifact:** `artifacts/REPO-01/README.md` and `security-settings.json`. GitHub reports the repository public with Issues enabled and `main` as default. Private vulnerability reporting, vulnerability alerts/dependency graph, Dependabot security updates, secret scanning, and push protection are enabled. Issue forms, project labels, `SECURITY.md`, and the origin/default branch were checked against the live repository. REPO-03 records the protected-branch rules and required `ci` context.

**Independent review:** `/root/repo01_review` checked commit `eb421b3169c842c2ab05e6f9a02dbc8c15183ceb`, re-read the live repository/security settings, label catalog, issue fields and repository workflow evidence, and returned **PASS — no P0/P1/P2 findings**. The reviewer confirmed the snapshot was only a few minutes old and found no drift. The full report is summarized in [`artifacts/REPO-01/README.md`](../../artifacts/REPO-01/README.md#independent-review).

| Review item | Finding / disposition | Independent review |
|---|---|---|
| Live settings, labels, forms, Issue #1, branch-protection references, scope and reproducibility | All claims matched the live repository; disabled security features and the Vercel project-level limit are accurately disclosed. | `/root/repo01_review`: **PASS**, no P0/P1/P2 findings at `eb421b3169c842c2ab05e6f9a02dbc8c15183ceb`. |

**Status:** security settings and evidence passed independent review. PR #17 passed all required CI checks and merged as `84b41632b50623789dd87e3bdbf6c9d97ba114d0`; Issue #1 is closed.

## 20. PRODUCT.md product brief — 2026-12-06

**Artifact:** root [`PRODUCT.md`](../../PRODUCT.md). It records the intended product and audience, pure frontend boundary, planned agent content author/review/release capabilities, public-beta gates, research/privacy constraints, and current implementation status. Unknown cohort, timezone, and visual preference remain labeled as assumptions.

**Independent review:** `/root/product_brief_review` first reviewed the pre-fix working-tree draft and raised two P1 and three P2 wording/completeness findings. The corrected brief was committed as `b3a208e5dcb5fc5c5e0974f293df99930a353e58` and rechecked at that exact revision. Result: **PASS**, no residual P1/P2 findings. In particular, the brief distinguishes target MVP from the current neutral smoke shell, qualifies Vercel as a future host, states the `CONTENT-OPS-03` prerequisite, records Figma/runtime evidence gaps, and covers narrow layout and consent-gated research data.

**Status:** product truth and assumptions passed independent review. This does not approve a visual direction or assert that the planned app/workflows have been implemented.


## Design acceptance without Figma — DES-12

Issue #75 changes future design acceptance to the versioned repository sources and reproducible browser evidence described in [Design handoff](../design/DESIGN_HANDOFF.md). Existing Figma records remain historical evidence. DES-11 and FONT-01 still require independent acceptance before player-facing implementation. This decision does not certify the existing prototype or establish learner preference. The DES-12 review and verification are recorded in [its acceptance packet](../../artifacts/DES-12/README.md).

## 23. DES-11 final five-lens handoff — 2026-12-15

**Candidate packet:** [artifacts/DES-11/README.md](../../artifacts/DES-11/README.md) and [source-manifest.json](../../artifacts/DES-11/source-manifest.json). It binds the accepted DES-08, DES-09 and DES-10 source revisions, review-record revisions, merge commits, repo-owned design sources and all 50 indexed browser captures.

| Lens | Evidence and finding status |
|---|---|
| Static content and relationships | DES-02 fixture IDs/order, DES-08–10 SVG/HTML states and projection boundary reviewed. DES08-N1's former native-sync condition was superseded by DES-12 and independently closed. |
| Time, release and review | Pre-release boundary, profile-local R18 New York due label, Day 30/R25 backlog, and five-to-four/single-to-empty queues are in the accepted design evidence. DES09-R1/R2 passed independent fixes. |
| Learner journey and recovery | DES-10 deterministic starts, transitions, tests, capture paths, catch-up and pending-save branches passed independent review. |
| Production/process handoff | Versioned sources, exact revision and hash index, reproduction commands, independent task reviews and content/learner evidence boundaries are recorded. |
| Portability/accessibility | Local pinned fonts and glyph/rights records, 320/390/768/1440 captures, contrast pairs, focus and reduced-motion checks are recorded. Real assistive-technology testing is unavailable. |

**Task-level reviews:** DES-08 scoped PASS at 143e745760b3cb5d2258891f147f12ff4aee6fb9, record at 449b0f1b624be0e627e212fdabe9155dc0c42142; DES-09 PASS at 7bf9e2c28551b070fa3db38e5797eb7f1fb3f947, record at 147520d99d2d8af2a0fda051859e3fa1597c15ec; DES-10 PASS at 7b8717141846c94a198785eb194df64590fc038d, with independent subagent PASS on the record-only candidate 0c15f9e5f468e8bd723fc9c03e300613ea0bacf5, records at 52d37ea367dfde0d597380d2135337ce021cc52a. No open S1/S2 finding is recorded across these scopes. DES08-R3 (S3) was addressed in DES-09 responsive typography and margins.

**Nonblocking handoff finding:** DES11-R1 (S3) records that Issue #11 names docs/design/UI_CONCEPTS.md and docs/design/SUBTITLE_STAGE_EXPERIENCE.md, which are absent from this checkout. DES-11 records the current root DESIGN.md, MVP_GAME_UI_CONCEPTS.md and journey contract as the sources used. The reviewers accepted the substitution and deferred the Issue reference correction to the coordinator.

**DES11-R2 (S2)** identified missing direct hashes for the DES-10 entry, styles and browser checker and the DES-08/09 reproduction tools. The author added those hashes to the manifest. /root adjudicated S2 for portable handoff integrity. Both independent reviewers confirmed the fix at 5ae88366f8c488af2181a3003a0fc45bd86726c8 and closed R2. DES11-R1 remains S3 with the author owning the source-path note and the coordinator owning any Issue reference follow-up.

**Final review status:** /root/eng03_fix and /root/eng04_finish independently passed all five lenses at 5ae88366f8c488af2181a3003a0fc45bd86726c8. Both verified 41 source files, 50 captures and simulated mismatches. DES11-R2 is closed. DES11-R1 is deferred as S3 with the coordinator owning the Issue path follow-up. FONT-01 was accepted separately. The verdict covers design evidence only. Qualified Malay/editor review, content rights clearance, learner preference, runtime behavior and launch readiness remain outside this verdict.

<a id="rel-release-decision-2026-12-16"></a>
## 24. REL-01–REL-04 release decision and external blockers — 2026-12-16

This index/log update fulfills [DOC-01 Issue #163](https://github.com/benyue1978/fun-withus-bm-boleh/issues/163). Its worktree is based on accepted main revision `9ce87f4174d50fe818cc729db46e35786c98b528`; the DOC-01 exact candidate revision and independent documentation review remain to be recorded by its PR.

**Current decision:** REL-04 accepts the candidate for **local internal draft evaluation only**. REL-03 records **public beta NOT READY / BLOCKED**. The repository and candidate files are publicly accessible; public rights for original content are not established. Qualified Malay-editor approval, real learner studies and metrics, real assistive-technology assessment, hosted delivery evidence, and explicit launch authorization are absent. The internal decision is not external approval. No public release, content distribution, host setup, or deployment is authorized.

### Accepted task and artifact revisions

| Task | Issue / PR | Reviewed PR head → accepted merge | Accepted evidence and SHA-256 |
|---|---|---|---|
| REL-01 internal candidate | #157 / [PR #209](https://github.com/benyue1978/fun-withus-bm-boleh/pull/209) | `69e00f8f13afa4c48c872b832c9c194ddd4e7c8b` → `222676649641bf4de56f016587062aa8e653ecaa` | [`artifacts/REL-01/verification.json`](../../artifacts/REL-01/verification.json): `b11dc7e37d11e44c4ce48addd2a5b72b63cbadd334926e921f43f79a98590a12`; build/content pins in that packet. |
| REL-02 independent release review | #158 / [PR #210](https://github.com/benyue1978/fun-withus-bm-boleh/pull/210) | `5e98a4db1f223ea0a4647976937c2bf765ddb0b7` → `6a0755c5155594d64cfc84fbd9d8e8436ef73144` | [`artifacts/REL-02/report.json`](../../artifacts/REL-02/report.json): `f7f8ca62bdef78ee99726d5a4aa9fddee880bb21dcf0fde144d4649cd710cd70`; independent review [comment](https://github.com/benyue1978/fun-withus-bm-boleh/pull/210#issuecomment-7755044348). |
| FIX-03 no-fix disposition | #159 / [PR #211](https://github.com/benyue1978/fun-withus-bm-boleh/pull/211) | `4e7054c8405d199855f0966529eef4b140c57272` → `2f890633a8aab3b8244a78b069c6d923d976711e` | [`artifacts/FIX-03/report.json`](../../artifacts/FIX-03/report.json): `211d8110547be318261928082cb84d5d493d036c7e92c0952a98c75cf4697e88`; no S1/S2 to fix; inherited S3/S4 remain deferred. |
| QA-05 final content audit | #160 / [PR #212](https://github.com/benyue1978/fun-withus-bm-boleh/pull/212) | `8a928e1f9fdbcfa8e943bb13ce12f8e2d73a6c57` → `4eeae63c64e4aba5f88bdb5b805ebc9bb53be878` | [`artifacts/QA-05/report.json`](../../artifacts/QA-05/report.json): `3d21d2dc7d2d340e33eea4e3686dba0e31e31726559beffe46d0da61db4e630c`; no new deterministic finding; pack/projection/evaluator bytes equal QA-04. |
| REL-04 final internal acceptance | #161 / [PR #213](https://github.com/benyue1978/fun-withus-bm-boleh/pull/213) | `6209b21ca987f533bc5f4093bdf8b544ebf49458` → `8d7e03ccabdf123681406e1cc85236d9e6d4c564` | [`artifacts/REL-04/report.json`](../../artifacts/REL-04/report.json): `862c34dba12d9e7a7310235e5aa6460e5a7309bd01446f2c8e7e74096a98f0d9`; independent review [comment](https://github.com/benyue1978/fun-withus-bm-boleh/pull/213#issuecomment-7755785844). |
| REL-03 conditional public-beta ledger | #162 / [PR #214](https://github.com/benyue1978/fun-withus-bm-boleh/pull/214) | `eb6ba46a3b647f62057c6dc9e4eeec3ef192976e` → `9ce87f4174d50fe818cc729db46e35786c98b528` | [`artifacts/REL-03/eligibility.json`](../../artifacts/REL-03/eligibility.json): `74771e1aecb4ec6e66a07da1319e824ead107591ad1b848f56a534072c39b80f`; [final exact-head review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/214#issuecomment-7756452888), and [REL03-R1 recheck](https://github.com/benyue1978/fun-withus-bm-boleh/pull/214#issuecomment-7756304080). |

The candidate pack is [`content/packs/bm-boleh-internal-v1.json`](../../content/packs/bm-boleh-internal-v1.json), SHA-256 `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22`; learner projection SHA-256 `476bc70130f83e3b7e87edcbf673737c4b52f457233021d3f8be7cde06f81c70`; matching evaluator SHA-256 `329bc3dab7499676191062b6a509f7191cd0a775c4cbf874f9510e1f2ea67bba`; runtime candidate SHA-256 `d973107acce3d766f29357a829fbd0ea329c7625d02716581dad17c020dc8c37`. [`artifacts/CNT-18/rights-scope.json`](../../artifacts/CNT-18/rights-scope.json), SHA-256 `1bd6135d04d98bc7c643ace65a724cf8332501f4735010e1ff5d9a568887d904`, records 22 original materials, 140 source scopes, `publicRelease: blocked`, and `originalCopyPublicClearance: not-established`. Its source licenses do not clear original examples, tasks, or narratives for public use.

### External gate disposition

REL-03 records each gate, its source and current evidence or missing artifact in [`artifacts/REL-03/eligibility.json`](../../artifacts/REL-03/eligibility.json). The confirmed status is:

- Repository visibility is **PUBLIC** and candidate source/files are externally accessible. This creates exposure; it does not grant rights.
- Original-content public rights are **not established**. Qualified Malay-editor approval is **not assessed**; EXT-01 says editor availability is unconfirmed. No LANG-01–04 approval artifacts exist.
- W1 (8–10 learners), W2 (5–8), W8 (8–10) and W10–11 (20–30 learners over 14 days) studies were not performed. No accepted BETA consent/participant-operations package, study data, or MET-01 `n/N` report exists. Participant metrics are unavailable, not zero.
- No real assistive-technology session or accessibility-conformance assessment is recorded. Keyboard automation, static evidence, agent review and deterministic checks do not substitute.
- HOST-01 verifies only local static configuration. Hosted routes, CDN behavior and response headers remain unobserved; no host project or deployment is authorized or exists.
- No separate authorization to launch exists; REL-03's decision is blocked. Checksums and merge status identify artifacts only; they grant no release authority.

### Findings and rechecks

All four inherited findings remain **deferred-open**; neither internal acceptance nor this index closes them:

| Finding | Severity | Evidence / disposition |
|---|---|---|
| `PACK02-R1` | S3 | Historical lexical evidence does not establish contemporary Malay register/naturalness. Original-content public rights remain unestablished; qualified editor and rights-owner decisions are still needed. |
| `QA03-R1` | S3 | Entry bundle remains 1,117.07 kB minified / 155.40 kB gzip; performance follow-up remains. |
| `QA03-R2` | S4 | No real screen-reader or learner session; no conformance or learner-validation claim. |
| `HOST01-R1` | S3 | Hosted CDN routing/headers unobserved; no deployment authorized or performed. |

REL-02, FIX-03, QA-05 and REL-04 record no unresolved blocking S1/S2 for their internal evaluation scope. REL-03's independent exact-head review passed with no S1/S2 or new findings; the two REL-03 documentation findings were fixed and rechecked in PR #214. Those scoped reviews are agent evidence, not human/editor/learner approval.

### Reproducible verification and documentation links

REL-04 recorded passes for `pnpm install --frozen-lockfile`; `node artifacts/CNT-18/assemble.mjs --check`; `node --experimental-strip-types artifacts/CNT-18/verify.mjs --check`; QA-04 audit and `--git`; `node artifacts/PACK-02/verify.mjs --git`; `BUILD_ID=d0274697e970 pnpm build`; PACK-02 `--dist`; comparison of 27 built-file rows to REL-01 with zero mismatches; and REL-02/FIX-03/QA-05 clean-archive manifests. REL-03 additionally verified its manifest, recomputed referenced hashes, checked the public repository status, inventoried 13 expected external-gate paths (all missing), and reran CNT-18, QA-04, PACK-02 and local HOST-01 configuration verification. Exact outputs are in the linked reports; HOST-01 continues to say hosted behavior is unverified.

For this documentation diff, `python3 artifacts/DOC-01/check-links.py` checked local destinations and heading fragments in `docs/README.md`, this review log, and the DOC-01 evidence packet; result: **81 links checked, 0 broken**. `git diff --check` passed. The reproducible checker and exact file hashes are in [`artifacts/DOC-01/README.md`](../../artifacts/DOC-01/README.md). A link check confirms local destinations/fragments only; it does not validate release claims. DOC-01 Issue #163 remains subject to its independent documentation review and exact-head recheck.
