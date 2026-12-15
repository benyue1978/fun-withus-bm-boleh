# DES-08 — Jalan Kata correction packet

**Status: portable corrections prepared, native acceptance blocked.** Issue [#8](https://github.com/benyue1978/fun-withus-bm-boleh/issues/8) requires a fresh synced Figma reopen and corrected native exports. Neither is established by the files here. The independent visual reviewer can inspect the proposed corrections now. Keep DES-08 blocked until the shared source and native exports are verified.

## Inputs and source identity

- DES-03 accepted PR [#55](https://github.com/benyue1978/fun-withus-bm-boleh/pull/55), merge `52d0d1872dfa1e110ce5e472f41c2cf375e1ba0b`. The [source inspection](../DES-03/source-inspection.json) and [export manifest](../DES-03/editor-export-manifest.json) record the 2026-12-15 observation of page `35:119`, 42 numbered frames/annotations, 10 local components and 53 top-level items including the comparison board. This is the previous inspection, before any DES-08 native corrections.
- ARC-05 accepted PR [#39](https://github.com/benyue1978/fun-withus-bm-boleh/pull/39), merge `f06f98c09303ceb1b7604114a5c4f28461a55efa`. [review-v1](../../docs/architecture/review-v1.md) Git blob `5e725c412b4c154f6739ba535dd1fa2ebc44823b`, SHA-256 `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` supplies the pack-local release and review time rules. Its first release date is a fixture, not a committed launch date.
- [Page 02](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119) is the intended shared source. The [current review log](../../docs/planning/05-review-protocol-and-log.md#11-jalan-kata-current-design-review--2026-12-06) records the original findings.

## Changed-frame inventory

The links identify **original** Figma nodes. Each dated SVG is an editable portable reconstruction of the affected state. Each PNG is a local render of that SVG. Neither is a native Figma export or proof of a synced change. The [manifest](manifest.json) pins before/after hashes and dimensions.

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
git diff --check
```

The generator writes SVGs containing editable text and shapes and renders their supported primitives at 2× with the pinned Barlow Condensed and Karla fonts before downsampling. The checker verifies before/after hashes, image dimensions, text bounds and pairwise text-box separation, scoped labels, header spacing and the Kuala Lumpur release boundary. These checks cover the portable studies. They cannot establish Figma geometry, native interaction, accessibility behavior or cloud persistence.

## Native handoff and blocked evidence

The Figma MCP Starter call allowance was exhausted and native UI control timed out during the attempted continuation. No fresh-session native correction, sync confirmation, new Figma node IDs or native export is claimed here. The previously observed source page and frame IDs remain the provenance anchors. No shared-source edits were made for this packet.

When native access is available, apply the changes to the seven original frames where possible. Use the SVGs as editable layout references and preserve native text, shapes and component instances. Set the two unselected hint buttons to the disabled component and keep the selected-answer state enabled. Connect View route to the route in the later prototype work. Check that both desktop headers have separate brand and navigation bounds.

Wait for sync, reopen Page 02 in a fresh authenticated session, and record the sync indicator, page ID, frame count and each changed node ID. If frames were replaced, record old → new IDs and update the handoff inventory. Export the seven corrected frames at 1× PNG into a new dated directory, record exact source IDs and hashes, and have an independent visual reviewer inspect the native exports against the before images. Resolve findings and record the exact reviewed revision before accepting #8. DES-09–11 and runtime, accessibility, editorial and learner validation remain separate work.

## Independent disposition at f1e2a9c2171cdb1e811fac8a39d981b185f374bf

Independent visual and journey reviewer: BLOCKED. Portable vector hashes, geometry, labels, header spacing and release boundary passed the checker and visual inspection. DES08-N1 (S2) remains open: fresh native cloud sync, corrected frame IDs and dated native exports are missing. The portable packet is not native acceptance. Apply the corrections in Figma, capture and independently recheck the synced native frames before closing this finding.
