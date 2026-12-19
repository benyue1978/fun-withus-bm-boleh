# Review v1 calendar and queue contract

> **Historical specification note:** R27–R29 describe earlier version-change proposals. Current runtime does not migrate schedules or substitute prompts across content versions. Unavailable content is reported without showing its text.
>
> **Status:** Provisional product and engine contract for the internal MVP. The intervals are hypotheses, not a cognitive-science or learning-efficacy claim. Exact example outputs below are conformance vectors; they are not production-runtime or learner-study evidence.

## Purpose and accepted inputs

`review-v1` defines how an injected UTC instant becomes an edition-availability decision, a local review date, an absolute `dueAt`/`deferUntil`, and a stable due-queue order. It does not prescribe UI widgets, a storage vendor, account, server, or learner-facing workflow metadata.

Accepted inputs, pinned in [the ARC-05 evidence packet](../../artifacts/ARC-05/README.md):

- [DISC-04 product decisions](../research/product-decisions.md) and its independent evidence packet: accepted merge `f11e53f011614bececeba76b646673e8898ad0b0`.
- [MVP charter](../planning/00-mvp-charter.md): accepted at the same merge.
- [Portable architecture map](../planning/01-portable-architecture.md): accepted ARC-00 merge `d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7`.

The audience, schedule usefulness, 05:00/20:00 convenience, and success thresholds remain provisional under DISC-04. The first release date is unset.

## Calendar and event contract

There are two independent calendars:

1. **Edition release clock:** `packTimezone` is immutable within a pack version. The current product baseline is `Asia/Kuala_Lumpur`. `Today` uses the pack-local date; it never uses the profile's review timezone.
2. **Review clock:** `profileTimezone` starts at `Asia/Kuala_Lumpur` and can change. Recurrences use its local calendar date. A change affects future calculations and display labels but does not rewrite stored event instants or existing absolute due instants.

A deterministic call receives `nowUtc`, the explicit timezone IDs, `lastObservedNowUtc`, and the timezone-rules version. It does not guess from the browser or device's current timezone. For clock handling, `effectiveNowUtc = max(nowUtc, lastObservedNowUtc)`; persist the new high-water value only when it advances. A backwards clock jump cannot hide work that was already due. A forwards jump can make work due early; explain the device-date context and do not rewrite past events.

Each emitted review event records, at minimum, its stable event/schedule/content-version IDs, `occurredAt` UTC instant, `profileTimezone`, derived ISO `localDate`, `timezoneRulesVersion`, `reviewAlgorithmId: "review-v1"`, input stage/outcome, and the resulting absolute `dueAt` or `deferUntil`. Attempt and prompt snapshots stay on their exact immutable content/template version. IDs and workflow status stay in the local progress contract or repository evidence; they are never learner-visible production states.

Comparisons are inclusive: a schedule is due when `effectiveNowUtc >= dueAt`; when it has an active defer, it becomes due when `effectiveNowUtc >= deferUntil`. The input instant and chosen wall-time resolution are retained so an event can be replayed.

## `review-v1` scheduling rules

Let `D` be the review event's local calendar date in the saved profile timezone. Day addition is calendar-date addition, not elapsed 24-hour arithmetic.

- Completing a primary-target step on local date `D` creates its first schedule for `D+1` at 05:00 local.
- A correct, unhinted answer advances stage 1 to `D+3` at 05:00; stage 2 advances to `D+7`; stage 3 and later stay capped at `D+7`.
- A wrong or hinted answer resets to stage 1 and schedules `D+1` at 05:00.
- A defer before 20:00 local sets `deferUntil` to 20:00 on `D`. A defer at or after 20:00 sets it to 05:00 on the next local date. Deferral does not count as an answer, change the review stage, or erase the original schedule/answer history.
- If a learner answers late, the next local date is based on the answer event's local date, not the overdue `dueAt` date. This prevents creating a due instant in the past.
- No review item blocks a newly released edition. Missed days do not create penalties, streak loss, or a replay lock.

The 05:00 and 20:00 wall times are the product baseline. If a chosen IANA zone's rules make a configured wall time nonexistent, resolve to the first valid local instant after the gap on the intended date. If the wall time occurs twice, choose the earlier occurrence (earlier UTC instant). Persist the intended date/time, zone, rule version, and chosen instant. `Asia/Kuala_Lumpur` currently resolves to UTC+08 without DST in the pinned reference data; New York vectors below exercise gap/fold behavior. Any change to these disambiguation rules requires a new algorithm version.

## Deterministic vectors

Every row is an independent test with a fresh injected clock and explicit `lastObservedNowUtc`. All UTC values use ISO 8601 `Z`; local values include the IANA zone and offset. State text in the expected column is an engine result, not learner copy.

### Release and due boundaries

| ID | Inputs | Expected result |
|---|---|---|
| R01 — release just before | `packTimezone=Asia/Kuala_Lumpur`; `releaseLocalDate=2026-01-03`; `nowUtc=2026-01-02T15:59:59Z` (2026-01-02 23:59:59 +08) | Edition 2026-01-03 is not released; the prior released edition remains current, or the pack is not started if there is no prior edition. |
| R02 — release at boundary | Same pack/date; `nowUtc=2026-01-02T16:00:00Z` (2026-01-03 00:00:00 +08) | Edition is released inclusively and is selected from pack-local date 2026-01-03. |
| R03 — release just after | Same pack/date; `nowUtc=2026-01-02T16:00:01Z` | Same release/current-edition result as R02. |
| R04 — review just before | `profileTimezone=Asia/Kuala_Lumpur`; `dueAt=2026-01-03T21:00:00Z` (2026-01-04 05:00 +08); `nowUtc=2026-01-03T20:59:59Z` | Review schedule is not due. |
| R05 — review at boundary | Same schedule; `nowUtc=2026-01-03T21:00:00Z` | Schedule is due inclusively. |
| R06 — review just after | Same schedule; `nowUtc=2026-01-03T21:00:01Z` | Schedule remains due. |
| R07 — first schedule | Primary-target step committed at `2026-01-03T02:17:00Z` (2026-01-03 10:17 +08) | First `dueAt=2026-01-03T21:00:00Z` (2026-01-04 05:00 +08), stage 1, interval 1 calendar date. |

### Advancement, reset, and defer

| ID | Inputs | Expected result |
|---|---|---|
| R08 — correct stage 1 | Correct, no hint at `2026-01-03T21:10:00Z` (2026-01-04 05:10 +08), stage 1 | `dueAt=2026-01-06T21:00:00Z` (2026-01-07 05:00 +08), stage 2, +3 local dates from event date. |
| R09 — correct stage 2 | Correct, no hint at `2026-01-06T21:10:00Z` (2026-01-07 05:10 +08), stage 2 | `dueAt=2026-01-13T21:00:00Z` (2026-01-14 05:00 +08), stage 3, +7 local dates. |
| R10 — capped correct | Correct, no hint at `2026-01-13T21:10:00Z` (2026-01-14 05:10 +08), stage 3 | `dueAt=2026-01-20T21:00:00Z` (2026-01-21 05:00 +08); stage stays capped at 3, interval 7. |
| R11 — wrong or hinted reset | Wrong **or** hinted correct at `2026-01-06T21:10:00Z`, prior stage 3 | `dueAt=2026-01-07T21:00:00Z` (2026-01-08 05:00 +08); reset to stage 1, interval 1. The event remains in history. |
| R12 — late answer | A prompt was due on 2026-01-04, but a correct unhinted answer arrives at `2026-01-05T01:00:00Z` (2026-01-05 09:00 +08), stage 1 | Anchor to the answer's local date 2026-01-05; `dueAt=2026-01-07T21:00:00Z` (2026-01-08 05:00 +08), never an instant already in the past. |
| R13 — defer before 20:00 | Defer at `2026-01-04T11:59:59Z` (19:59:59 +08) | `deferUntil=2026-01-04T12:00:00Z` (2026-01-04 20:00 +08), same local date. Stage is unchanged. |
| R14 — defer at 20:00 | Defer at `2026-01-04T12:00:00Z` (20:00:00 +08) | `deferUntil=2026-01-04T21:00:00Z` (2026-01-05 05:00 +08), next local date. |
| R15 — defer after 20:00 | Defer at `2026-01-04T12:00:01Z` | Same `deferUntil` as R14. |

### Device clock, timezone change, and DST

| ID | Inputs | Expected result |
|---|---|---|
| R16 — backwards device clock | `lastObservedNowUtc=2026-01-03T21:00:00Z`; `dueAt=2026-01-03T21:00:00Z`; device now moves back to `2026-01-03T12:00:00Z` | `effectiveNowUtc` stays `2026-01-03T21:00:00Z`; the item remains due. No event or due date is rewritten. |
| R17 — forwards device clock | `lastObservedNowUtc=2026-01-03T10:00:00Z`; `dueAt=2026-01-04T21:00:00Z`; device now jumps to `2026-01-10T10:00:00Z` | `effectiveNowUtc=2026-01-10T10:00:00Z`; item is due early relative to its intended interval, shown with device-date context. Do not fabricate review events or move `dueAt`. |
| R18 — timezone change | Existing `dueAt=2026-01-04T21:00:00Z` (2026-01-05 05:00 +08). At the same instant the learner changes profile zone to `America/New_York` (2026-01-04 16:00 -05). | Existing `dueAt` stays `2026-01-04T21:00:00Z`; due status is unchanged; the displayed local label becomes 2026-01-04 16:00 -05. A future answer uses the new profile zone for its next local-date calculation. |
| R19 — New York spring jump | Under IANA `America/New_York`, `2025-03-09T06:59:59Z` is 01:59:59 -05; `2025-03-09T07:00:00Z` is 03:00:00 -04. A 05:00 review slot that date is `2025-03-09T09:00:00Z`. | Local 02:00–02:59 does not exist. The fixed 05:00 slot remains 05:00 -04. Just before 09:00Z it is not due; at and after 09:00Z it is due. A +1 local-date step from 2025-03-08 05:00 -05 resolves to 2025-03-09 05:00 -04 (23 elapsed hours). |
| R20 — New York autumn fold | `2025-11-02T05:30:00Z` maps to the first 01:30 (-04); `2025-11-02T06:30:00Z` maps to the repeated 01:30 (-05). A scheduled 05:00 -05 slot on 2025-11-02 is `2025-11-02T10:00:00Z`. | Keep the two event instants distinct even though the wall-clock label repeats. Both resolve to local date 2025-11-02. Due comparison is false at 09:59:59Z and true at 10:00:00Z. |
| R21 — generic gap resolution | Wall-time intent `2025-03-09 02:30 America/New_York` | No such local time exists; `gap-forward` resolves to first valid local time 03:00 -04 = `2025-03-09T07:00:00Z`. Record intended 02:30 and chosen resolution. This vector protects future configurable slots; current review-v1 uses 05:00/20:00. |
| R22 — generic fold resolution | Wall-time intent `2025-11-02 01:30 America/New_York` | Two instants exist: 05:30Z (-04) and 06:30Z (-05). `fold-earlier` selects 05:30Z. Record the intended local time and the selected earlier occurrence. |
| R23 — rule update | Existing event and due instant were created with a recorded tzdb version; a later app build includes a newer tzdb | Preserve the existing absolute `dueAt`/`deferUntil` and event. Use the new rules version only for future calculations; record it on each new event. No silent rescheduling. |

### Stable ordering, Day 30, and changed content

R27–R29 are historical design vectors retained for traceability. They do not establish current runtime support for migration.

| ID | Inputs | Expected result |
|---|---|---|
| R24 — equal deadlines | Three active targets have the same `dueAt=2026-01-04T21:00:00Z`: `(editionOrdinal=4, target-020)`, `(editionOrdinal=2, target-018)`, `(editionOrdinal=2, target-003)` | Sort by `(dueAt UTC, editionOrdinal, targetId ASCII/code-point order)`: `target-003`, `target-018`, `target-020`. The ID comparison is locale-independent. At most one active schedule exists per profile/target, so no duplicate target tie exists. |
| R25 — Day 30 with backlog | Pack timezone `Asia/Kuala_Lumpur`; Day 30 release date `2026-01-30`; at `2026-01-29T16:00:00Z`, Day 30 releases; Edition 17 is the oldest incomplete edition | `Today=Edition 30`; `catchUp=Edition 17`; `packComplete=false`. Day 30 is playable even with backlog. |
| R26 — pack complete | Same pack after all 30 editions have five completed steps and Spark opened | `packComplete=true`; Archive, Pocket, progress history and due reviews remain available. Do not create Day 31 or reset the pack. |
| R27 — revised, no migration | A pending schedule points to prompt version `prompt-17@v1`, `dueAt=2026-01-18T21:00:00Z`; a pack update contains revised `prompt-17@v2` but no explicit migration record | Existing attempt and schedule stay pinned to v1/snapshot. Never substitute v2 silently. A later reviewed migration must produce an immutable migration event before the replacement is used. |
| R28 — revised, explicit migration | Same schedule; accepted migration maps v1 to v2 without changing target identity or answer meaning | Append a migration event with `migratedFrom=v1`; preserve prior attempts, `scheduledAt`, stage, and existing absolute `dueAt`. Present v2 at the next prompt use; future events pin v2. |
| R29 — withdrawn prompt | A due prompt version is withdrawn/revoked before display; no approved successor mapping exists | The updated released pack omits withdrawn text; the schedule emits an immutable withdrawal event, redacts learner-visible snapshots where required, and does not record a successful answer or mark the target complete. Keep stable IDs/provenance needed for audit; keep withdrawal reasons internal. Do not substitute another prompt without explicit migration. |

## Queue ordering and withdrawal limits

The portable queue key is `(dueAt UTC, editionOrdinal, targetId ASCII/code-point order)`. It must not depend on locale collation, object insertion order, browser timezone, or storage iteration order. `editionOrdinal` is from the immutable pack; stable IDs break remaining ties. Queue ordering itself does not change progress.

The static MVP cannot guarantee immediate removal from a device that remains offline with an older cached pack. An updated pack can omit revoked text and require revalidation/redaction when applied, but an offline client cannot receive that update. Rights for any distributed cached content must therefore explicitly permit the planned offline retention or keep public release blocked until an independently reviewed revocation approach exists. This is a release risk, not a property solved by the scheduler.

## Timezone source note and reproducibility boundary

The sample DST vectors use historical New York transitions from IANA tzdb **2026f**, the latest published release on 2026-12-14. Its North America source records US transitions at 02:00 local and, from 2007 onward, the second Sunday in March and first Sunday in November. Its Asia source links `Asia/Kuala_Lumpur` to `Asia/Singapore`, whose current rule is UTC+08. See the [IANA release history](https://www.iana.org/time-zones/releases), the [tzdb 2026f North America data](https://data.iana.org/time-zones/tzdb-2026f/northamerica), the [tzdb 2026f Asia data](https://data.iana.org/time-zones/tzdb-2026f/asia), and the [tzdb compatibility links](https://data.iana.org/time-zones/tzdb-2026f/backward).

TZDB is updated as governments change civil-time rules; the exact browser/OS timezone rules can lag or differ by release. These are test-oracle snapshots, not a promise that future political rules will remain the same. The future runtime must make its timezone-rules source/version explicit and test against these vectors; `review-v1` does not silently read the host's local timezone. The vectors and schedule intervals remain product hypotheses until real learners test clarity and burden.

## Scope and open gates

- This record defines product/engine time behavior, not a UI, persistent schema version, or implemented scheduler.
- The event fields align with the portable architecture; `ARC-04` owns the progress/event adapter, while `ARC-02` documented earlier prompt-version proposals. Current runtime rejects unavailable content versions and does not migrate schedules.
- The 05:00/20:00 schedule and ordering rule are provisional until learner feedback; no effectiveness claim is made.
- A browser-local implementation that cannot identify or pin its timezone-rules version is a portability risk that must be closed before the runtime time vectors are accepted. Do not claim cross-platform deterministic scheduling without evidence.
- Rights/editorial status remains internal. Neither a scheduled item nor a passing temporal vector is content approval or public-release authorization.
