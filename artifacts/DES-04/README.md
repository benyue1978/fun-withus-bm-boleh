# DES-04 · City Signal

**Draft — repository evidence ready for independent review.** This is a comparison study for [Issue #57](https://github.com/benyue1978/fun-withus-bm-boleh/issues/57). It is not a product implementation.

## Source and export

| Artifact | Reference |
| --- | --- |
| DES-01 accepted journey map | `docs/design/LEARNER_JOURNEY_MAP.md` · blob `97d9079d9c2463b8aedda187620c7b17c10bf710` · SHA-256 `7e51734ca6ca09b9cc60fe68c17f22ea220ac7495be6fd39fc0adf0b84a4e213` |
| Supporting UX proposal (historical reference) | `docs/design/UX_REDESIGN_AND_LEARNER_JOURNEY.md` · blob `a7e6067a66a03f8cef98dae086055dfe6e4d62e4` · SHA-256 `3976f99900d21cd07233506676351062b98feea5e06e22c140a3df220f5ffaa5` |
| DES-02 fixture | [Day 08](../DES-02/day-08-fixture.v1.0.0.json) · blob `152df7eb73ca261a1e8aa8178993cac655ef52e5` · SHA-256 `f851a39f71e5ed9abd579b6d439c59e69b7c2f30940f59367a4159c81cb8c673` |
| Comparison reference | [Figma board 38:119](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119), file `cwUY3KdHl2cvPVztpe6Vu7`, page `35:119`; dated board export in [draft PR #55](https://github.com/benyue1978/fun-withus-bm-boleh/pull/55). The board is a reference, not the source of this SVG. |
| Native frame | [City Signal · selected A](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=84-62) · page 03, node `78:454` · frame `84:62` |
| Portable vector source | [city-signal.svg](city-signal.svg) · SHA-256 `3deebfde0b176a3e7e5c48d66c3626f4a668be87f43376913db65bf831eec4da` |
| Figma import source | [city-signal-figma.svg](city-signal-figma.svg) · SHA-256 `5152c4cd49e0d76d8c12c471e11052d8efbfad4dbc2a97805bd6a592759f14b9` |
| Historical native export · 2026-12-15 | [PNG, 740 × 850](2026-12-15/figma-city-signal.png) · SHA-256 `3fae09f901277b0b09f1294cca61f8ff4b6c12cd3f310212523d6c19a18f606e` · old frame `78:455` |
| Render · 2026-12-15 | [PNG, 740 × 850](2026-12-15/city-signal.png) · SHA-256 `accdc8c60f58a45b4141f6efd78f5ed3b661b0401664e51de615ef6cc316d521` |

The SVG keeps text as text and uses separately named groups for navigation, round banner, progress, question, choices and actions. The render used `rsvg-convert` 2.63.4. Reproduce from the repository root with `rsvg-convert artifacts/DES-04/city-signal.svg -o artifacts/DES-04/2026-12-15/city-signal.png`. Font availability can affect rendering. The display stack requests Barlow Condensed with local fallbacks; the text is editable and no font binaries are included.

## Visual decision

The red counter banner establishes the scene. A large question leads into three full-width response signals, with a yellow selected state and a separate check action. Five small bars show progress within the edition. The visible selected state is a choice awaiting submission. The label and check mark indicate selection only. The first choice is the fixture's provisional candidate, and the other two retain their original order. The full scenario and question are preserved in the screen.

City Signal gives the quickest visual read of the active turn. The heavy banner and repeated saturated choices compete with the language explanation, and the contrast between selected and unselected states needs attention in other states. Keep the explanation surface quieter after submission. Compared with Jalan Kata, this direction gives less space to the relationship between the route and the language task. Retain it as an energy-focused comparison candidate. This is an agent design judgment, with learner preference untested.

## Relationships and time

The screen represents `edition-08` → `edition-08-puzzle-01` → `edition-08-puzzle-01-step-01`. The three options are the fixture's A/B/C labels for the corresponding option IDs. A selection maps to the associated answer-variant candidate; the displayed labels are not stable IDs. The edition also references `spark-08` independently of the puzzle. Its highlight and the review prompt refer to `lex-bm-bungkus-001`. Attempts, saved targets and review events are learner state, and the SVG contains no persisted learner record.

The edition's fixture date is 2027-02-08 in Asia/Kuala_Lumpur. Before release, show the start date and route without a playable action. At the pack-local midnight boundary, the edition becomes available. A profile-zone change affects review display and future scheduling, and leaves the edition date and existing UTC deadlines fixed. After a target step, review-v1 schedules +1 local date at 05:00, then +3 and +7 after correct unhinted reviews. Defer before 20:00 returns at 20:00, and at or after 20:00 returns at 05:00 the next local date. Backlog never blocks the current edition. Day 30 remains available alongside the oldest incomplete route until all required work is complete.

## Journey and recovery review

| State | Proposed behavior |
| --- | --- |
| First entry | Today opens the released edition. The first step starts unselected with Check answer disabled. The render shows the selected state. Choices remain changeable until checking. |
| Hints and wrong answer | Show hint levels in order, preserve the choice, and make the explanation available in text. A wrong choice leads to its explanation and a retry. A hinted correct response retains its hint status. |
| Correct and Spark | Continue to the related explanation and Spark. Open the highlight for its target gloss. Show saved only after local acknowledgement; offer undo. Finish the edition after five steps and Spark open. |
| Review | Offer the oldest due prompt or return to Today. Show position, local time and zone. Defer preserves the stage. A single completed due item leads to the empty state; a five-item queue leaves four. |
| Offline and failure | Cached content stays usable. Retain the action in the local journal when acknowledged, and offer retry. If journaling cannot be confirmed, warn that closing may lose the in-memory action. Never show saved before commit acknowledgement. |
| Return and catch-up | Today and the oldest incomplete edition remain independently accessible. Route/Archive opens released editions and marks future stops unavailable. |

Use native grouped choices with visible focus, accessible selection state and keyboard navigation. Announce feedback and persistence changes once. Keep the progress label visible with the bars. At 320/390 CSS px, wrap the scenario, question and choices; at 768/1440 constrain reading width and preserve focus order. At 200% zoom keep actions reachable. Reduced motion removes signal transitions while preserving state. Check actual adjacent colors, text sizes, hit areas and focus indicators in DES-09/ACC-01.

## Historical native handoff and review

The old frame `78:455` was exported through Figma's File → Export dialog. Its display typography differed from the portable render because the import did not preserve the CSS class. The explicit-attribute source renders identically to the original under `rsvg-convert`. The coordinator replaced the old frame with `84:62`, named it and aligned it to X 0 / Y 0. The title was inspected as an editable Text layer using Barlow Condensed Bold. A fresh tab showed the replacement frame and its PNG export setting.

The historical native PNG above does **not** represent the replacement frame. A dated native export of `84:62` and a named version after that replacement were outstanding at the time. The local PNG is a separate portable render. DES-12 supersedes native export and sync as acceptance requirements. No player-facing code, runtime accessibility test, qualified Malay approval or learner validation is claimed.

The independent visual reviewer should check fixture copy/order, hierarchy and selected-state meaning, static links, time boundaries, journey and recovery, and the native-source limitation. Record the exact reviewed revision, findings, dispositions and recheck.

## Independent review record

| ID | Severity | Reviewed revision | Evidence | Disposition |
| --- | --- | --- | --- | --- |
| DES04-R1 | S2 | `89b5dda` | Native export of `78:455` has a broad display face; portable source requests Barlow Condensed. | Historical native-only blocker superseded by DES-12. Independent recheck of repository source typography and capture remains required. |
| DES04-R2 | S3 | `89b5dda` | Native PNG and import source were missing from the README inventory. | Documentation updated here; independent recheck pending. |

Reviewer: independent visual and journey agent. The review covered fixture relationships, timing, the learner path, handoff and portable sources. The reviewer found no runtime or learner validation evidence; neither is asserted here. The original reviewer or a documented independent substitute must recheck each finding against the final revision.

### Independent disposition at e4c350af5113043be14fd6aabde67f792a0a9f1f

Independent visual and journey reviewer: DRAFT ONLY. Source hashes, fixture order, selection before checking, time and recovery are consistent. DES04-R1 (S2) remains open: the archived native PNG is frame 78:455, not replacement 84:62. DES04-R2 (S3) inventory correction is verified; final closure requires inspection of the matching native export. Native sync and version evidence were required by the historical review and are superseded by DES-12. No runtime or learner validation is claimed.

## Current repository evidence

The editable [city-signal.svg](city-signal.svg) is the acceptance source. Its [Chromium capture](browser-2026-12-15/city-signal.png) and [index](browser-2026-12-15/index.json) record source and capture hashes, viewport and browser version. Reproduce from the root after `pnpm install --frozen-lockfile` and installing Playwright Chromium:

```sh
node artifacts/DES-04/capture.mjs city-signal
git diff --check
```

The capture uses the pinned Barlow font for display text. The source has separate text and shape groups, an intact three-choice order, a selected A state and a separate Check answer action. The browser capture shows the condensed heading, readable scenario, and distinct selected/unselected rows. The 740 × 850 study is a comparison composition; responsive variants belong to DES-09.

DES04-R1 (S2) concerned typography in the historical native export. Its native-only closure condition is superseded. The repository source and new capture provide the evidence for independent recheck of typography and shapes. DES04-R2 (S3) inventory was previously verified. Neither finding is closed by the author. The independent reviewer must verify fixture order, selection and action meaning, time and journey notes, source/capture consistency and record the exact revision and disposition. Runtime accessibility and learner preference remain unverified.

## Independent recheck

Reviewer `/root` passed scoped DES-04 at
`716d21742c2da6233c289ee12d484f3b41d2ca03`. The reviewer inspected the
capture, fixture order and selected-state semantics, reproduced the Chromium
capture byte-identically and verified a clean diff. DES04-R1 (S2) native-only
closure was superseded by DES-12 and repository typography and shape evidence
passed recheck. DES04-R2 (S3) inventory was verified. The review applies to
the comparison study and its recorded time/journey implications. Runtime
accessibility and learner preference remain unverified.
