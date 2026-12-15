> Historical Figma exploration and fixture references. Current design acceptance uses [repository sources and browser evidence](DESIGN_HANDOFF.md).

# BM Boleh MVP Game UI Concepts

> **Status:** Three competing visual directions exist as editable hypotheses in Figma; no direction is final. Earlier A/B/C desktop due-queue captures show `Review · 5` and the same Day 09 fixture, but omit the year and Day 08 issue date. The latest B-only desktop capture, [`review-queue-day09-b-final.png`](assets/figma-review/review-queue-day09-b-final.png), shows `DAY 09/30 · 9 FEB 2027 · 05:00 MYT` and `Day 08 · 8 Feb 2027 · transfer practice`; its button label uses `#0A2A25` on guava `#EF765B` (5.407:1), and independent visual review passes this one instance. A/C dates and other B button states have not been updated or independently rechecked. The older A queue capture is retained as historical evidence. Three A navigation text layers use candidate chili `#B54431`; the full affected-pair contrast audit and independent remeasurement remain open. A's primary-button text still fails the written AA target; B's latest queue-label pixels meet the calculated threshold for that one instance, while its other states remain unverified. Mobile due-queue screens still lack a concrete date/time. The B narrow/tablet puzzle frames show step 03 while the canonical comparison fixture names step 01, without an explicit mapping. Tablet composition, full journey capture coverage, and independent visual sign-off remain open across static structure, time, learner journey, production handoff, and portability/access.

> This file preserves the previous A/B/C visual exploration, fixture contract, and historical evidence. Its three visual directions are no longer the active proposal; see [Jalan Kata](./UX_REDESIGN_AND_LEARNER_JOURNEY.md) and the repository-root [DESIGN.md](../../DESIGN.md). The new direction is also only a proposal until real learner testing; the data fixture and historical review evidence below remain available.

## Editable Figma file

[Open BM Boleh — MVP Game UI Concepts](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-MVP-Game-UI-Concepts). The canvas contains three original, editable directions for the same content and flow. UI copy, components, and color/type variables should remain editable and implementation-ready. Figma is a design source; product copy and content data remain in versioned repository files.

## Comparison fixture — identical in every direction

The concept test uses one fixed candidate, so visual comparison does not accidentally compare different learning tasks. All prompt, hint, and feedback text is provisional design copy; Malay wording awaits a qualified editor’s check of naturalness, register, spelling, and local context.

The canonical structured comparison input is the internal [DES-02 Day 08 fixture](../../artifacts/DES-02/day-08-fixture.v1.0.0.json). The table below is its readable design summary; keep IDs, option order, and copy aligned with that file. The artifact is provisional and is not a schema-valid learner pack or approved content.

| Field | Shared value |
|---|---|
| Stable fixture ID | `edition-08-puzzle-01` |
| Edition and arc | Day 08 of 30; Arc 2 of 4: Food & Markets; fixture issue date 2027-02-08 (a deterministic example, not a launch-date commitment) |
| Learning target | `lex-bm-bungkus-001` — meaning and use of `bungkus` when asking to pack something for takeaway |
| Puzzle step / prompt | `edition-08-puzzle-01-step-01` / `review-08-01` |
| Scenario | You are ordering a drink at a Malaysian kopitiam counter and want to take it away. |
| Prompt | “Which reply tells the server you want the drink packed to go?” |
| Candidate A (target) | `Bungkus, ya.` |
| Candidate B (distractor) | `Makan sini.` |
| Candidate C (distractor) | `Kurang manis.` |
| Candidate rationales | Design intent: A is the takeaway/packing candidate; B is a dine-in contrast; C is a sweetness contrast. Exact pragmatics and whether each is a natural response in this scenario remain unverified pending an editor. |
| Evidence state | [DBP/PRPM, Kamus Bahasa Melayu entry `bungkus`](https://prpm.dbp.gov.my/Cari1?d=178260&keyword=bungkus) supports the general wrapped/packaged meaning. It does not establish that `Bungkus, ya.` is a natural order response at this counter. No authoritative source for the exact cafe use of `Makan sini.` or `Kurang manis.` was retained in the bounded research. All three responses and their rationales remain provisional pending a qualified Malay editor. The PRPM page displays a copyright-reserved notice; no reuse permission has been established, so do not copy its definition or examples into learner content. |
| Hint 1 | “Think about whether you will consume it here or take it away.” |
| Hint 2 | “The target word is also used for wrapping or packing.” |
| Correct feedback | “`Bungkus` points to packing it to take away. Use it when the takeaway context is clear.” |
| B feedback | “This points toward having it here. Look for the option about packing it to go.” |
| C feedback | “This changes the drink’s sweetness. It does not say where you will have it.” |
| Spark title / highlight | “A small word for takeaway” / highlight `bungkus` |
| Spark opening excerpt | “A drink to go carries a small change: where it will be enjoyed. At a busy counter, one word can make the request easy to catch. Bungkus connects the order to packing it for the journey. Listen to the whole exchange; nearby words and gestures complete the meaning. Local habits vary, so read the context rather than memorizing a fixed script.” This English text is a layout placeholder only; the released Spark body must be 180–250 Malay words and receive editorial approval. |
| Transfer prompt | “At a snack stall, you want to take a kuih with you for the bus. What would you say?” New context; answer set and editorial review required before implementation. |
| Save action | “Save `bungkus`” creates a saved record linked to the same target ID, not a second copy of the language item. |

Do not ship this fixture until its wording, answer set, rationales, and transfer prompt have an editor review record. The design may use a clearly marked provisional state while concepts are compared.

## Static content graph and visible relationships

```mermaid
erDiagram
  PACK ||--|{ ARC : groups
  PACK ||--|{ EDITION : releases
  ARC o|--o{ EDITION : may_contain_daily
  EDITION ||--|| PUZZLE_INSTANCE : schedules
  EDITION ||--|| SPARK : unlocks
  PUZZLE_INSTANCE ||--|{ STEP : contains
  STEP ||--|{ OPTION : presents
  STEP }o--|| TARGET : assesses
  TARGET ||--|{ LINGUISTIC_RECORD : supported_by
  SPARK ||--|{ HIGHLIGHT_REF : contains
  HIGHLIGHT_REF }o--|| TARGET : points_to
  REVIEW_PROMPT ||--|| TARGET : transfers
  EDITION ||--o{ REVIEW_PROMPT : introduces
  CLAIM_SUBJECT_REF ||--o{ EVIDENCE_LINK : typed_subject
  SOURCE_RECORD ||--o{ EVIDENCE_LINK : substantiates
  RIGHTS_SUBJECT_REF ||--o{ RIGHTS_RECORD : typed_subject
  ATTEMPT }o--|| STEP : answers
  ATTEMPT }o--|| CONTENT_VERSION : snapshots
  SAVED_TARGET }o--|| TARGET : refers_to
  PROFILE ||--o{ ATTEMPT : records
  PROFILE ||--o{ SAVED_TARGET : owns
  PROFILE ||--o{ REVIEW_SCHEDULE : tracks
  REVIEW_PROMPT ||--o{ REVIEW_SCHEDULE : scheduled_as
  REVIEW_SCHEDULE ||--o{ REVIEW_EVENT : history
```

`CLAIM_SUBJECT_REF` and `RIGHTS_SUBJECT_REF` are diagram-only names for discriminated reference types, not separately stored tables. Each `EvidenceLink` resolves to exactly one claim subject selected by the `subjectType` enum (`target`, `linguisticRecord`, `spark`, `step`, or `reviewPrompt`); each `RightsRecord` resolves to exactly one `sourceRecord` or `contentAsset`. These alternatives are mutually exclusive, never cumulative. Schema validation checks that the ID exists in the entity type named by the discriminator.

Relationship contract: the canonical Day 08 IDs are `edition-08`, `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01`, `lex-bm-bungkus-001`, `spark-08`, and `review-08-01`; IDs are immutable across pack revisions. Every daily edition from 01–28 belongs to exactly one of four Arcs; synthesis editions 29–30 have `arcId: null`. Each edition has one five-step puzzle and one Spark. Editions 01–28 introduce five unique targets and five first-transfer prompts; synthesis Days 29–30 reuse those targets and create no duplicate prompt IDs. Across the pack there are 140 primary target IDs, 140 first-transfer prompts, and 280–420 linguistic records (2–3 examples, accepted variants, or usage notes per target; excluding target/source/rights/review entities). Each Spark body is stored as NFC-normalized Unicode encoded in UTF-8. Every highlight is a stable `HighlightRef` with a unique ID, Spark ID, target ID, zero-based Unicode scalar-value indices (`startOffset` inclusive, `endOffset` exclusive) into that exact NFC body, and a SHA-256 checksum of its UTF-8 bytes. Reject non-NFC bodies, invalid scalar boundaries, out-of-range offsets, or checksum mismatch; clients translate code-point indices to native text ranges without rewriting the body. A target may appear in multiple Spark highlights and capstone steps. An evidence link uses `subjectType` and `subjectId` to identify a target, linguistic record, Spark, step or review prompt; the link then names one factual claim and a cited source locator. Source records preserve creator/attribution and citation metadata; reused material resolves to an explicit rights decision. Editorial-review records remain separate. Attempts retain the exact step, selected variant, content version and permitted snapshot. A new version cannot silently change historical work. Withdrawal redacts restricted text while keeping the reference, checksum, and reason; no live references are deleted. See the [portable JSON contract](../planning/01-portable-architecture.md).

## Time model and schedule behavior

- Concepts show `Day 08 / 30`, `Arc 2 / 4`, and progress as distinct information; they do not imply the learner has to complete days consecutively.
- Release date resolution uses the fixed pack timezone, provisionally `Asia/Kuala_Lumpur`, with the issue available from 00:00 on its immutable `releaseLocalDate`. The profile's review timezone is separate. UTC event time, resolved local date, and timezone are stored separately.
- **Prelaunch Today variant:** before the first `releaseLocalDate` at 00:00 in the pack timezone, show the pack name, first release date/time/timezone, a short “not started yet” explanation, and a non-learning “How practice works” route. Do not show a future puzzle, due count, streak, or enabled archive item. At the exact 00:00 boundary the same route becomes the Day 01 Today state. This is a Today state, not another navigation screen.
- Completing a step schedules its target's review for the next local date at 05:00. A correct unhinted due answer advances to +3 local dates, then +7, remaining at +7; wrong or hinted answers reset to +1 local date. The versioned rule uses calendar dates, not 24-hour durations, and is exposed as “Due today”.
- Today includes the current edition, an oldest-incomplete catch-up link, and count of due reviews. It never forces catch-up before current content.
- Full Review displays every due item; the inline Today surface offers up to three oldest. Deferral returns at 20:00 local the same day, or 05:00 next day when deferred at/after 20:00. Existing absolute due/defer instants survive timezone changes. The local device clock is authoritative; a persisted high-water mark prevents backward changes from making an already-due item disappear. A forward clock change may make an item appear due early, and the UI shows the device-date context.
- Day 30's release date does not complete the pack. An edition is complete only after all five puzzle steps and its Spark are opened; pack-complete requires this for all 30 editions. Until then Today keeps Day 30 current and offers the oldest-incomplete route, including after Day 30 itself is finished. Review, saved phrases and Archive remain available, and no Day 31 is invented.
- When content is revised, a still-approved pending review remains pinned to its original prompt version until answered; the next schedule may use the latest eligible version. A critical correction or rights withdrawal either explicitly migrates the pending schedule to a reviewed eligible prompt for the same target, preserving `dueAt` and recording `migratedFrom`, or withdraws it with a reason. Withdrawn text is not shown or exported; the learner's history shows a redacted notice.
- Archive retains history if a learner misses weeks or changes timezone. No streak reset, content expiry, or forced notification is shown.

The deterministic input/output vectors for `review-v1`, including interval progression/reset, defer boundaries, timezone changes, device clock changes, content-version changes, and Day 30, are in [the portable architecture's time contract](../planning/01-portable-architecture.md#5-time-and-review-contract). That contract also fixes edition availability at 00:00 in the pack timezone, separately from the learner's review timezone. The vectors define expected behavior before implementation; future `REV-01` evidence must report implementation output beside them.

| Prelaunch boundary | Pack timezone clock | Profile review timezone | Today state | Expected next action |
|---|---|---|---|---|
| Just before release | 2027-01-31 23:59:59.999 `Asia/Kuala_Lumpur` | `America/Los_Angeles` | Not-yet-started; shows first issue date and pack timezone; no future puzzle or due count | “How practice works” or settings only |
| At release boundary | 2027-02-01 00:00:00.000 `Asia/Kuala_Lumpur` | `America/Los_Angeles` | Day 01 is available even if Los Angeles remains on Jan 31; profile timezone does not shift issue date | Start Day 01 |

The dates above are a deterministic boundary fixture only. The pack timezone resolves which edition is released; the profile timezone resolves review due times. Visually, all three Today concepts use this hierarchy before release: pack identity → “Your first practice opens” → localized issue date with `MYT`/pack-zone label → brief expectation-setting sentence → one neutral “How practice works” action. Keep the remainder of Today calm and useful; do not display a disabled locked puzzle card, countdown pressure, streak, review count, or an empty Archive that implies a loading failure. At 00:00 pack-local, replace this region with the released Day 01 card and primary play action without requiring a profile-timezone refresh.

### Day 08 → Day 09 review fixture

| Moment | Today label | Review state | Relationship shown |
|---|---|---|---|
| Day 08, before completing the edition | Day 08 / 30 | Empty queue if no earlier items are due | No transfer record for `edition-08-puzzle-01` exists yet. The empty-state artboard represents this moment. |
| Day 08, after all five steps are complete | Day 08 / 30 | Five target reviews scheduled for the next local review date | Create `review-08-01`…`review-08-05`, one per target. In the deterministic vector, step completion/schedule creation occurs in that order at 14:00–14:04 `Asia/Kuala_Lumpur`; each due instant resolves to Day 09 at 05:00. `review-08-01` links to `lex-bm-bungkus-001`. |
| Day 09 edition released; reviews due under the default profile | Edition label `Day 09 / 30`; pack-local issue date Tuesday, 2027-02-09 | At/after 05:00 on 2027-02-09 in `Asia/Kuala_Lumpur`, one-at-a-time queue shows position 1 of 5; inline Today shows up to three | `Day 09 / 30` identifies the edition sequence only. Label review dates/times in the saved profile `reviewTimezone`. Equal effective deadlines sort by deadline, initial schedule-created UTC instant, then locale-independent `reviewPromptId`; the first item is `review-08-01`. Its source is `Day 08 · 2027-02-08 · Transfer practice`; desktop detail uses the same source issue date. |

For the default-profile fixture, step 01 completes at 14:00 on 2027-02-08 in `Asia/Kuala_Lumpur`, recording `2027-02-08T06:00:00Z`; its first review is due at 05:00 on Tuesday 2027-02-09 (`2027-02-08T21:00:00Z`). Steps 02–05 complete at one-minute increments through 14:04; each review is due at that same 05:00 slot. The issue date of Day 08, the review-local due date, and the edition label `Day 09 / 30` are separate values. Sorting by effective deadline, initial schedule-created instant and ordinal prompt ID makes the first item `review-08-01` in a deterministic five-item queue.

If the profile changes to `America/Los_Angeles` before that same absolute `dueAt`, keep the Day 09 edition sequence (released at 08:00 Los Angeles time on Feb 08) but display the review deadline as Feb 08 at 1:00 PM in the saved profile timezone. The queue may therefore be due on the profile-local calendar date Feb 08 while the current edition is Day 09. `Day N` is reserved for pack edition sequence; never derive it from a review-local date. Day 30 finishing while an earlier edition is incomplete is another active-pack state: show the oldest-incomplete route instead of a completed-pack state.

The Figma canvas has Day 09 queue headers and a Day 08 source label in its three directions. During the final source check, six `2 items · oldest first` labels were corrected to `5 items · oldest first`; six `1 / 2 due` labels were corrected to `1 / 5 due`; and three progress labels were corrected to `Review-v1 · 1 of 5`. Browser reload/search verified these edits persisted. A source search then returned zero `Review · 2` matches and three `Review · 5` navigation text layers across the three desktop directions. The selected A navigation text uses `#B54431`. The earlier A/B/C desktop queue exports show the corrected queue count and position, the Day 09 sequence, `9 FEB` and 05:00 MYT, plus the Day 08 source; they omit the year and source issue date. After Figma MCP reached its Starter-plan limit, the native Figma UI was used to update one B desktop queue frame to `DAY 09/30 · 9 FEB 2027 · 05:00 MYT`, `Day 08 · 8 Feb 2027 · transfer practice`, and button-label text `#0A2A25`; that frame was exported as `review-queue-day09-b-final.png`. A pixel check of the first refreshed export found that its label still rendered as `#123F3A`; inspection of the actual `Button label` text layer found it unchanged, so the text layer in frame `8:301` was set to `#0A2A25` and the frame was exported again. The latest PNG now contains `#0A2A25` on the guava button in the label region and no `#123F3A` pixels there; independent visual review confirms its 5.407:1 ratio passes the small-text target for this instance only. Other B states still contain failing pairs, and A/C and mobile exact-date labels have not been refreshed. The Day 08 pre-completion empty state and Day 09 due state are different points in the same journey.

## Journey screens and states to compare

The comparison requirement is the same seven phone artboards (390×844) and the same content/data fixture in each visual direction. Presence in this specification is not proof that a Figma artboard is complete or captured:

1. **Today:** prelaunch, first-run, current-edition, returning, due, and pack-complete variants; due review count, oldest incomplete/catch-up, progress and archive access as applicable. The prelaunch state has no future puzzle action and flips at the pack-local 00:00 issue boundary.
2. **Puzzle:** scenario, prompt, three options, selected state, optional two-step hint, submit and exit. Include keyboard and disabled/submitting states.
3. **Feedback:** correctness conveyed by wording/icon as well as color; option-specific rationale, progress, continue to Spark.
4. **Spark and save:** short reading, stable linked target highlight, contextual gloss, save/undo, next review expectation and route to Today.
5. **Review queue:** due items sorted oldest first, one new-context transfer prompt at a time with position/remaining count, confidence/answer feedback, defer-today and empty state. The inline Today surface shows at most three oldest items; full Review exposes all due work.
6. **Offline/save recovery:** clear offline mode and pending save, retry path, preserved selected answer and phrase; never imply an unconfirmed save succeeded.
7. **Review empty:** no items due, saved count/library link, clear route back to Today; no guilt or fake urgency.

Show the core puzzle at 320×720 and 390×844, tablet at 768×1024, desktop Today/Puzzle/Review at 1440×900. These are required layout states, not permission to shrink the mobile screen into a desktop grid. The component galleries document answer-option default, focus, selected, disabled, correct and incorrect states, plus button focus, loading and disabled states. The Offline + Save Retry artboard documents the pending-write/error recovery state; it is not a component variant. The review screen uses the selected-answer component to make that state concrete. Reduced motion retains all state information without animation.

### Available visual review captures

These PNGs are review captures from the editable Figma source that are present in the worktree. They are visual references, not pixel-perfect reproduction packages: except where a row names a source frame, the inventory does not include per-image frame IDs, source revisions, font fallback/version, or color-profile/export metadata. Reopen the linked Figma source and follow the handoff contract for editable design details.

| Capture | Preview |
|---|---|
| Direction A interaction states | ![Editorial Field Notes interaction-state gallery](assets/figma-review/states-a.png) |
| Direction B interaction states | ![Kopitiam Play World interaction-state gallery](assets/figma-review/states-b.png) |
| Direction C interaction states | ![Quiet Signal interaction-state gallery](assets/figma-review/states-c.png) |
| Direction A desktop Day 09 due queue, 1440×900 (historical capture before navigation repair) | ![Editorial Field Notes historical desktop due queue showing the older Review 2 badge](assets/figma-review/review-queue-day09-a.png) |
| Direction A desktop Day 09 due queue, 1440×900 (current export) | ![Editorial Field Notes current desktop due queue showing Day 09 and 05:00 MYT](assets/figma-review/review-queue-day09-a-current.png) |
| Direction B desktop Day 09 due queue, 1440×900 (earlier capture; before full-date and button-label correction) | ![Kopitiam Play World earlier desktop due queue](assets/figma-review/review-queue-day09-b-current.png) |
| Direction B desktop Day 09 due queue, Figma frame `8:301`, 1440×900 (refreshed Figma export; pixel-checked) | ![Kopitiam Play World refreshed desktop due queue showing the exact due and source dates with the adjusted button label](assets/figma-review/review-queue-day09-b-final.png) |
| Direction C desktop Day 09 due queue, 1440×900 (current export) | ![Quiet Signal current desktop due queue showing Day 09 and 05:00 MYT](assets/figma-review/review-queue-day09-c.png) |
| 320×720 narrow puzzle, Direction B | ![Kopitiam Play World narrow puzzle](assets/figma-review/narrow-puzzle-b.png) |
| 768×1024 tablet puzzle, Direction B | ![Kopitiam Play World tablet puzzle](assets/figma-review/tablet-puzzle-b.png) |
| 390×844 review-empty, Direction A | ![Editorial Field Notes review empty state](assets/figma-review/review-empty-a.png) |
| 390×844 review-empty, Direction B | ![Kopitiam Play World review empty state](assets/figma-review/review-empty-b.png) |

Twelve PNGs are present: seven non-queue captures, four earlier desktop due-queue exports (including the historical A capture), and one refreshed B desktop queue export. The earlier A/B/C current exports show a five-item queue and `9 FEB · 05:00 MYT`, but omit the year and Day 08 issue date. The refreshed B export shows `DAY 09/30 · 9 FEB 2027 · 05:00 MYT` and source `Day 08 · 8 Feb 2027 · transfer practice`. The exact prompt ID is not printed in the images; the fixture contract maps the displayed first item to `review-08-01`. The updated B capture establishes the default Day 09 due timestamp and Day 08 source date for that one desktop frame; it does not prove A/C or mobile behavior, scheduler output, or the complete temporal journey. The all-direction 390×844 due-queue requirement remains open. The captures do **not** verify the seven-screen journey in each direction, all three `390×844` puzzle and feedback screens, Direction C's empty state, all desktop layouts, or editable Figma layer-to-contract mapping. Those remain acceptance requirements pending named, synced source frames and evidence; visual claims must not be inferred from the table above.

### Production handoff map

Use these stable screen keys in each direction (`A`, `B`, or `C`). They are repository-owned handoff keys; the source board must be renamed or cross-referenced to them before design sign-off. Product strings and IDs resolve from this document and the portable content contract, not copied only into Figma.

| Handoff key | State/component contract | Canonical fixture references | Required proof before sign-off |
|---|---|---|---|
| `<direction>/01-Today/390x844` | prelaunch, first-run, returning, due count, current edition, catch-up link, archive access | `edition-08`; no consecutive-day lock. Boundary fixture: 2027-01-31 23:59:59.999 → 2027-02-01 00:00:00.000 `Asia/Kuala_Lumpur`, profile `America/Los_Angeles` | Source frame/link; prelaunch and at-release captures; primary action visible at 320 and 390 CSS px; no future-puzzle content before release |
| `<direction>/02-Puzzle/390x844` | prompt, selectable options, selected/revised, hint 1/2, submit, disabled/submitting, exit | `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01`, `lex-bm-bungkus-001`; option order A/B/C from fixture | Source frame/link; same copy and option order in all directions; keyboard focus and state capture |
| `<direction>/03-Feedback/390x844` | correct/incorrect wording, rationale, status icon, continue | same step/target; outcome-specific feedback in fixture | Source frame/link; status understandable without color; announced text verified in implementation |
| `<direction>/04-Spark-Save/390x844` | linked highlight, contextual gloss, save/undo, acknowledged save, next-review expectation | `spark-08`, `lex-bm-bungkus-001`, `review-08-01` | Source frame/link; 180–250-word article at final content handoff; saved-target linkage and persistence proof |
| `<direction>/05-Review-Due/390x844` | date + edition label, oldest-first position, new-context prompt, answer feedback, defer | `review-08-01`…`review-08-05`; due `2027-02-09T05:00:00+08:00`; source `edition-08` | Synced frame showing 5 items after all five steps complete; independent date-vector and source-label recheck |
| `<direction>/06-Offline-Recovery/390x844` | offline badge, pending/failed write, retry, preserved answer, confirmed save only after acknowledgement | target and attempt snapshots from the same fixture | Source frame/link; interruption/reload walkthrough; no false “saved” state |
| `<direction>/07-Review-Empty/390x844` | empty queue, saved/library path, return to Today | profile has no due `ReviewSchedule`; distinguish from first-day/no prior attempt | Source frame/link per direction; empty and due states remain unambiguous |
| `<direction>/Puzzle/320x720`, `<direction>/Puzzle/768x1024`, `<direction>/{Today,Puzzle,Review}/1440x900` | responsive composition with same task hierarchy and scroll rules | same fixture; date labels use actual local date and edition sequence separately | Source frame/link and dated export per viewport; no clipped action, overflow, or unexplained blank space |

`<direction>` expands to three comparable boards: `A/`, `B/`, and `C/`. Each acceptance item must record frame name/ID, source version/date, repo screenshot path, copy/data ID, reviewer, and observation. Target WCAG 2.2 AA for applicable criteria: text at least 4.5:1 (large text at least 3:1; large means ≥24 CSS px regular or ≥18.66 CSS px bold); meaningful control/state indicators and graphics at least 3:1 against adjacent colors. Calculate ratios from the specified rendered CSS color pairs without rounding; record all text and component/state pairs and applicable exceptions. Also record keyboard/screen-reader announcements, 200% zoom, 44×44 CSS px targets, and reduced-motion behavior. A visual prototype or stated criterion does not establish implementation conformance.

### Measured contrast issues in the current captures

The following pairs were measured in checked-in captures. The Figma source uses darker chili `#B54431` on paper `#F3ECDD` for three A navigation text layers (calculated ratio 4.654:1), and current A queue evidence shows that correction. White on the original chili `#C8503D` measures 4.496:1 (fail); white on candidate chili calculates to 5.475:1. Direction B should keep bright guava `#EF765B` for color surfaces, use dark text `#0A2A25` on guava (5.407:1), and use guava ink `#A23E2D` on chalk `#FFF6E7` (6.003:1). Independent visual review of the latest refreshed B desktop due-queue PNG confirmed the `#0A2A25` label on guava and passing 5.407:1 ratio for this instance; prior B queue and interaction-state captures use the failing `#123F3A` pair. These calculations do not establish a full palette audit or independent sign-off. Apply role-specific colors to every affected text/component state, export affected frames, and request independent remeasurement before calling them closed.

| Current pair | Measured ratio | Required | Status / evidence |
|---|---:|---:|---|
| A chili `#C8503D` on paper `#F3ECDD` | 3.822:1 | 4.5:1 for small text | Fail; `states-a.png`, `review-empty-a.png` |
| A white text on chili `#C8503D` | 4.496:1 | 4.5:1 for small text | Fail; button state in `states-a.png` |
| B guava `#EF765B` on chalk `#FFF6E7` | 2.643:1 | 4.5:1 for small text; 3:1 for meaningful graphics | Fail; `states-b.png`, `review-empty-b.png` |
| B dark teal `#123F3A` on guava `#EF765B` | 4.123:1 | 4.5:1 for small text | Fail in `states-b.png` and earlier queue capture; independent visual review confirms the latest refreshed desktop queue pixels use `#0A2A25` (5.407:1), pass for that one button-label instance only |
| C signal blue `#3559D8` on warm white `#F7F7F2` (`INTERACTION STATES` label) | 5.471:1 | 4.5:1 for small text | Pass for this visible text pair only; not a full palette audit |

### Journey acceptance checks

- **First visit:** a learner can understand what to do today, open the puzzle, and identify the primary action without onboarding jargon.
- **In-session:** a learner can select, revise, request a hint, submit, understand a wrong answer, and continue to the reading.
- **Return next day:** Today explains due and new work; due work does not block the new edition.
- **Missed days:** the learner can begin current content or choose an older incomplete day; no compulsory backlog.
- **Offline/interruption:** answer and save states are explicit, a failed write remains recoverable, and refresh preserves committed progress.
- **Keyboard/screen reader:** focus order follows visual order; option state and feedback are announced; no color-only status.

## Direction A — Editorial Field Notes

- **Intent:** a language field journal with the pacing of a carefully edited travel magazine.
- **Palette:** paper `#F3ECDD`, ink `#20241F`, chili `#C8503D`, leaf `#61795C`, quiet line `#D7CDBA`.
- **Type:** Fraunces for scene headlines and short discoveries; IBM Plex Sans for UI and reading; IBM Plex Mono for metadata.
- **Composition:** a strong opening scene, asymmetric editorial column, ruled dividers, generous paper margins, and page-like Spark reading. Puzzle options remain clear, consistent controls rather than decorative text.
- **Distinctive question:** can a place-rich narrative identity coexist with fast, obvious game actions?

## Direction B — Kopitiam Play World

- **Intent:** a lively local-language game board built from market/menu cues and tactile tiles; playful without turning the learner or Malaysian culture into a mascot.
- **Palette:** deep teal `#123F3A`, guava `#EF765B`, banana `#F2C85B`, chalk `#FFF6E7`, mint `#BED7B2`.
- **Type:** Fredoka for display labels and game headings; Nunito for prompts, options, and explanations.
- **Composition:** bold color blocks, tile-like answer choices, visible round progression, confident rounded controls, and restrained original counter/menu motifs. Avoid visual clutter and borrowed identity assets.
- **768×1024 composition requirement:** begin task content within 128 px of the shared header; place prompt and answer groups in a deliberate, vertically balanced reading area instead of leaving the upper half blank. Keep choices and primary action aligned; use one column if two-column reflow crowds either text block.
- **Distinctive question:** can generous playfulness feel adult and culturally respectful while keeping long Malay text comfortable?

## Direction C — Quiet Signal

- **Intent:** a calm language-learning instrument whose defining feature is precise meaning and task focus.
- **Palette:** warm white `#F7F7F2`, graphite `#222A35`, signal blue `#3559D8`, pale blue `#E8EDFC`, neutral line `#D8DCE4`.
- **Type:** Manrope for interface/headlines; IBM Plex Mono for compact metadata.
- **Composition:** an explicit alignment grid, text-first scenes, thin dividers, compact metadata rail, and one strong action. No illustrations, tile surfaces, or default card stack; whitespace and typography carry hierarchy.
- **Distinctive question:** can a deliberately tool-like, low-decoration approach feel memorable and warm without adding illustration or ornamental cards?

## Five-lens design review rubric

| Lens | Review questions and evidence |
|---|---|
| Static content and relationships | Can reviewers trace edition → puzzle → option → target → Spark/example/source → saved phrase/review? Do IDs, cardinalities, provenance and historical versions stay coherent? Evidence: annotated graph, exact fixture and Figma selection/relationship states. |
| Dynamic time | What changes at first open, day rollover, +1/+3/+7 review, overdue return, timezone change, content revision and offline recovery? Evidence: date/state matrix and Today/Review variants. |
| Learner journey | Can learners complete first visit, hinted/wrong path, successful path, delayed return, catch-up and recovery? Are exits and next actions clear at each step? Evidence: task flow, named states, entry/exit criteria and acceptance checklist. |
| Production process and handoff | Can design/content/implementation agents pick up each state from versioned copy, frame, data IDs and acceptance proof? Are dependencies and independent reviews explicit? Evidence: backlog ID, input/output artifact, reviewer and reproducible acceptance evidence. |
| Portability and access | Are layout, data, tokens, copy, behavior and assets exportable and reproducible outside Figma? Does the contract avoid Figma-only logic? Are keyboard, screen reader, contrast, motion, zoom and target sizes defined? Evidence: JSON fixture, token table, viewport matrix and implementation notes. |

Score each direction 0–10 per dimension and attach a short observation, screen/viewport, and severity; a number without evidence is not a decision. No single direction wins if it fails a critical learner path or has unresolved P0/P1 issues.

## Design decision gate

Keep all three directions until the same seven-screen phone journey, responsive layouts, interaction-state galleries, and date/state matrix have been inspected side by side. Independent reviewers record findings for each of the five separate lenses. Resolve P0/P1, then have an independent reviewer recheck those fixes. Recommend a lead direction only after evidence from the static graph, temporal states, learner journey, production handoff, and portability/access checks is linked in [the review log](../planning/05-review-protocol-and-log.md). A compatible interaction pattern may transfer between directions if its rationale is recorded.

## Related plans

- [MVP charter](../planning/00-mvp-charter.md)
- [Portable architecture](../planning/01-portable-architecture.md)
- [Quality, release and risks](../planning/04-quality-release-and-risks.md)
