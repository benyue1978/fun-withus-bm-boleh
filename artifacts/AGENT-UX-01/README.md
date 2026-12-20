# AGENT-UX-01 · Local simulated usability trial

## Scope

Issue [#435](https://github.com/benyue1978/fun-withus-bm-boleh/issues/435). Base revision `6937a7be14b34ff49ab6a78f0a0cfbdd163f6147`. Local Vite default internal candidate at `http://127.0.0.1:4197/`. Three separate Chromium contexts explored first entry, resumption and narrow-screen use. The UI and content were unchanged during the trial. A release-script edit briefly restarted Vite; the returning session retried in a fresh context.

The agents simulated perspectives. No real learners participated. This report is advisory and has no effect on release eligibility. It does not measure learning, satisfaction or accessibility conformance.

## Sessions

| Agent | Scope and observed path | Positive observation | Limits |
| --- | --- | --- | --- |
| `/root/novice_session` | Chromium 1280×720, fresh Today → Start lesson → select an answer → Check answer → feedback → Continue → step 2 | English prompt and progress were visible | First two steps only; no retry or offline test |
| `/root/return_session` | Fresh Chromium, start lesson, answer, Continue, Back to learning path → Today shows 1/8 → Resume lesson → step 2; reload preserved progress | Resume returned to the next step | Viewport not reported; no long-duration return tested |
| `/root/mobile_session` | Chromium 375×812 with touch emulation, Today → Start lesson → answer → Check answer → feedback → Continue | No horizontal overflow observed at the first puzzle | Narrow viewport emulation only; no physical device or screen reader |

Representative first-puzzle screenshots were captured separately using fresh Chromium contexts at [desktop](desktop-first-puzzle.png) and [mobile](mobile-first-puzzle.png). They show the same local UI, not recordings of the agents' sessions.

## Advisory findings

| ID | Priority | Observation | Hypothesis and suggested follow-up | Disposition |
| --- | --- | --- | --- | --- |
| UX-01 | P2 | The Malay lesson theme appears above the English prompt without a gloss in the first puzzle. | A beginner may wonder whether it is needed to answer. Consider an on-demand meaning or clearer hierarchy. | Open suggestion |
| UX-02 | P2 | Today shows “0 due / Review due words” before the first lesson. | An empty-state explanation could clarify when review becomes available. | Open suggestion |
| UX-03 | P2 | At 375×812 the hint begins near the bottom of the first viewport; the conversation practice control is much farther down. | Explore keeping contextual help close to choices and labeling optional practice clearly. | Open suggestion |
| UX-04 | P3 | Five navigation items remain visible in the narrow view. | Consider testing a more compact navigation treatment before changing it. | Optional |

Priorities reflect simulated friction and are subject to change. No actual learner reactions were observed. The trial did not cover all lessons, long-term learning, assistive technology, offline recovery or hosted behavior. Follow-up work can be selected independently of release.

## Reproduction and method

Run `pnpm install --frozen-lockfile`, then `pnpm dev --host 127.0.0.1 --port 4197`. Start isolated Chromium contexts and follow the paths above. The reusable [skill](../../skills/bm-boleh-agent-usability/SKILL.md) and [report template](../../docs/research/agent-usability-template.md) define scope, evidence and follow-up. Record a new revision and session ID for future runs.
