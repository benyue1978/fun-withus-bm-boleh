# DES-05 — Pocket Quest Log

**Draft — repository evidence ready for independent review.** [Issue #56](https://github.com/benyue1978/fun-withus-bm-boleh/issues/56) requests direction C on the shared Day 08 task. The [editable SVG](pocket-quest-log.svg) and [2026-12-15 render](2026-12-15/pocket-quest-log.png) are the portable design handoff. The native draft is on [page 03](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh?node-id=78-454). Historical native findings are retained below. DES-12 makes repository source and browser captures the acceptance authority.

## Reference and comparison

- [DES-01 journey map](../../docs/design/LEARNER_JOURNEY_MAP.md), accepted map blob `97d9079d9c2463b8aedda187620c7b17c10bf710`.
- [DES-02 fixture](../DES-02/day-08-fixture.v1.0.0.json), blob `152df7eb73ca261a1e8aa8178993cac655ef52e5`, SHA-256 `f851a39f71e5ed9abd579b6d439c59e69b7c2f30940f59367a4159c81cb8c673`.
- [Comparison board 38:119](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119) and [dated reference export](../DES-03/2026-12-15/38-119.png) from draft PR #55. The board is a comparison reference.

Both screens use the fixture scenario, exact question and A/B/C order. The default has no selection and Check answer is disabled. The selected variant shows A selected before submission, with Check answer enabled. Both use a 390 × 844 CSS px viewport. The comparison is a design study with provisional copy. The Day 08 date is fixture data, and the screen does not establish a release schedule or validated Malay teaching content.

## Direction and recommendation

The reading order is edition and step, situation, question, choices, then check and hint. The cut corner identifies the situation slip. The five-stop line makes the current step visible and the yellow action provides the game cue. Choice rows have equal weight in the initial state so the screen does not reveal the answer. The selected variant uses a filled radio indicator to show the learner’s choice without implying correctness. The footer is a static journal caption.

C gives the situation and later phrase notes a natural place in the same visual language. The cost is vertical space before the choices. Recommend C for the reading and save flow if a narrow viewport keeps the question and choices easy to reach. The comparison board recommends A for the wider route journey; a learner study is needed to choose a direction.

## Journey and time

The stable target is `lex-bm-bungkus-001` within `edition-08-puzzle-01-step-01`. Selecting a choice precedes checking it. Hints open in order and preserve the selection. Feedback follows submission and supports retry or continuation. The Spark is a sibling destination after the puzzle. Saving a target references the same ID and is shown as saved only after acknowledgement. A pending or failed write needs a truthful retry or resume state. The later snack-stall transfer prompt has no verified answer model. These are design handoff requirements, with runtime behavior still to be verified.

The step line represents position in the puzzle, not elapsed time or a release countdown. The fixture date is 2027-02-08 in Asia/Kuala_Lumpur. A changed fixture or content version requires a fresh comparison and review. The SVG uses live text and separately grouped vector shapes. Font fallback may alter line breaks. The native draft uses grouped editable layers. The default heading was inspected as a Text layer using Barlow Condensed. Other text layers and native export were unverified at that time. Native verification is optional under DES-12.

## Reproduce

From the repository root, using librsvg:

```sh
rsvg-convert -o /tmp/pocket-quest-log.png artifacts/DES-05/pocket-quest-log.svg
rsvg-convert -o /tmp/pocket-quest-log-selected.png artifacts/DES-05/pocket-quest-log-selected.svg
```

The dated PNGs were rendered locally from the SVGs with rsvg-convert. Review the SVG and render together. Independent visual review is recorded below.

## Revision evidence

| State | Editable SVG SHA-256 | Dated PNG SHA-256 |
| --- | --- | --- |
| No selection, disabled check | `2608f59c4faebd18f886c505f709289727da60ca15daa9a5f7805fb570ea1f8b` | `df1d179bf6020eb7040a892d71fbb02e151b1464e079104c487ec7dc49c4a225` |
| A selected, enabled check | `b452ab78b348675785ff7062407bdc538d1c84522649620888b769c813956b81` | `0b550b4f9ab39a9c0cb554c4fa9532448ef3cb04ebcb30ea5fdad0df8036b2ee` |

Selected source and render are [SVG](pocket-quest-log-selected.svg) and [PNG](2026-12-15/pocket-quest-log-selected.png). Both variants were visually inspected at the specified viewport.

## Historical native draft inspection

- [Default, 79:2](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh?node-id=79-2) on page 03, imported from the [explicit attribute SVG](pocket-quest-log-figma.svg).
- [Selected A, 78:570](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh?node-id=78-570) on [page 78:454](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh?node-id=78-454).

The coordinator reopened the page in fresh Chrome and saw the default disabled check and selected A states. The imported default heading was a Text layer using Barlow Condensed. SVG imports appear as grouped editable layers. The native File → Export dialog produced the [default PNG](2026-12-15/figma-pocket-quest-log.png), SHA-256 `af79a9d616825ba1928cae8ef78c6c728c63f292ed4facf0104f3deed5183462`, and [selected PNG](2026-12-15/figma-pocket-quest-log-selected.png), SHA-256 `fdc3d931154861ffbd7e6ecf4e228957e68f8335fad8d9b840486dc730d52e66`. Both are 390 × 844. These are native exports, separate from the local renders.

The selected export at `78:570` uses a broad sans heading instead of the intended condensed face. The default export at `79:2` retains the condensed heading. The explicit-attribute [selected import](pocket-quest-log-selected-figma.svg), SHA-256 `2fbe3d9258cdf94125f346bc833675b7d7f96fa2d000614eec85d80f64f22533`, renders byte-identically to the original under rsvg-convert. The historical recommendation was to replace and export the selected native frame. DES-12 supersedes this native-only requirement. The named version saved before this replacement does not establish the corrected frame's history.

The compatibility derivative at `96420a7` uses explicit SVG attributes in place of CSS classes. Its SHA-256 is `255ae02f1078ee0dae65c86f2625fd2f93d4f687b60e55fd54874e2d7c9c578d`. Local rsvg renders of the default source and derivative had zero differing pixels.

## Independent review record

| ID | Severity | Reviewed revision | Evidence | Disposition |
| --- | --- | --- | --- | --- |
| DES05-R1 | S2 | `027069f` | Native selected export `78:570` has a broad heading; default `79:2` retains the condensed heading and disabled action. | Historical native-only blocker superseded by DES-12. Repository typography and capture were independently rechecked below. |
| DES05-R2 | S3 | `027069f` | Native PNGs and import provenance were absent from the README inventory. | Documentation updated and independently verified. |

Reviewer: independent visual and journey agent. Static fixture relationships, timing, learner path, process and portability were inspected. Runtime behavior and learner preference remain unverified. The original reviewer or a documented independent substitute must recheck each finding against the final revision.

### Independent disposition at 58affa464675f83cdbe70e835818c4dc39cafffe

Independent visual and journey reviewer: DRAFT ONLY. Source hashes, default and selected local renders, action ordering and recovery are consistent. DES05-R1 (S2) remains open: native selected frame 78:570 has a broad heading; the explicit attribute derivative needs a native replacement and dated export. DES05-R2 (S3) inventory correction is verified; native recheck was the historical closure condition. No runtime or learner validation is claimed.

## Repository evidence inputs

The comparison uses fixture `artifacts/DES-02/day-08-fixture.v1.0.0.json` (v1.0.0) and token manifest `docs/design/ui-design-tokens.json` (schema 1.0.0). The source and capture hashes are in the browser index. The capture script embeds the checked-in Karla variable and Barlow Condensed Bold font files. The inputs below identify the exact files used for this study.

| Input | Git blob | SHA-256 |
| --- | --- | --- |
| [artifacts/DES-02/day-08-fixture.v1.0.0.json](../../artifacts/DES-02/day-08-fixture.v1.0.0.json) | `152df7eb73ca261a1e8aa8178993cac655ef52e5` | `f851a39f71e5ed9abd579b6d439c59e69b7c2f30940f59367a4159c81cb8c673` |
| [docs/design/ui-design-tokens.json](../../docs/design/ui-design-tokens.json) | `2a2f94349786ddc94b969cd1630855895daef4bf` | `5bacdb8e1f0dcdcc32c10c6f0c58b9619e815d22f76e6f9f726613912a614190` |
| [public/fonts/karla/Karla[wght].ttf](../../public/fonts/karla/Karla%5Bwght%5D.ttf) | `939d29ef1f5aaa6c481dc8a1944d89d389c78ae5` | `ed3ca4cd9bdd899c543927c30bf5ff50706b24b3f2b7328e64b25f7d2a9d23dc` |
| [public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf](../../public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf) | `9e480f467d703009e3abfce290b2ec2b7d24e188` | `e476562ec9c1e16cf16475895b511f08c804f438cc9a9f80a44ea50a0eeb5b65` |
| [artifacts/DES-05/capture.mjs](../../artifacts/DES-05/capture.mjs) | `a0d51e687063a4626263a81acc632b3219eb9244` | `ffde55ba4865e8bf4f967456cb089b85f3388eee843ed3dd3de4d8abf590be98` |

The captures are deterministic static states at Day 08, step 1, with no selection or A selected. The SVGs document the selection and check path visually. They do not execute interaction, keyboard, persistence or screen-reader behavior. DES-09 covers the responsive and accessibility matrix, and DES-10 covers executable journey paths. This packet provides the direction comparison.

## Current repository evidence

The editable [default](pocket-quest-log.svg) and [selected](pocket-quest-log-selected.svg) SVGs are the acceptance sources. The [browser index](browser-2026-12-15/index.json) maps both to dated Chromium captures and hashes. Reproduce from the root after `pnpm install --frozen-lockfile` and installing Playwright Chromium:

```sh
node artifacts/DES-05/capture.mjs pocket-quest-log pocket-quest-log-selected
git diff --check
```

The capture uses pinned Karla and Barlow fonts. Both 390 × 844 states retain the situation, question and A/B/C order. The default has no selection and a disabled check; the selected state shows A and enables checking without correctness feedback. The situation slip and step markers support the journal direction. Vertical space remains the principal readability cost. Responsive variants belong to DES-09.

DES05-R1 (S2) concerned the broad heading in historical native selected frame 78:570. Its native-only closure condition is superseded. The repository selected source and browser capture provide the typography evidence for independent recheck. DES05-R2 (S3) inventory was previously verified. The independent disposition is recorded below. Runtime accessibility and learner preference remain unverified.

### Independent repository recheck

Reviewer `/root` independently passed revision `aec8b819a71c048ed3cd0493b46955b1b9d26d65`. The reviewer inspected the selected capture, reproduced both browser captures byte-identically with the documented arguments, and verified the source, fixture, choice order, states and historical record.

| Finding | Disposition | Independent evidence |
| --- | --- | --- |
| DES05-R1 (S2) | Closed for repository acceptance | DES-12 supersedes the native-only closure condition. The selected repository SVG and Chromium capture show the intended condensed heading. The historical native export remains unchanged. |
| DES05-R2 (S3) | Closed | The reviewer verified the source and capture inventory and historical native export provenance. |

The packet-only commit following the reviewed revision records this result. Learner preference, qualified Malay editing and runtime accessibility remain unverified.
