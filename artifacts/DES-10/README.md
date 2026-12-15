# DES-10 — Learner journey prototype

[Issue #10](https://github.com/benyue1978/fun-withus-bm-boleh/issues/10) depends on accepted DES-09 and ARC-05. This is a standalone, editable design prototype, separate from the production application. Figma is optional historical context. The [responsive study](../DES-09/README.md), [journey contract](../../docs/design/UX_REDESIGN_AND_LEARNER_JOURNEY.md), [Day 08 fixture](../DES-02/day-08-fixture.v1.0.0.json) and [review-v1 vectors](../../docs/architecture/review-v1.md) are the inputs.

## Run

From the repository root, run `python3 -m http.server 18766 --bind 127.0.0.1` and open [the prototype](http://127.0.0.1:18766/artifacts/DES-10/index.html). The study controls above the prototype reset the simulated start. They are outside the learner view. The optional journal-unavailable control exercises the memory-only warning.

[HTML](index.html), [CSS](prototype.css), [view](prototype.js) and [transition model](machine.js) are editable. The view uses the [DES-09 styles](../DES-09/study.css) and local fonts. The model injects fixed instants and zones. It does not read the device clock, write storage or call a service. Save, reconnect and answer results are simulated for design review.

## Starts and inputs

| Start | UTC instant / zone | Expected initial state |
| --- | --- | --- |
| Before release | 2027-01-31T15:59:59Z / Asia/Kuala_Lumpur | 31 Jan 23:59:59 MYT. View route only. Day 01 unavailable. |
| Released first run | 2027-02-07T16:00:00Z / Asia/Kuala_Lumpur | 8 Feb 00:00 MYT. Day 08 available. |
| Returning / catch-up | 2027-02-09T00:00:00Z / Asia/Kuala_Lumpur | 9 Feb 08:00 MYT. Day 09, five due, oldest incomplete Day 08. |
| Single due item | 2026-01-04T21:00:00Z / America/New_York | R18, 4 Jan 16:00 UTC−05. Independent one-item queue. |
| Offline / pending save | 2027-02-08T04:00:00Z / Asia/Kuala_Lumpur | 8 Feb 12:00 MYT. Spark save starts offline. |

## Action and state matrix

The action IDs and guards are implemented in [machine.js](machine.js). The source screen and destination below describe the visible transitions. Start selection resets the fixture.

| Source | Action | Destination / expected visible result |
| --- | --- | --- |
| pre | View route | route, Day 01 unavailable |
| route (pre-release) | Back to today | pre, no puzzle or archive entry |
| today | Start today’s route | puzzle, no selection, check disabled |
| puzzle | Show hint | puzzle, hint 1 then 2, selection retained |
| puzzle | Choose A/B/C | puzzle, selected reply, check enabled |
| puzzle (B/C) | Check answer | wrong, explanation and retry |
| wrong | Retry | puzzle, selection cleared |
| puzzle (A) | Check answer | correct, hint status retained |
| correct | Open Spark | spark, target not yet saved |
| spark (online) | Save to Pocket | saved, confirmation |
| saved | Finish edition | complete, next review 9 Feb 05:00 MYT |
| complete | View route / Back to today | route / today |
| returning | Continue today | edition-today, Day 09 available |
| returning | View route / Archive | route / archive, oldest incomplete Day 08 |
| route / archive | Open edition 08 / Continue edition 08 | puzzle for Day 08 |
| returning | Start review | review, position 1, five due |
| review (selected) | Check answer | review-feedback, explanation and next stage |
| review-feedback (five-item fixture) | Continue | review, position 2, four due |
| review-feedback (single-item fixture) | Continue | empty, no reviews due |
| review | Defer today | deferred, stage unchanged; return to today |
| spark (offline) | Save to Pocket | pending, journal retained or memory-only warning |
| pending (offline) | Reconnect | pending, Retry save available |
| pending (connected) | Retry save | saved, confirmation |
| empty / deferred | Today | today or returning for the active fixture |

The five-item queue and single-item queue are independent fixtures. The latter demonstrates the empty boundary. Pre-release cannot enter a puzzle through route, archive or catch-up. The Day 09 overview preserves access to the oldest incomplete edition. The selected-answer and hint states keep Check answer disabled until selection.

## Verification

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
node --test artifacts/DES-10/machine.test.js
node artifacts/DES-10/browser-check.mjs
git diff --check
```

The browser check uses a loopback Python server on port 18766. It exercises the named paths and writes [dated captures and index](browser-2026-12-15/index.json). Captures use Chromium at 390 × 844 CSS px. The source and capture checks establish simulated transitions and visible states. Runtime persistence, real clock behavior, accessibility with assistive technology, qualified Malay review and learner validation remain separate.

## Independent review

A reviewer independent of the author must follow the five starts and named branches, verify the fixed time inputs and both queue boundaries, inspect source/capture consistency and record the exact revision, findings and rechecks. DES-11 remains the separate five-lens acceptance gate.

## Independent recheck

Reviewer `/root` passed the DES-10 prototype at
`7b8717141846c94a198785eb194df64590fc038d`. The reviewer checked the five
starts, action guards, release lock, hint/retry/save paths, five-to-four and
single-to-empty queue behavior, time/zone inputs and visible captures. They
reproduced all seven node tests and Chromium path captures byte-identically,
and verified a clean diff. No S1 or S2 findings were recorded. Persistence,
assistive-technology behavior and learner validation remain outside this
design prototype's evidence.

Independent subagent reviewer `/root/eng04_finish` also passed exact revision
`0c15f9e5f468e8bd723fc9c03e300613ea0bacf5`. The reviewer independently ran
the seven node tests, browser paths, capture hashes and diff check. They verified
all five UTC/zone starts, guards, release lock, answer and hint branches,
catch-up, both queue boundaries, defer and offline journal/memory recovery.
No S1/S2 findings. The simulated storage and assistive-technology limits above
remain in effect.
