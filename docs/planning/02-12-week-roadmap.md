# 12-Week MVP Roadmap

> **Planning unit:** Weeks and capability-based work packages, not assumed headcount. Work can overlap only when dependency and review boundaries allow it. Parallelism follows the available agent capacity and is not a fixed team-size assumption.

> **Feasibility status:** The 12-week horizon is a delivery target and planning hypothesis, not a demonstrated commitment; this repository has no implementation baseline, cycle-time history, or measured agent capacity. W1, W4, W7, and W9 are reforecast points. W8–W9 are the heaviest content/engineering overlap: if evidence shows the candidate pack cannot be completed and independently checked on the remaining calendar, record the date/scope decision then. Do not claim 12-week feasibility from task count alone, and do not bypass editorial, access, portability, or release gates to preserve the date.

## Delivery strategy

Build one end-to-end, reviewed vertical slice early; then grow content and templates behind a stable pack contract. Freeze scope by week 2, protect weeks 10–11 for a real 14-day closed beta when participants are available, and reserve week 12 for fixes, migration/export verification, and release review. If users/editors cannot be recruited, do not fabricate the gate: finish an internal MVP and label validation pending.

### Work lanes (roles, not people)

| Lane | Accountable artifacts |
|---|---|
| Product and research | Brief, assumptions, user tasks, pilot protocol, metric definitions |
| UX and visual design | User journeys, three comparable Figma directions, chosen direction recommendation, token/state spec |
| Architecture and contracts | Content schema, progress/event ports, versioning, portability ADRs |
| Client and quality | PWA journeys, four templates, offline, accessibility and release evidence |
| Content and language QA | 30 Sparks, 140 unique targets, 140 transfer prompts, 150 steps across all editions (including 10 synthesis steps), sources/rights, language review packets |
| Independent review/release | Five separate review lenses, severity log, rechecks, release pack |

The same agent may change roles between tasks, but no artifact author approves that artifact. Keep coding, content, and design outputs behind review checkpoints, not one giant final review.

## Weekly outcomes and gates

| Week | Outcome and smallest meaningful proof | Review / gate |
|---|---|---|
| 0 — Repository bootstrap | Link the public GitHub repository; choose the frontend framework/package manager; establish Issues and public-repository security settings; prove a clean local static build and GitHub Actions checks; then apply branch rules to the verified `ci` context. Do not create Vercel Preview; leave Production disabled pending explicit launch approval. | No feature implementation starts until the repo is reachable, a clean static build works, checks have stable names, and branch rules protect the default branch. Vercel Preview is not a gate; Production is not enabled by merge. |
| 1 — Understand | Product brief, assumptions log, research guide; first 8–10 learner discovery interviews if recruitable; static entity graph and initial schedule. | Product/discovery review checks real need, scope and claims. Do not freeze audience or content policy without evidence. |
| 2 — Compare | Three editable Figma direction concepts on the same Day 08 task; full high-fidelity state/journey specification for the recommended direction; 5–8 concept sessions if recruitable; exact content fixture; schema v0 and portability map. | Five separate review lenses: static relationships, time, learner journey, production/handoff, and portability/access. Resolve P0/P1; choose a recommended direction or record why selection remains open. |
| 3 — Contract | Schema v1, template contracts, event/progress port, time/review rules, export format, accessibility state inventory. | Engineering/DX and data-graph review; sample pack validates, dangling refs fail visibly. |
| 4 — Vertical slice | Responsive Today → Puzzle → Feedback → Spark → Save → Review path for one candidate edition; local persistence and one content pack. | Independent end-to-end walkthrough, keyboard and offline interruption. Fix all critical journey blockers before expanding. |
| 5 — Template 1 + content pipeline | Situation/register template; author preview and content audit command/report; Arc 1 content draft; prepare a qualified-editor packet. | Agent language review checks target–answer–source chain; engine reviewer checks answer determinism and variants. External approval is never inferred from agent review. |
| 6 — Templates 2–3 | Word form/meaning and sentence ordering; Arc 1 complete, Arc 2 draft; attempt/history version records. | Template conformance and version-history review; qualified editor checks the complete Arc 1 packet or records an external blocker. |
| 7 — Template 4 + Today/Archive | Context-to-expression matching; complete four arcs outline, 30-edition manifest; catch-up and archive. | Journey review includes first session, missed week, timezone shift, returning due learner; qualified editor reviews Arc 2. |
| 8 — Content and formative QA | Draft the first 21 editions (arcs 1–3), their allocated target records, 21 Sparks and 105 target-specific transfer prompts; complete 105 of 150 total puzzle steps and 105 of 140 unique targets; run 8–10 external formative sessions if recruitable. | Qualified editor review continues by arc; rights audit. Formative findings become linked backlog tasks. |
| 9 — Finish pack, review and portability | Complete editions 22–30 (arc 4 plus capstones), 35 remaining unique targets, nine Sparks, 45 puzzle steps and 35 transfer prompts; finish all 150 steps and 140 target reviews, deterministic scheduler, offline cache/save recovery, import/export, and migration evidence. | Qualified editor reviews Arc 4/capstone material; static history/provenance and time-boundary review covers recovery and withdrawn content. |
| 10 — Beta if eligible; internal hardening otherwise | If external gates pass, prepare the 30-edition candidate, consent/info sheet and 20–30 learner invitation. Otherwise run only internal scripted acceptance and record the specific unavailable gates; agents are never counted as learners. | Beta entry requires no open S1/S2, known content rights, qualified editor sign-off for user-facing Malay and export/data recovery. Internal acceptance does not imply beta readiness. |
| 11 — Beta findings or explicit no-sample record | If a real 14-day beta runs, capture return/transfer window, opt-in feedback, issue triage and event report. If it does not, publish an unavailable-evidence report and triage internal QA findings without inventing participant results. | Independent metrics/process review; no efficacy claims; privacy/content issues dispositioned when evidence exists. |
| 12 — Internal MVP release decision; public beta separate | Fix verified internal P0/P1, audit the candidate pack, verify export compatibility, and prepare the release packet. Run the final independent five-lens review, fix any findings, re-audit changed content and have an independent reviewer recheck before sign-off. External beta findings feed fixes only if collected. | Internal MVP can be accepted with validation pending; the public-beta eligibility ledger is a separate evidence-gated outcome and must record missing external gates. |

Calendar dates are set at kickoff. A calendar week is not proof by itself: each outcome needs a linked artifact and its review record.

## Milestone definitions

- **M1 — Product/design baseline (end W2):** assumptions, exact fixture, three comparable editable concepts plus one complete recommended-direction journey/state design, schema v0 and portability map, current five-lens review, and scope decision.
- **M2 — Portable vertical slice (end W4):** canonical pack and progress contract, complete real journey, local save and keyboard/offline proof.
- **M3 — Functional breadth (end W7):** all four templates and journeys; archive/catch-up; 30-day manifest; version/history behavior.
- **M4 — Content complete, beta candidate (end W9):** all 30 editions/Sparks, target inventory and transfer review; content audit; offline/export/data recovery.
- **M5 — Internal release decision (end W12):** final fixes, portability and quality evidence, decision record. Publish pilot findings if collected; otherwise record unavailable status. Public-beta readiness is a separate evidence-gated outcome.

## Evidence and handoff format

Each work package uses the issue fields in [Task backlog](03-task-backlog.md): ID, role, dependencies, output, acceptance evidence, estimate, reviewer. Evidence is stored as repo paths or Figma page/frame links, not solely as chat claims. For every Figma outcome, record frame name, version/date, screenshot/export where tool support allows, and corresponding portable token/content reference. Reviews link to exact artifact versions.

## Critical path and scope cuts

**Critical path:** repository/static-build bootstrap → learner/problem framing → exact fixture + editable comparison → content/progress contracts → vertical slice → four template conformance → full pack/rights → beta → release review. Runtime is a static Vercel PWA; there is no Railway service or database in the MVP.

If schedule slips, protect: one complete journey, four distinct MVP objectives (or explicitly cut one with a scope decision), versioned IDs/progress export, content provenance, 30-day coherent pack, and accessibility. Cut in this order: optional audio, decorative scenes, nonessential analytics, secondary archive polish, then reduce pack breadth only through a reviewed scope decision. Never cut editor approval and present the result as publication-ready Malay.

## Related documents

- [MVP charter](00-mvp-charter.md)
- [Portable architecture](01-portable-architecture.md)
- [Task backlog](03-task-backlog.md)
- [Quality and release gates](04-quality-release-and-risks.md)
- [Review protocol](05-review-protocol-and-log.md)
