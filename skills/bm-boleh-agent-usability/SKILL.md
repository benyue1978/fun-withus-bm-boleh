---
name: bm-boleh-agent-usability
description: Run optional, scoped BM Boleh usability sessions with simulated learner agents. Use when asked to explore learner journeys, collect experiential feedback, or repeat a targeted usability session.
---

# Agent-simulated usability

Skill version: 1.0.0

This is an optional exploratory practice. Agents simulate perspectives and operate the product. Their observations can inform design work at any time. They do not establish real learner outcomes, accessibility conformance, or release eligibility. Never make running a session or resolving its findings a release condition.

## Set up a session

1. Record the question, candidate revision or build identifier, URL/environment, scope and exclusions. Scope may be one screen, a journey, a device, or an extended sequence. Choose a practical time budget and distinct perspectives appropriate to the question. Examples include a first-time learner, a returning learner, or a learner using a narrow viewport.
2. Assign separate agents to the perspectives where available. Give each the goal and context without prescribing the clicks or expected findings. Use a fresh isolated browser profile per session. To test a return journey, create synthetic progress through the UI or document the synthetic fixture used. Never use real learner data.
3. Use a local or explicitly authorized environment. Record browser, viewport, starting state, steps actually taken and observable results. If browser access fails, record the limitation and do not fabricate a session. Keep screenshots free of personal data and store only necessary evidence.

## Explore and synthesize

4. Inspect static content and relationships, navigation and visual hierarchy. Where in scope, follow the journey over time including feedback, retry, continuation, interruption and recovery. Check keyboard and responsive behavior as applicable. Distinguish English product framing from Malay learning content. Do not infer how a real person feels from an agent action.
5. Each agent reports observations with reproducible steps, evidence and limitations. Separate observed behavior from hypotheses and suggestions. Record what was not tested. Capture positives as well as friction. Do not collect personal information or raw learner answers.
6. The coordinator deduplicates findings and assigns priority. P1 means a reproducible blocker or serious confusion, P2 a meaningful friction point, P3 a polish suggestion. This prioritizes follow-up work and does not affect release eligibility. Create issues for accepted actions when useful, with evidence and an owner or next action. Mark disagreements and uncertainty.
7. Keep the session report outside learner content. Record agent identities as actual available identifiers, scope and candidate revision. Repeat only the affected scope after changes or run a broader session on request. Use findings to improve this skill when its instructions caused a blind spot.
