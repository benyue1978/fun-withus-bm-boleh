# Jalan Kata Figma handoff

> **Review snapshot:** 2026-12-06, Asia/Kuala_Lumpur. The Figma page and frames were visible in the connected Chrome session. Figma displayed “Some changes won't be synced until Figma is able to reconnect”; cloud persistence is therefore **unconfirmed**. The design is not ready to be treated as a production handoff until that status clears and a fresh session confirms the page.

## Source and decision

- **File:** [BM Boleh — MVP Game UI Concepts](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts)
- **Current visual proposal:** [02 — Jalan Kata / Product Journey](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119)
- **Three-direction comparison:** [Direction board](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119)
- **Recommended direction:** Jalan Kata, a route-based language task with neighborhood stops, contextual choices, explanation, a short reading/Spark, and later review in a different setting.
- **Alternatives shown:** City Signal (high-contrast arcade signage) and Pocket Quest Log (editorial travel notes). A is an agent design recommendation, not a learner-tested preference or approved brand.
- **Editable construction:** Figma-native text, shapes, and reusable controls; no whole-screen bitmap is used as a design layer. The visual uses one shared Day 08 kopitiam fixture for direction comparison.
- **Portable behavioral authority:** product copy/IDs, runtime states, due scheduling, persistence, and token values remain in this repository. See [learner journey](./UX_REDESIGN_AND_LEARNER_JOURNEY.md), [design tokens](./ui-design-tokens.json), [MVP charter](../planning/00-mvp-charter.md), and [portable architecture](../planning/01-portable-architecture.md).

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
| 07 | Puzzle / selected B / wrong-answer branch | [`42:206`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-206) | 320×720 narrow mobile |
| 08 | Puzzle / Hint 1 open | [`42:236`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-236) | 320×720 narrow mobile |
| 09 | Puzzle / Hint 2 open | [`42:269`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-269) | 320×720 narrow mobile |
| 10 | Feedback / incorrect choice B | [`42:302`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-302) | 320×720 narrow mobile |
| 11 | Puzzle / retry with A selected | [`42:330`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-330) | 320×720 narrow mobile |
| 12 | Feedback / correct step 1 | [`42:360`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-360) | 320×720 narrow mobile |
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

## Validation actually completed

- **Visible and editable design structure:** the Figma page appeared in the connected Chrome session with 42 numbered top-level frames/annotation. The comparison board and responsive/state boards were visible; the key frame IDs above were matched to their layer names. A screenshot inspection confirmed the 320×720 disabled-submit state, the Hint 1 open state, the Spark reading layout, an edition-complete state, a five-item review state, and desktop/tablet boards. This is visual inspection evidence from the open Figma canvas, not a fresh export artifact.
- **Product/time specification:** reviewers checked the written static graph, Day 09 five-item queue vs isolated one-item empty branch, MYT/UTC boundary rules, catch-up and completion conditions. These are contract-level checks, not a scheduler or storage run.
- **Design comparison:** three visual alternatives were present on one comparison board using the shared Day 08 fixture. Jalan Kata was selected as the proposed current direction.

## Not verified / handoff blockers

1. **Cloud sync:** Figma explicitly reported pending reconnect/sync. The page is visible locally in the connected browser, but the final cloud copy has not been re-opened from a fresh session. Keep the browser tab open until sync is confirmed.
2. **Prototype wiring:** this deliverable is a state/frame map. Five flow starting points and the click paths specified in the learner-journey document were not verified as connected or runnable. Figma Starter MCP calls hit their plan limit; no claim of click-path validation is made.
3. **Known visual corrections:** frame 01 currently shows 8 Feb 2027 at 00:00 MYT, while the pack launch fixture is 1 Feb 2027; update the date and reflow the overlapping heading/date text. Frame 08 Hint 1 has no selected answer but still shows an enabled “Check answer”; use the disabled state from the contract. Frame 24 currently says “Review now” although the next review is tomorrow; change to “View route” or another non-due action. Desktop Today/Review headers overlap after coordinate correction; re-space navigation. Hint 2 needs the same disabled-state check. These edits were not possible after the Figma tool quota was reached.
4. **Responsive/accessibility export:** key sizes exist, but dated PNG exports are not included in the repository. 200% zoom, safe-area behavior, keyboard focus, screen-reader output, reduced-motion behavior, and runtime target-size/contrast remain implementation or exported-visual checks.
5. **Content/editorial gate:** steps 2–5 are layout samples only, with draft wording; no step IDs or qualified editor sign-off. Day 07 and Day 09 are package-driven template shells without actual edition copy. Day 08 Malay copy remains provisional pending a qualified editor.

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
