# 12-Week MVP Roadmap

> **Planning unit:** Weeks and capability-based work packages, not assumed headcount. Work can overlap only when dependency and review boundaries allow it. Parallelism follows the available agent capacity and is not a fixed team-size assumption.

> **Feasibility status:** The 12-week horizon is a delivery target and planning hypothesis, not a demonstrated commitment; REPO-02 provides an initial toolchain/smoke baseline, but there is no sustained cycle-time history or measured agent capacity. W1, W4, W7, and W9 are reforecast points. W8–W9 are the heaviest content/engineering overlap: if evidence shows the candidate pack cannot be completed and independently checked on the remaining calendar, record the date/scope decision then. Do not claim 12-week feasibility from task count alone, and do not bypass editorial, access, portability, or release gates to preserve the date.

## Delivery strategy

Build one end-to-end, reviewed vertical slice early; then grow content and templates behind a stable pack contract. Freeze scope by week 2, protect weeks 10–11 for a real 14-day closed beta when participants are available, and reserve week 12 for fixes, migration/export verification, and release review. If users/editors cannot be recruited, do not fabricate the gate: finish an internal MVP and label validation pending.

### Work lanes (roles, not people)

| Lane | Accountable artifacts |
|---|---|
| Product and research | Brief, assumptions, user tasks, pilot protocol, metric definitions |
| UX and visual design | User journeys, three comparable editable repository directions, chosen direction recommendation, token/state spec |
| Architecture and contracts | Content schema, progress/event ports, versioning, portability ADRs |
| Client and quality | PWA journeys, four templates, offline, accessibility and release evidence |
| Content and language QA | 30 Sparks, 140 unique targets, 140 transfer prompts, 150 steps across all editions (including 10 synthesis steps), sources/rights, language review packets |
| Independent review/release | Five separate review lenses, severity log, rechecks, release pack |

The same agent may change roles between tasks, but no artifact author approves that artifact. Keep coding, content, and design outputs behind review checkpoints, not one giant final review. Agent-operated content production is an MVP capability, not a fallback: the repository carries portable generation/review skills, machine-checkable review evidence, and an internal release gate so routine authoring does not depend on recruiting human content staff. Public-beta language/editor, rights, and real-learner gates stay external and explicit.

## Weekly outcomes and gates

| Week | Outcome and smallest meaningful proof | Review / gate |
|---|---|---|
| 0 — Repository bootstrap | Link the public GitHub repository; choose the frontend framework/package manager; establish Issues and public-repository security settings; prove a clean local static build and GitHub Actions checks; protect `main` using the verified `ci` context. Do not create Vercel Preview; leave Production disabled pending explicit launch approval. | The repo is reachable, a clean static build works, checks have stable names, and branch rules protect `main`. Vercel Preview is not a gate; Production is not enabled by merge. Branch-rule evidence is in [`artifacts/REPO-03/`](../../artifacts/REPO-03/README.md). |
| 1 — Understand | Product brief, assumptions log, research guide; first 8–10 learner discovery interviews if recruitable; static entity graph and initial schedule. | Product/discovery review checks real need, scope and claims. Do not freeze audience or content policy without evidence. |
| 2 — Compare | Three editable repository direction concepts on the same Day 08 task; full journey/state proposal, exact fixture, schema v0 and portability map. Concept sessions run only if recruitable; direction choice remains an agent recommendation without participants. | Five lenses review the proposal. The historical Figma source has known-state defects; the repository design remains provisional; no learner UI coding is released by this milestone. |
| 3 — Contract and design handoff | Retain accepted ARC-02 v1.1.0 as the typed-input baseline; complete ARC-02B's additive v1.2.0 learner-safe hint/feedback projection before ARC-03 freezes the four player-facing contracts. Continue the event/progress port, time/review rules, export format and accessibility inventory in independent tasks; reproduce repository sources, fix known issues, add missing time/viewport variants, wire journeys, pin local fonts and complete DES-11 review. | Independent schema/data review and five-lens visual/journey/accessibility/handoff review. ARC-03 cannot begin before ARC-02B is independently accepted and its exact schema/projection/evaluator/tool/contract/packet pins are recorded. VS-01/VS-05 wait for DES-11 and FONT-01; VS-02 also waits for ARC-02B and ARC-03. Storage/domain tasks such as VS-04 may proceed independently. |
| 4 — Vertical slice | After ARC-02B, ARC-03, design and font gates pass: responsive Today → Puzzle → Feedback → Spark → Save → Review path for one candidate edition; local persistence and one candidate content pack. Freeze the content and template contracts before building the agent content workflow. | At the W4 reforecast, move the template-dependent slice if ARC-02B or ARC-03 is not accepted; do not substitute generic placeholder feedback. Independent shell/storage work may continue. Review the projection-only hint → submit → wrong feedback → retry → correct/debrief journey, keyboard flow and offline interruption. Verify learner UI and accessibility tree never expose internal content workflow states. |
| 5 — Template 1 + agent content operations | Implement and accept CONTENT-OPS-01–03 from their exact schema/design/audit dependencies while template work continues. Exercise the author → independent reviewer → deterministic release gate → clean learner-pack projection loop on a synthetic sample before authoring Arc 1 in bounded batches. Run QA-01 and the release gate for every candidate batch. | A different agent reviews each content batch against language/source evidence, exact graph and time state, learner journey/transfer, and production-process/portable-handoff lenses; engine review checks answer determinism. CI checks recorded evidence and clean projection without invoking a model or claiming that a review actually happened. Agent review never implies qualified Malay-editor approval. |
| 6 — Templates 2–3 | Word form/meaning and sentence ordering; Arc 1 complete, Arc 2 draft; attempt/history version records. | Template conformance and version-history review; qualified editor checks the complete Arc 1 packet or records an external blocker. |
| 7 — Template 4 + Today/Archive | Context-to-expression matching; complete four arcs outline, 30-edition manifest; catch-up and archive. | Journey review includes first session, missed week, timezone shift, returning due learner; qualified editor reviews Arc 2. |
| 8 — Content and formative QA | Draft the first 21 editions (arcs 1–3), their allocated target records, 21 Sparks and 105 target-specific transfer prompts; complete 105 of 150 total puzzle steps and 105 of 140 unique targets; run 8–10 external formative sessions if recruitable. | Qualified editor review continues by arc; rights audit. Formative findings become linked backlog tasks. |
| 9 — Finish pack, review and portability | Complete editions 22–30 (arc 4 plus capstones), 35 remaining unique targets, nine Sparks, 45 puzzle steps and 35 transfer prompts; finish all 150 steps and 140 target reviews, deterministic scheduler, offline cache/save recovery, import/export, and migration evidence. | Qualified editor reviews Arc 4/capstone material; static history/provenance and time-boundary review covers recovery and withdrawn content. |
| 10 — Beta if eligible; internal hardening otherwise | If external gates pass, prepare the 30-edition candidate, consent/info sheet and 20–30 learner invitation. Otherwise run only internal scripted acceptance and record the specific unavailable gates; agents are never counted as learners. | Beta entry requires no open S1/S2, known content rights, qualified editor sign-off for user-facing Malay and export/data recovery. Internal acceptance does not imply beta readiness. |
| 11 — Beta findings or explicit no-sample record | If a real 14-day beta runs, capture return/transfer window, opt-in feedback, issue triage and event report. If it does not, publish an unavailable-evidence report and triage internal QA findings without inventing participant results. | Independent metrics/process review; no efficacy claims; privacy/content issues dispositioned when evidence exists. |
| 12 — Internal MVP release decision; public beta separate | Fix verified internal P0/P1, audit the candidate pack, verify export compatibility, and prepare the release packet. Run the final independent five-lens review, fix any findings, re-audit changed content and have an independent reviewer recheck before sign-off. External beta findings feed fixes only if collected. | Internal MVP can be accepted with validation pending; the public-beta eligibility ledger is a separate evidence-gated outcome and must record missing external gates. |

Calendar dates are set at kickoff. A calendar week is not proof by itself: each outcome needs a linked artifact and its review record.

## Milestone definitions

- **M1 — Product/design baseline (design sign-off targeted for end W3):** assumptions, exact fixture, three comparable editable concepts plus the repaired, journey-wired recommended direction reproducible from repository sources, schema v0/portability map, and five-lens review with open blockers named. Agent recommendation is distinguished from learner evidence. The W3 reforecast confirms the design handoff estimate.
- **M2 — Portable vertical slice (end W4):** canonical pack and progress contract, complete real journey, local save and keyboard/offline proof.
- **M3 — Functional breadth (end W7):** all four templates and journeys; archive/catch-up; 30-day manifest; version/history behavior.
- **M4 — Content complete, beta candidate (end W9):** all 30 editions/Sparks, target inventory and transfer review; content audit; offline/export/data recovery.
- **M5 — Internal release decision (end W12):** final fixes, portability and quality evidence, decision record. Publish pilot findings if collected; otherwise record unavailable status. Public-beta readiness is a separate evidence-gated outcome.

## Evidence and handoff format

Each work package uses the issue fields in [Task backlog](03-task-backlog.md): ID, role, dependencies, output, acceptance evidence, estimate, reviewer. Evidence is stored in repository paths. For each design outcome, record editable source, revision/date, reproduction commands, browser captures and corresponding token/content references. Figma links are optional historical context. Reviews link to exact artifact versions.

## Critical path and scope cuts

**Critical path:** repository/static-build bootstrap → learner/problem framing → exact fixture + editable comparison → content/progress contracts → ARC-02B v1.2.0 learner hint/feedback projection → ARC-03 template contracts → VS-02 first template → full pack/rights → beta → release review. Runtime is a static Vercel PWA; there is no Railway service or database in the MVP.

If schedule slips, protect: one complete journey, four distinct MVP objectives (or explicitly cut one with a scope decision), versioned IDs/progress export, content provenance, 30-day coherent pack, and accessibility. Cut in this order: optional audio, decorative scenes, nonessential analytics, secondary archive polish, then reduce pack breadth only through a reviewed scope decision. Never cut editor approval and present the result as publication-ready Malay.

## Related documents

- [MVP charter](00-mvp-charter.md)
- [Portable architecture](01-portable-architecture.md)
- [Task backlog](03-task-backlog.md)
- [Quality and release gates](04-quality-release-and-risks.md)
- [Review protocol](05-review-protocol-and-log.md)
