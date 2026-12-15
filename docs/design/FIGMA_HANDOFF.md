# Jalan Kata Figma handoff

> Historical evidence only. The current acceptance authority is [Design handoff](DESIGN_HANDOFF.md). Figma is optional and cloud sync is no longer a sign-off gate. Existing frame references remain available for historical comparison.

> **Source inspection — 2026-12-15 (Asia/Shanghai).** The Figma MCP session returned page 35:119, 42 numbered frames/annotations and 10 local components. This confirms the server could read the source at inspection time. The authenticated Chrome editor displayed the same page and 42 named layers and exported frames 13–42. A fresh browser tab initially timed out, then loaded the same named frames and native controls. This corroborates visual source identity at inspection time. DES-08 requires a fresh reopen after corrections. MCP exported the comparison and frames 01–12. See [DES-03 evidence](../../artifacts/DES-03/README.md).

## Source and decision

- **File:** [BM Boleh — MVP Game UI Concepts](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts)
- **Current visual proposal:** [02 — Jalan Kata / Product Journey](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119)
- **Three-direction comparison:** [Direction board](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119)
- **Recommended direction:** Jalan Kata, a route-based language task with neighborhood stops, contextual choices, explanation, a short reading/Spark, and later review in a different setting.
- **Alternatives shown:** City Signal (high-contrast arcade signage) and Pocket Quest Log (editorial travel notes). A is an agent design recommendation, not a learner-tested preference or approved brand.
- **Editable construction:** Figma-native text, shapes, and reusable controls; no whole-screen bitmap is used as a design layer. The visual uses one shared Day 08 kopitiam fixture for direction comparison.
- **Portable behavioral authority:** product copy/IDs, runtime states, due scheduling, persistence, and token values remain in this repository. See [learner journey](./LEARNER_JOURNEY_MAP.md), [design tokens](./ui-design-tokens.json), [MVP charter](../planning/00-mvp-charter.md), and [portable architecture](../planning/01-portable-architecture.md).

## Frame inventory

Frame links use the Figma node ID. Sizes are canvas sizes in CSS px. Frames with only sample content are labeled as drafts; the final annotation is not a player-facing screen.

| # | Frame | Figma node | Size / purpose |
|---:|---|---|---|
| 01 | Pre-release / route only | [`41:119`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-119) | 390×844 mobile; future stop is not playable |
| 02 | Today / released first run / Day 08 | [`41:149`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-149) | 390×844 mobile |
| 03 | Today / returning / Day 09 with five due | [`41:188`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-188) | 390×844 mobile |
| 04 | Route / archive / older stop available | [`41:229`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-229) | 390×844 mobile |
| 05 | Catch-up / Day 07 content-version entry | [`41:263`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-263) | 390×844 mobile |
| 06 | Puzzle / step 1 default | [`42:176`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-176) | 320×720 narrow mobile |
| 07 | Puzzle / selected B / wrong-answer branch | [`42:206`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-206) | 390×844 mobile |
| 08 | Puzzle / Hint 1 open | [`42:236`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-236) | 390×844 mobile |
| 09 | Puzzle / Hint 2 open | [`42:269`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-269) | 390×844 mobile |
| 10 | Feedback / incorrect choice B | [`42:302`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-302) | 390×844 mobile |
| 11 | Puzzle / retry with A selected | [`42:330`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-330) | 390×844 mobile |
| 12 | Feedback / correct step 1 | [`42:360`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-360) | 390×844 mobile |
| 13 | Template / word meaning / sample copy | [`43:269`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-269) | 390×844 mobile; sample shell |
| 14 | Feedback / word meaning / draft | [`43:299`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-299) | 390×844 mobile; draft copy |
| 15 | Template / sentence order / sample | [`43:322`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-322) | 390×844 mobile; sample shell |
| 16 | Feedback / sentence order / draft | [`43:350`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-350) | 390×844 mobile; draft copy |
| 17 | Template / context match / sample | [`43:373`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-373) | 390×844 mobile; sample shell |
| 18 | Feedback / context match / draft | [`43:403`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-403) | 390×844 mobile; draft copy |
| 19 | Template / situation choice / sample | [`43:426`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-426) | 390×844 mobile; sample shell |
| 20 | Feedback / final step / draft copy | [`43:456`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-456) | 390×844 mobile; draft copy |
| 21 | Spark / unsaved | [`43:479`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-479) | 390×844 mobile |
| 22 | Spark / saved after acknowledgement | [`43:507`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-507) | 390×844 mobile |
| 23 | Offline / pending save / recovery | [`43:534`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-534) | 390×844 mobile |
| 24 | Edition complete / saved target / next review | [`43:558`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-558) | 390×844 mobile; button wording requires correction before prototype handoff |
| 25 | Review due / Day 09 / five-item queue | [`44:397`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-397) | 390×844 mobile |
| 26 | Review answered / four remain | [`44:430`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-430) | 390×844 mobile |
| 27 | Review due / single-item test branch | [`44:455`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-455) | 390×844 mobile; isolated fixture |
| 28 | Review empty / after single item | [`44:488`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-488) | 390×844 mobile |
| 29 | Today / desktop | [`44:516`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-516) | 1440×900 desktop; header spacing requires correction |
| 30 | Review due / desktop | [`44:541`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-541) | 1440×900 desktop; header spacing requires correction |
| 31 | Puzzle / tablet | [`44:567`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-567) | 768×1024 tablet |
| 32 | Puzzle / step 1 default | [`49:457`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-457) | 390×844 mobile |
| 33 | Puzzle / Hint 2 / selected A | [`49:488`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-488) | 390×844 mobile |
| 34 | Feedback / correct with hint | [`49:521`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-521) | 390×844 mobile |
| 35 | Feedback / incorrect choice C | [`49:546`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-546) | 390×844 mobile |
| 36 | Pre-release / route explanation | [`49:570`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-570) | 390×844 mobile |
| 37 | Catch-up / Day 07 generic template shell | [`49:596`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-596) | 390×844 mobile; uses pinned Day 07 content version, not Day 08 copy |
| 38 | Review deferred / return at 20:00 | [`49:626`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-626) | 390×844 mobile; deterministic 9 Feb 2027 fixture |
| 39 | Review / position 2 of 5 / four remain | [`49:650`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-650) | 390×844 mobile |
| 40 | Puzzle / step 1 / selected C | [`51:547`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-547) | 390×844 mobile |
| 41 | Today / after Day 08 completion / review due tomorrow | [`51:577`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-577) | 390×844 mobile |
| 42 | Content and validation status annotation | [`51:603`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-603) | Annotation, not player-facing UI |

## Source and contract trace

The current page title is **02 — Jalan Kata / Product Journey**. The comparison at `38:119` labels A Jalan Kata, B City Signal and C Pocket Quest Log. The old Page 1 is historical exploration. The board and numbered page establish the naming used by DES-03; DES-04 and DES-05 remain separate deliverables. The recommendation is an agent design judgment. Real learner preference and comprehension require DES-06.

The [pinned Day 08 fixture](../../artifacts/DES-02/day-08-fixture.v1.0.0.json) supplies the common kopitiam task, option order A “Bungkus, ya.”, B “Makan sini.”, C “Kurang manis.”, and provisional prompt, feedback, Spark and transfer context. The comparison abbreviates the prompt for space. The full prompt appears in the puzzle frames. The fixture has no authoritative evaluator or transfer answer. Candidate outcomes shown in the design are illustrative pending qualified Malay review and rights clearance.

The page contains native text, shapes and local components. Examples include text `42:240`, primary button component `35:151`, selected choice `35:158`, and disabled button `47:457`. Instances in `42:236` reference the choice and button components. The source remains editable. The comparison and frame exports in the evidence directory are rendered references only.

## State and relationship map

| Contract | Frame references | Interpretation |
|---|---|---|
| Content graph | 38:119, 42:176, 43:479, 44:397 | Edition 08 references puzzle and Spark; step references target and option/answer candidates; Spark highlight and review prompt reference the same target `lex-bm-bungkus-001`. The saved record references that target. Runtime attempt, saved record and review schedule are separate user state. |
| First open and release | 41:119, 49:570, 41:149, 44:516 | Before pack-local launch there is no playable puzzle. At release, Today offers the current edition. The fixture's Day 08 date is 8 Feb; pack launch is 1 Feb 2027. |
| Returning and catch-up | 41:188, 41:229, 41:263, 49:596, 51:577 | Today and the archive allow optional older editions. Resume uses the pinned edition version. Completion and due counts derive from recorded state. |
| Puzzle and feedback | 42:176, 49:457, 42:206, 42:236, 42:269, 42:330, 42:360, 49:488, 49:521, 49:546, 51:547 | Select or change an answer, optionally reveal two hints, submit, read targeted feedback and retry when wrong. Without a selection submit is disabled. A correct answer with a hint remains distinguishable. |
| Four template families | 43:269 / 43:299, 43:322 / 43:350, 43:373 / 43:403, 43:426 / 43:456 | Word meaning, sentence order, context match and situation choice each pair interaction with feedback. These are sample shells; full versioned input/output and keyboard semantics come from ARC-03. |
| Spark and completion | 43:479, 43:507, 43:534, 43:558 | Show the linked target in the story, save only after write acknowledgement, preserve pending work for retry, then show completion and the next due time. Undo and failure require the portable persistence contract. |
| Review | 44:397, 44:430, 44:455, 44:488, 49:626, 49:650, 44:541 | Day 09 at 05:00 MYT has five due in oldest-first order; answering one leaves four. The single-item test branch leads to empty. Defer at 17:00 returns at 20:00 in the deterministic example. |
| Responsive | 42:176 (320), 49:457 (390), 44:567 (768), 44:516 / 44:541 (1440) | Narrow single column, mobile state screens, tablet puzzle and desktop Today/Review. Coverage is representative; all states at all widths are still unverified. |

Use [the journey contract](./LEARNER_JOURNEY_MAP.md) and [architecture time and offline rules](../planning/01-portable-architecture.md) for precise behavior. Pack-local midnight controls edition release. Profile-local review formatting does not change absolute due instants. Day 30 completion with earlier backlog still offers catch-up. Non-MYT due and Day 30 backlog visual variants remain missing. An unacknowledged save stays pending; a confirmed journal can recover after reload, while a failed journal requires a warning about memory-only work.

## Verification and limitations

The source inventory was read through Figma MCP on 2026-12-15. It returned 42 numbered frames including the annotation, a comparison board and 10 components. The editor showed the same named layers and exported frames 13–42; the export directory now contains the comparison and frames 01–42. The [editor manifest](../../artifacts/DES-03/editor-export-manifest.json) records the export mapping. The Starter limit prevented further MCP edits. A fresh browser tab initially timed out, then loaded the same page and named frames. The independent recheck of the updated evidence remains pending. DES-08 retains corrections and a fresh reopen with changed exports.

Known corrections remain open for DES-08. Frame 01 shows 8 Feb for the first stop and has heading/date overlap. Frame 36 repeats the date and overlap. Frames 08/09 show enabled submit without selection. Frame 24 offers “Review now” before the next due time. Desktop frames 29/30 have overlapping header text. The frame inventory describes intended state and does not establish runtime behavior.

Prototype connections and five starting points remain unverified. The source does not establish screen-reader output, focus order, 200% zoom, reduced motion, safe areas or complete contrast/target-size results. Day 07/09 are content shells; Day 08 copy and conversational usage remain provisional. The full Malay Spark and transfer answer are not approved.

The evidence package records the source IDs, export gaps and independent review findings. DES-09 owns responsive/time/accessibility variants, DES-10 owns prototype paths and DES-11 owns independent handoff review. These gates remain open.

## Next small tasks

| Canonical Issue | Output | Acceptance evidence |
|---|---|---|
| DES-08 — Sync and correct known defects | Page 02 reopened in a fresh Figma session; corrected pre-release date/layout, disabled Hint 1/2 submit with no selection, non-due completion action, and overlapping desktop headers. | Cloud sync clears; fresh session confirms source page/frame IDs; dated exports map every changed frame to its source node and independent visual recheck. |
| DES-09 — Responsive/time/access variants | Non-MYT due and Day-30-with-backlog variants plus reviewed 320/390/768/1440 exports. | Source-frame/export matrix; dated images; safe-area/reflow/focus/status/reduced-motion notes; contrast pairs cite actual frame/state. |
| DES-10 — Prototype paths | Five starts: pre-release, first run, return/catch-up, due review, offline/pending save; named action paths for wrong/retry/correct, hint, save retry, 5→4, one-item→empty, and catch-up. | Action → source frame → destination frame map with deterministic time inputs/expected state; no dead ends and no pre-release path to locked content. |
| DES-11 — Independent design handoff | Final synced Figma source, dated exports, state variants, prototype report, portable state/copy/token references, review log. | Five-lens review (static, time, learner journey, production/handoff, portability/access); all blocking findings fixed and independently rechecked before player-facing UI begins. |
| FONT-01 — Portable fonts | Locally pinned Barlow Condensed and Karla binaries with license notices and exact upstream revision. | SHA-256, glyph coverage for UI/Malay fixture strings, render proof, and no runtime external font request. |
| CONTENT-OPS-01–03, then CNT-* — Promote learning content | Portable agent author skill, distinct reviewer workflow/schema, deterministic internal release gate, then bounded content batches. | Each batch has exact source/pack/schema/skill hashes, independent five-lens review and audit. `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` remain internal and are never shown in this Figma learner experience. |

Until DES-11 and FONT-01 pass, use Figma as a **visual proposal** and this repository as the portable contract; do not treat the prototype, cloud sync, language content, or runtime UX as signed off. A neutral REPO-02 smoke shell may exist before then but is not approved game UI. Learner screens never expose editorial/release workflow state.
