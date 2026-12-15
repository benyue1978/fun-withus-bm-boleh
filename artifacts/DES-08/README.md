# DES-08 — Jalan Kata correction packet

**Status: repository corrections ready for independent recheck.** Issue [#8](https://github.com/benyue1978/fun-withus-bm-boleh/issues/8) and DES-12 establish repository evidence as the acceptance authority. Figma is optional historical context. DES08-N1 remains open until an independent reviewer verifies the source, captures and correction paths at the new revision.

## Inputs and source identity

- DES-03 accepted PR [#55](https://github.com/benyue1978/fun-withus-bm-boleh/pull/55), merge `52d0d1872dfa1e110ce5e472f41c2cf375e1ba0b`. The historical [source inspection](../DES-03/source-inspection.json) and [export manifest](../DES-03/editor-export-manifest.json) record the 2026-12-15 observation of page `35:119`, 42 numbered frames/annotations, 10 local components and 53 top-level items including the comparison board. This is the previous inspection, before any DES-08 native corrections.
- ARC-05 accepted PR [#39](https://github.com/benyue1978/fun-withus-bm-boleh/pull/39), merge `f06f98c09303ceb1b7604114a5c4f28461a55efa`. [review-v1](../../docs/architecture/review-v1.md) Git blob `5e725c412b4c154f6739ba535dd1fa2ebc44823b`, SHA-256 `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` supplies the pack-local release and review time rules. Its first release date is a fixture, not a committed launch date.
- [Page 02](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119) is the intended shared source. The [current review log](../../docs/planning/05-review-protocol-and-log.md#11-jalan-kata-current-design-review--2026-12-06) records the original findings.

## Changed-frame inventory

The links identify historical original Figma nodes. Each dated SVG is the editable repository source for the affected state. The adjacent PNG is a local render. The [browser capture index](browser-2026-12-15/index.json) maps these sources to Chromium captures, viewport and hashes. The [manifest](manifest.json) pins before/after hashes and dimensions. Historical native sync was unverified and is not required for acceptance.

| Original source | Before native export | Proposed correction | Dated portable render |
|---|---|---|---|
| [41:119](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-119) · 01 | [PNG](../DES-03/2026-12-15/41-119.png) | First stop opens 1 Feb 2027 at 00:00 MYT. Separate the two-line heading, date and body. Day 01 also reads 1 Feb. | [SVG](2026-12-15/41-119.svg) · [PNG](2026-12-15/41-119.png) |
| [49:570](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-570) · 36 | [PNG](../DES-03/2026-12-15/49-570.png) | Match the 1 Feb launch date and separate heading from explanation. No playable puzzle before launch. | [SVG](2026-12-15/49-570.svg) · [PNG](2026-12-15/49-570.png) |
| [42:236](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-236) · 08 | [PNG](../DES-03/2026-12-15/42-236.png) | Hint 1 open, no choice selected. Neutral disabled Check answer and choose-an-answer guidance. | [SVG](2026-12-15/42-236.svg) · [PNG](2026-12-15/42-236.png) |
| [42:269](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-269) · 09 | [PNG](../DES-03/2026-12-15/42-269.png) | Hint 2 open, no choice selected. Same disabled action. Selecting an answer enables submission in the eventual interaction. | [SVG](2026-12-15/42-269.svg) · [PNG](2026-12-15/42-269.png) |
| [43:558](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-558) · 24 | [PNG](../DES-03/2026-12-15/43-558.png) | Next review stays 9 Feb at 05:00 MYT. Replace Review now with View route, which opens the route. Back to today remains primary. | [SVG](2026-12-15/43-558.svg) · [PNG](2026-12-15/43-558.png) |
| [44:516](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-516) · 29 | [PNG](../DES-03/2026-12-15/44-516.png) | Move navigation to the right of the brand. The Day 08 example has no reviews due; the next scheduled review is tomorrow. | [SVG](2026-12-15/44-516.svg) · [PNG](2026-12-15/44-516.png) |
| [44:541](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-541) · 30 | [PNG](../DES-03/2026-12-15/44-541.png) | Same separated desktop header, Review active. The due queue remains five at 05:00 on 9 Feb. | [SVG](2026-12-15/44-541.svg) · [PNG](2026-12-15/44-541.png) |

The desktop Today study changes the original five-due summary to no reviews due because its date is 8 Feb and the displayed Day 08 transfer is scheduled for 9 Feb. The study uses a saved target from that day as the example. Copy is provisional. No editorial workflow labels are introduced into the learner screens.

## Reproduce and inspect

Run from the repository root with Python 3, Pillow 11.3.0 and the repository's pinned fonts.

```sh
python3 artifacts/DES-08/generate.py
python3 artifacts/DES-08/check.py
node artifacts/DES-08/capture.mjs
git diff --check
```

The generator writes SVGs containing editable text and shapes and renders their supported primitives at 2× with the pinned Barlow Condensed and Karla fonts before downsampling. The checker verifies before/after hashes, image dimensions, text bounds and pairwise text-box separation, scoped labels, header spacing and the Kuala Lumpur release boundary. These checks cover the portable studies. They cannot establish Figma geometry, native interaction, accessibility behavior or cloud persistence.

## Correction paths and review

The SVGs are editable visual states. The following paths describe the expected behavior for the later interactive prototype. DES-10 owns full journey wiring.

| State | Action or condition | Expected visible result |
|---|---|---|
| Pre-release route / explanation | Open route before 1 Feb 00:00 MYT | First stop date and explanation; no playable puzzle |
| Hint 1 / Hint 2 | No answer selected | Check answer disabled and guidance visible |
| Hint 1 / Hint 2 | Select an answer | Check answer enabled; submission belongs to the selected-answer path |
| Edition complete | View route | Route opens; Back to today remains primary; next review is 9 Feb 05:00 MYT |
| Desktop Today | 8 Feb, next review 9 Feb | No reviews due; brand and navigation have separate bounds |
| Desktop Review | 9 Feb 05:00 MYT | Five due; Review active and header separated |

## Finding disposition

DES08-N1 (S2) originally required native sync and corrected exports. DES-12 supersedes that requirement. The historical review at `f1e2a9c2171cdb1e811fac8a39d981b185f374bf` verified portable hashes, geometry, labels and release boundary and left acceptance blocked. The new repository capture index and source inventory provide evidence for independent recheck. The author has not closed this finding. The reviewer must record the exact new revision, disposition and any further findings before issue acceptance.

The original Figma access attempt exhausted the Starter call allowance and native UI control timed out. No native sync, edits or exports are claimed. DES-09–11 and runtime, accessibility, editorial and learner validation remain separate work.

## Independent recheck

Reviewer `/root/eng04_finish` recorded a scoped PASS at
`143e745760b3cb5d2258891f147f12ff4aee6fb9`. The reviewer ran
`python3 artifacts/DES-08/check.py` and `git diff --check`, verified all seven
source/capture hashes and dimensions against the index and manifest, inspected
the browser captures and source, and measured Chromium text bounds. The static,
time, journey, process and portability lenses support the corrected 1 February
launch, 9 February 05:00 next review, View route, disabled hint actions,
separated desktop headers, and no-due versus five-due states.

The reviewer closed DES08-N1 (S2) under repository authority. Native sync remains
unverified and is optional. The reviewer recorded nonblocking DES08-R3 (S3)
for the hint heading reaching 385.3px in a 390px viewport. Improve its wrap
in DES-09 and independently recheck there. Runtime behavior, assistive-technology
validation and learner preference remain outside this scoped verdict.
