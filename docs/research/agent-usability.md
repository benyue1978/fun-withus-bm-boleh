# Optional Agent usability sessions

The [session skill](../../skills/bm-boleh-agent-usability/SKILL.md) describes how agents explore BM Boleh from simulated learner perspectives. Sessions can be started at any time and have no fixed coverage or frequency. They are advisory and never a quality or release gate. A session is not evidence of real learner behavior or accessibility conformance.

## Start a session

Provide a question, candidate revision or build ID, authorized URL, scope, perspectives and time budget. For example, explore first entry through feedback on mobile and desktop, or inspect resuming a previously started lesson. Use isolated browser contexts and synthetic progress. Assign distinct agents when useful and let them navigate without a prescribed click path.

## Record and use results

Use the [report template](agent-usability-template.md). Record actual actions, observed UI responses, environment, evidence, limitations and hypotheses separately. Review static relationships and the sequence of interactions where relevant. Triage reproducible issues as P1, meaningful friction as P2 and polish as P3. Link accepted follow-up issues; optional suggestions may be deferred. No result changes the release state automatically.

This process is separate from [facilitated learner research](validation-session-guide.md). It cannot establish retention, language acquisition, real-world accessibility or legal clearance. Do not collect real user data. If tools cannot operate the browser, report the incomplete scope explicitly.

## Local operation

Install the pinned dependencies as in the [README](../../README.md), run `pnpm dev --host 127.0.0.1`, and give the resulting URL and current commit to the agents. Use fresh browser contexts. Keep evidence under `artifacts/AGENT-UX-<session>/` with no personal data. The local internal candidate is for evaluation and has its own content and hosting restrictions.
