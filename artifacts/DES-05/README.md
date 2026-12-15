# DES-05 — Pocket Quest Log

**Draft.** [Issue #56](https://github.com/benyue1978/fun-withus-bm-boleh/issues/56) requests direction C on the shared Day 08 task. The [editable SVG](pocket-quest-log.svg) and [2026-12-15 render](2026-12-15/pocket-quest-log.png) are the portable design handoff. Native Figma source, sync and export remain unverified because the Figma MCP quota was exhausted. No native frame or acceptance is claimed.

## Reference and comparison

- [DES-01 journey map](../../docs/design/LEARNER_JOURNEY_MAP.md), accepted map blob `97d9079d9c2463b8aedda187620c7b17c10bf710`.
- [DES-02 fixture](../DES-02/day-08-fixture.v1.0.0.json), blob `152df7eb73ca261a1e8aa8178993cac655ef52e5`, SHA-256 `f851a39f71e5ed9abd579b6d439c59e69b7c2f30940f59367a4159c81cb8c673`.
- [Comparison board 38:119](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119) and [dated reference export](../DES-03/2026-12-15/38-119.png) from draft PR #55. Fresh native source sync remains unverified.

Both screens use the fixture scenario, exact question and A/B/C order. The default has no selection and Check answer is disabled. The selected variant shows A selected before submission, with Check answer enabled. Both use a 390 × 844 CSS px viewport. The comparison is a design study with provisional copy. The Day 08 date is fixture data, and the screen does not establish a release schedule or validated Malay teaching content.

## Direction and recommendation

The reading order is edition and step, situation, question, choices, then check and hint. The cut corner identifies the situation slip. The five-stop line makes the current step visible and the yellow action provides the game cue. Choice rows have equal weight in the initial state so the screen does not reveal the answer. The selected variant uses a filled radio indicator to show the learner’s choice without implying correctness. The footer is a static journal caption.

C gives the situation and later phrase notes a natural place in the same visual language. The cost is vertical space before the choices. Recommend C for the reading and save flow if a narrow viewport keeps the question and choices easy to reach. The comparison board recommends A for the wider route journey; a learner study is needed to choose a direction.

## Journey and time

The stable target is `lex-bm-bungkus-001` within `edition-08-puzzle-01-step-01`. Selecting a choice precedes checking it. Hints open in order and preserve the selection. Feedback follows submission and supports retry or continuation. The Spark is a sibling destination after the puzzle. Saving a target references the same ID and is shown as saved only after acknowledgement. A pending or failed write needs a truthful retry or resume state. The later snack-stall transfer prompt has no verified answer model. These are design handoff requirements, with runtime behavior still to be verified.

The step line represents position in the puzzle, not elapsed time or a release countdown. The fixture date is 2027-02-08 in Asia/Kuala_Lumpur. A changed fixture or content version requires a fresh comparison and review. The SVG uses live text and separately grouped vector shapes. Font fallback may alter line breaks. Native Figma text and shape editability, source linkage and export need inspection when access returns. Import the SVG into a new draft frame, restore text styles where needed, compare to the reference board and record the native node/version and export hashes before acceptance.

## Reproduce

From the repository root, using librsvg:

```sh
rsvg-convert -o /tmp/pocket-quest-log.png artifacts/DES-05/pocket-quest-log.svg
rsvg-convert -o /tmp/pocket-quest-log-selected.png artifacts/DES-05/pocket-quest-log-selected.svg
```

The dated PNG was rendered locally from the SVG. Review the SVG and render together. Independent visual review and native verification remain pending.

## Revision evidence

| State | Editable SVG SHA-256 | Dated PNG SHA-256 |
| --- | --- | --- |
| No selection, disabled check | `2608f59c4faebd18f886c505f709289727da60ca15daa9a5f7805fb570ea1f8b` | `df1d179bf6020eb7040a892d71fbb02e151b1464e079104c487ec7dc49c4a225` |
| A selected, enabled check | `b452ab78b348675785ff7062407bdc538d1c84522649620888b769c813956b81` | `0b550b4f9ab39a9c0cb554c4fa9532448ef3cb04ebcb30ea5fdad0df8036b2ee` |

Selected source and render are [SVG](pocket-quest-log-selected.svg) and [PNG](2026-12-15/pocket-quest-log-selected.png). Both variants were visually inspected at the specified viewport.
