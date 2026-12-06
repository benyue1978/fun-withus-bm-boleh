# Learner journey map and recovery contract

> **Status:** Design contract for the internal MVP. It is not implemented-runtime evidence, learner research, accessibility-conformance evidence, qualified-editor approval, or a claim that the proposed schedule improves learning. The adult, English-reading cohort and product job remain assumptions under [DISC-04](../research/product-decisions.md).

## Purpose and boundary

This map describes the visible learner journey from first open through practice, saving, delayed review, catch-up, archive, offline use, and recovery. It uses the accepted [MVP charter](../planning/00-mvp-charter.md), [product decisions](../research/product-decisions.md), [Subtitle Stage experience contract](./SUBTITLE_STAGE_EXPERIENCE.md), [design authority](../../DESIGN.md), and [local-first architecture](../../ARCHITECTURE.md). The [candidate entity graph](../architecture/content-entity-graph.md) helps name static relationships; it remains a candidate model, not a frozen production schema.

The design distinguishes three things that must not collapse into one status:

1. **Published content availability:** whether an edition is released and playable for the learner.
2. **Learner progress:** which steps, editions, saves, and reviews this local profile has completed or still has due.
3. **Content production evidence:** author/reviewer/coordinator roles, findings, rights checks, internal eligibility, and release-run metadata. These records belong to repository/build evidence. The static client has no content backend; production workflow states must not appear in learner copy, navigation, learner packs, browser storage, DOM, or accessibility tree. A learner sees only released content and their own progress.

This is a product/interaction contract, not UI implementation. It claims no user preference, comprehension, Malay fluency, storage behavior, schedule efficacy, or runtime accessibility result.

## Static content and progress relationships

The table describes which records relate to each other. Availability and due status are computed over time in the next section; they are not extra editorial states.

| Relationship | Static meaning | Learner-visible projection |
|---|---|---|
| Pack → Edition | A versioned 30-edition pack contains dated editions; each edition has five ordered puzzle steps and one Spark. | Released editions may appear in Today or Archive. No future/unreleased edition, draft, reviewer, or release metadata is shown. |
| Edition → Puzzle instance → Step | An edition selects one puzzle instance and its ordered steps. Each step binds its prompt, choices, target, feedback, and content version. | Show only the step and feedback belonging to the released version currently being played. |
| Step → Target / language records | A primary target may link to contextual examples, variants, and usage notes. | Show sourced, context-appropriate explanations from the released pack; do not infer unreviewed forms or relationships. |
| Edition → Spark → HighlightRef → Target | The Spark contains a stable highlight reference to a target already introduced or practised in the edition. | Open the linked text and highlight; no duplicated or orphaned target identity. |
| Target → Review prompt → local schedule | A review prompt references one target and a specific content version. A profile has at most one active schedule per target; review events form its history. | Show the due prompt, edition/date, local time, queue position, and remaining count. Do not expose schema or workflow labels. |
| Profile → Attempt / edition progress | Attempts refer to stable step and content-version IDs; edition completion derives from its five completed steps plus an opened Spark. | Show the learner's saved answer/progress and accurate completion count. A retry does not erase prior attempt history. |
| Profile → Saved target | A saved phrase points to the same target ID and a context reference; it does not copy editorial workflow state into the learner record. | Show the learner's saved phrase/context and whether the local save is confirmed or needs retry. |
| Cached released pack → client | The client consumes an allowlisted, versioned released pack. Review/rights/authoring evidence remains in the repository/build boundary. | Offline playback may use a complete validated cached pack. A partially downloaded or unvalidated replacement does not become active. |

The learner state graph is intentionally separate from the production pipeline:

```mermaid
flowchart LR
  Pack[Released pack] --> Edition[Released edition]
  Edition --> Puzzle[Puzzle instance]
  Puzzle --> Step[Ordered step]
  Step --> Attempt[Local attempt / feedback]
  Step --> Target[Stable learning target]
  Edition --> Spark[Spark]
  Spark --> Highlight[Highlight reference]
  Highlight --> Target
  Target --> Prompt[Review prompt version]
  Prompt --> Schedule[Local due schedule]
  Schedule --> Event[Review event history]
  Target --> Saved[Local saved target]
  Attempt --> Progress[Local edition progress]
  Schedule --> Progress
```

## Learner-visible states

| State group | Learner-visible state | Entry condition | Exit or recovery |
|---|---|---|---|
| Profile | First open; local profile setup | No local profile exists. | Establish a guest profile and review timezone locally; if persistence cannot be initialized, explain the limitation and offer retry before claiming saved progress. |
| Pack | Not yet started | Current pack date is before its first configured release date. | Show the planned start information and a non-playable introduction; no future puzzle or answer CTA. At the release boundary, resolve Today again. |
| Edition | Today available | An edition is released for the current pack-local date. | Start it, continue its incomplete work, or move to Review/Pocket. Due items never block a new edition. |
| Edition | Released and incomplete | A previously released edition has incomplete steps or Spark. | Continue at the next actionable step or open any other released edition. |
| Edition | Edition complete | All five puzzle steps are complete and its Spark has been opened. | Continue to another released edition, Review, Archive, or Pocket. |
| Pack | Catch-up available | At least one released edition is incomplete, including after Day 30 is released/completed. | Open the oldest incomplete edition or today's released edition; missed dates do not create a lockout. |
| Pack | Pack complete | All 30 editions meet the edition-completion rule. | Keep Archive, Pocket, history, and due Review available; do not invent Day 31 or restart progress. |
| Puzzle | Ready / selected / submitted | A released step is open; selection is optional until submission. | Select/reselect, optionally request a hint, submit, retry after an incorrect result, or exit while preserving only acknowledged progress. |
| Save | Saving / saved / not saved—retry | The learner requests a save and the local repository has not yet acknowledged it. | Confirm “Saved” only after acknowledgement; otherwise explain whether reload recovery is available and offer retry. |
| Review | Due queue / empty | One or more prompts are due, or none are due. | Work oldest-first, defer, leave, or see a distinct empty explanation. No due work is not an error and does not block Today. |
| Network/cache | Online / offline with cached pack / offline content unavailable | Connectivity and cache state are detected. | Cached released content remains playable. If no valid cache exists, explain that this edition is unavailable offline and offer retry when connected; do not present an empty edition as content. |

The product does not render `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, `released` as workflow labels to learners. “Today available,” “edition complete,” and “saved” are learner-facing concepts with different sources of truth: a pack release date, local progress, or an acknowledged local write.

## Static journey and transition contract

Each row is a planned transition with a visible state and an explicit persistence/recovery result. “Persisted” describes the intended local-first contract, not tested runtime behavior.

| ID | Trigger and entry state | Visible state and learner action | Intended persisted outcome | Exit or recovery |
|---|---|---|---|---|
| J-01 First open | PWA opens with no local profile. | Explain the local-first experience; initialize a guest profile with the default review timezone. | Profile and timezone are stored locally only after repository acknowledgement. | Continue to Today. If initialization fails, remain in a recoverable setup/error state; do not claim the profile exists. |
| J-02 Before first release | Today resolves before the pack's first configured date. | Show the not-yet-started state; allow a short product introduction, with no playable future edition or answer. | No edition/attempt progress is created. | Re-resolve at a later open or date boundary. |
| J-03 Today resolution | App opens or returns to foreground. | Resolve the current edition from the pack-local date; show its actual availability and any due count. | No historical edition dates or learner history are rewritten. | Start the current released edition, open catch-up, or go to Review/Pocket. |
| J-04 Start / resume edition | Learner chooses Today or a released edition. | Show the selected edition and its next actionable step; preserve the distinction between current and older editions. | Persist an edition-start event/progress only when the local write is acknowledged. | Enter the puzzle; on a read/cache error offer retry or return to the last usable view. |
| J-05 Select/reselect answer | Puzzle is ready and no result is submitted. | Show one scene/task and mutually exclusive choices; selection is visible without revealing correctness. | No completed attempt until submission is committed. | Submit, change the selection, optionally request a hint, or exit. |
| J-06 Request optional hint | Puzzle is open and learner requests a hint. | Reveal the next hint level without disabling the answer or forcing a failure state. | Record the hint and its content version after local acknowledgement; for a due review, a hinted correct response follows the review reset rule. | Return to the same step/review prompt with the selected context intact. If the write is pending, show truthful save status. |
| J-07 Submit correct answer | Learner submits a correct choice. | Show answer-specific feedback and why the expression fits the scene; offer the next step/Spark action. | Append the attempt/result, version, and step progress after local commit. Schedule the target's first review only when its primary-target step is completed. | Continue to next step, open Spark, or leave and resume later. |
| J-08 Submit incorrect answer | Learner submits an incorrect choice. | Preserve the scene and response context; show specific feedback and a clear retry action. Error is not conveyed by color alone. | Append the incorrect attempt after local commit; do not mark the step complete or erase earlier history. A due review resets its stage under `review-v1`. | Reselect/retry, request a hint, or exit. A failed write uses J-22/J-23 recovery. |
| J-09 Open Spark | Learner reaches a Spark or reopens it from the edition. | Open the released passage, reveal the linked target/highlight, and provide a save action. | Record Spark-open progress after local acknowledgement; this contributes to edition completion. | Save, undo a confirmed save, continue, or return to the edition. |
| J-10 Save target | Learner selects Save/Undo for a target. | Show pending feedback, then “Saved” only after acknowledgement; allow undo with a separate acknowledged outcome. | Store a saved-target reference to the stable target/context, not duplicate content or production status. | Continue or retry. On failure use J-22/J-23; never announce success before commit. |
| J-11 Complete step / edition | A step is committed; later the Spark and all five steps are complete. | Show accurate step count and then edition completion only when the five-step-plus-Spark rule is met. | Persist progress and immutable attempt/review references. Pack completion is derived across all 30 editions. | Today, another released edition, Review, Archive, or Pocket. A Day 30 completion does not erase older incomplete work. |
| J-12 Open due Review | At least one local schedule is due when Review opens. | Show oldest-first prompt, edition/date, local due time, queue position and total remaining. | No queue mutation merely from opening. | Answer, hint, defer, or exit to Today/Pocket. Review never blocks starting an edition. |
| J-13 Correct unhinted review | Learner answers a due prompt correctly without a hint. | Show why the answer fits and update the queue position/remaining count. | Append review event and advance stage: first success to +3 local dates, then +7; later unhinted success stays capped at +7. Store resulting absolute `dueAt`. | Continue oldest-first; when none remain, enter J-16. If commit is pending, retain/recover under J-22/J-23. |
| J-14 Incorrect or hinted review | Learner answers incorrectly or uses a hint on a due prompt. | Show response-specific feedback; retain access to the explanation and retry/continue action. | Append event and reset that target's stage to +1 local date with an absolute due instant. | Continue queue or return later; due count changes only after the local write is acknowledged. |
| J-15 Defer due prompt | Learner defers an item before answering. | State the next local due time and that the item remains in their history. | Append a defer event and absolute `deferUntil`: before 20:00 local, same date at 20:00; at/after 20:00, next local date at 05:00. | Return to queue/Today; timezone changes do not rewrite the stored instant. |
| J-16 Empty review queue | Review resolves no currently due prompt. | Explain that nothing is due; offer Today/Pocket rather than a blank screen. Distinguish this from first use if prior progress exists. | No review event or fabricated queue item is written. | Today, Pocket, Archive, or leave. Recheck when the app opens/returns later. |
| J-17 Missed days / catch-up | Learner returns after one or more missed release dates. | Show the current released edition, oldest incomplete released edition, and due count. Do not demand replay of each missed day. | Preserve prior completion, attempts, saves, and due events; no missed-day penalties/streak state. | Continue current, choose catch-up, Review, or Archive. |
| J-18 Open Archive | Learner chooses Route/Archive. | List only released editions with clear date and learner progress; current edition stays easy to find. | No progress change from browsing. | Enter any released edition, return to Today, or inspect Pocket/Review. Unreleased content is absent. |
| J-19 Offline with valid cache | Network is unavailable but a complete released pack is cached. | Show offline context without blocking cached content or local progress. | Persist attempts/saves/reviews through the local repository; no server queue or cloud sync is implied. | Continue offline; sync is not a product state. On reconnect, retain the same local history. |
| J-20 Offline without valid cache | Network is unavailable and no complete valid pack is cached. | Explain that playable content is not available offline; provide retry/reconnect and any safe cached navigation. | Do not initialize a partial/unvalidated pack as current. Existing local progress remains intact. | Retry after connection or return to the last usable state. |
| J-21 Interrupted pack update | A new pack is downloaded but validation/update is interrupted. | Keep the last complete usable version; make the interruption/retry status clear without exposing internal release eligibility. | Activate replacement content only after manifest/content/assets validate; preserve attempts and pending reviews on their pinned versions. | Retry update when available; do not strand the learner between pack versions. |
| J-22 Save journal acknowledged, commit interrupted | Local `pendingActions` write is acknowledged; progress transaction is interrupted or the page reloads. | On resume, show the action as pending/recovering, not yet confirmed saved. | Restore the pending action from the journal; retry the idempotent progress write, then remove journal entry atomically after commit. | Confirm only after commit; offer retry on recoverable transaction failure. |
| J-23 Journal write unavailable | Storage is disabled, unavailable, or quota-limited before the journal acknowledges the action. | Keep the action in memory for the current session, label “Not saved yet,” and offer retry. Explicitly warn that reload/close cannot recover this action. | No reload-recoverable record is claimed; never mark progress or Save successful. | Retry while session is active; preserve the visible action. If the learner leaves/reloads, state that memory-only work may be lost. |
| J-24 Change review timezone | Learner changes the saved profile review timezone. | Explain that future calendar calculations use the new timezone; show due time with an explicit timezone label. | Store the new profile setting; preserve immutable event instants and existing absolute `dueAt`/`deferUntil` values. | Continue Today/Review; ARC-05 must verify exact display, boundary and future-schedule behavior. |
| J-25 Device clock moves | Device reports a backwards or forwards clock change. | Backward movement must not make an already-due item disappear. If a forward jump makes an item appear due early, show the device-date context without changing history. | Use `effectiveNow = max(deviceNow, lastObservedNow)` and preserve recorded UTC events. | Continue or inspect due queue; exact clock vectors belong to ARC-05. |
| J-26 Day 30 with backlog / pack complete | Day 30 is released/completed while an older edition is incomplete, or all edition rules are met. | With backlog, keep oldest-incomplete catch-up and Day 30 reachable. Show pack-complete only after all 30 editions each have five steps and Spark open. | Preserve each edition's state; no fabricated Day 31 or automatic reset. | Continue catch-up or use Archive/Pocket/Review. |

## Time-dependent path and ARC-05 handoff

The learner journey uses two clocks. Edition availability is resolved from the pack's provisional `Asia/Kuala_Lumpur` date. Review due dates use the saved profile timezone (initially `Asia/Kuala_Lumpur`) and local calendar dates. One never silently rewrites the other's history.

```mermaid
flowchart LR
  Before[Before configured first release] -->|pack-local release date at 00:00 inclusive| Today[Current released edition]
  Today -->|day boundary; resolve pack date| Next[Next released edition becomes Today]
  Next --> Missed[Missed dates do not block current content]
  Missed --> Catchup[Oldest incomplete released edition remains catch-up]
  Today --> ReviewDue[Review due at profile-local 05:00]
  ReviewDue -->|correct, unhinted| Plus3[Next review +3 local dates]
  Plus3 -->|correct, unhinted| Plus7[Next review +7 local dates, cap]
  ReviewDue -->|wrong or hinted| Plus1[Reset to +1 local date]
  ReviewDue -->|defer before 20:00| SameDay[Return at 20:00 local]
  ReviewDue -->|defer at/after 20:00| NextMorning[Return at 05:00 next local date]
  Catchup --> PackComplete[Pack complete only after all 30 editions satisfy rule]
```

| Boundary to test in ARC-05 | Journey state that changes | Expected contract now | Pending engine evidence |
|---|---|---|---|
| Just before / at / after pack-local 00:00 | Not-yet-started ↔ Today available | `releaseLocalDate` opens inclusively at 00:00 in the pack timezone; selection does not use the learner's review timezone. | Exact instant vectors and UI projection. |
| Review local date and 05:00 slot | Review empty ↔ prompt due | First review is next local date at 05:00; +3/+7 progression uses calendar dates, not elapsed 24-hour intervals. | DST/timezone rule version, equality and due-order vectors. |
| Defer before vs at/after 20:00 | Due prompt ↔ deferred prompt | Before 20:00 returns same local date at 20:00; at/after returns next local date at 05:00. Absolute `deferUntil` persists. | Boundary equality, restart, tie ordering. |
| Profile timezone change | Displayed due label/future calculations | Existing absolute `dueAt`/`deferUntil` and history are not rewritten; exact local display/future-schedule policy is not frozen here. | Change-before/after-due vectors and export/import. |
| DST/timezone database change | Due time and queue order | Store event timezone/local date and resolved instants; do not rely on host-local guessing. | DST gaps/folds and timezone-rules version vectors. |
| Device clock backwards/forwards | Due/Today availability display | Persist UTC high-water mark; backward time cannot hide due work; forward time may show early due state with date context. | `effectiveNow`, reload, boundary and recovery vectors. |
| Equal due instants / revised or withdrawn prompt | Oldest-first position and prompt text | Queue order must be stable; a pending prompt remains pinned or receives an explicit migration/withdrawal result, never a silent content swap. | Stable tie key, immutable version and redaction/migration vectors. |
| Day 30 released/completed with older work | Today, catch-up, pack-complete | Current content remains available; oldest incomplete is a catch-up path; no pack-complete until all edition rules are met. | All completion combinations and archive projections. |

ARC-05 owns deterministic inputs and expected `state`, `dueAt`, `deferUntil`, queue order, edition availability, and version-migration results. Until those vectors are accepted, these are charter-aligned journey rules, not a frozen scheduler implementation. The current design prototype's date examples are fixtures, not a launch date or runtime proof.

## Process, portability, and accessibility handoff

- The client journey consumes only a released content projection. Agent authoring/review/eligibility runs upstream in repository/CI artifacts; no learner route depends on an internal workflow label or agent identity.
- Attempts, saved targets, completion, and review events belong to a local `ProgressRepository`; do not place browser/IndexedDB types in the journey contract. The adapter may be replaced while stable content IDs, content versions, UTC event instants, timezone identifiers, and export/import semantics remain portable.
- Local journal pending vs confirmed is an implementation state. Learner copy must accurately distinguish confirmed, pending, retryable, and memory-only/not reload-recoverable outcomes without exposing database names or content-operations internals.
- A reflowed screen preserves prompt → answer/feedback → Spark → save/review order. Keyboard focus, selected-choice semantics, announced feedback/save status, reduced motion, visible text for states, and non-color cues are requirements for later implementation review, not proof of conformance from this document.
- Content correction/rights withdrawal must not silently rewrite an attempt or due prompt. ARC-02/ARC-05 define exact migration/withdrawal behavior; learner routes need an explicit safe unavailable/recovery state until those decisions exist.

## Provisional assumptions and non-goals

- The adult beginner-to-intermediate English-reading cohort, English instruction, daily cadence, and visual direction remain assumptions; no participant has validated them.
- The first release date is unresolved. The pack timezone and time rules are provisional product baselines, not a public schedule commitment.
- This map does not prove usability, learning efficacy, technical persistence, content accuracy, rights clearance, screen-reader behavior, production readiness, or release eligibility.
- No backend, account, cloud sync, automatic upload, social/streak mechanic, or learner-visible editorial/release workflow is introduced.

## Source revisions

| Input | Exact accepted revision | Git blob | SHA-256 |
|---|---|---|---|
| Accepted [DISC-04 product decisions](../research/product-decisions.md) | `eabb6339c044ac14cd247e2f3c491670f23632d3` | `f9ea33b11ab3d3dc1eacb31dec4a3cdba213343e` | `c042ab1260f495022857ae0851d987cfdb32686963b8cb019602e43ddd654aea` |
| Accepted [DISC-04 review packet](../../artifacts/DISC-04/README.md) | `eabb6339c044ac14cd247e2f3c491670f23632d3` | `2d01c4a036abbf060b6670461af1680306aca1ea` | `2c695485d5411ea10323ec25e3071adf99f49f80e1e67549712e0b74f10efda0` |
| [MVP charter](../planning/00-mvp-charter.md) | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `3f457c4cb26c41d547c87ce89754add07a411dae` | `32dc83ccd21e28a4c088161cf8ac859df10d58c74a3f09fd9f8d8a1b2a00bfe4` |
| [Subtitle Stage experience contract](./SUBTITLE_STAGE_EXPERIENCE.md) | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `666c09a1a640ebb11828b081a4ce86d60f94b762` | `fd3f34339c3a52ec2f9eb74a12143ffdbfa2b5b29b129a5f04298ac1dd24eff6` |
| [Design authority](../../DESIGN.md) | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `e5d0cef14db7090ec4e2ccd65258a6ec304b71e2` | `d8da7c7bb0ddf921b69c43944b0dfd8c85352a79c07c81122bcc227530258cad` |
| [Runtime/local recovery architecture](../../ARCHITECTURE.md) | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `91f3566db88eca443733e6506c09a8c04d6da862` | `c8e46093a458b8cc7e9d190fc439c5d77ed1bca6d0926592c322e09682552d90` |
| Related [candidate content entity graph](../architecture/content-entity-graph.md) | `483034b4e3174976c392e3b38a5659bb0b102e8a` | `933d2ad823ac1b5035d15c88272988072fb791ea` | `71f6abbda5e41647fb57b1124fdab4a2a4763841e3f9d649b6b700541958a319` |

