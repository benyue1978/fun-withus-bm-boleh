# DES-09 — Responsive and accessibility design study

[Issue #9](https://github.com/benyue1978/fun-withus-bm-boleh/issues/9) depends on accepted DES-08 and ARC-06. This packet adapts the corrected Jalan Kata states into an editable responsive HTML/CSS study. It remains separate from the production app. Independent accessibility/visual review is pending.

## Sources and inputs

- [DES-08 corrections](../DES-08/README.md) and [source inventory](../DES-08/manifest.json), manifest blob `0f88fe8c441f30abc54f4e4a15586abf954e80a6`.
- [ARC-06 state contract](../../docs/architecture/accessibility-state-contract.md), blob `c7d2c896e460c1584bef096f46ca48d4f5d4421e`.
- [Review v1](../../docs/architecture/review-v1.md), blob `5e725c412b4c154f6739ba535dd1fa2ebc44823b`. R18 supplies the non-MYT example and R25 supplies Day 30 with backlog.
- [Day 08 fixture](../DES-02/day-08-fixture.v1.0.0.json), blob `152df7eb73ca261a1e8aa8178993cac655ef52e5`.
- [Token manifest](../../docs/design/ui-design-tokens.json), version 1.0.0, blob `2a2f94349786ddc94b969cd1630855895daef4bf`. The study uses local pinned Barlow Condensed and Karla fonts. CSS contains the rendered token values.

## State and capture matrix

The [capture index](browser-2026-12-15/index.json) maps each state at 320, 390, 768 and 1440 CSS px to its PNG, source hashes, capture hash, viewport and browser version. Captures use a 1× device scale factor and full-page screenshots. The editable sources are [HTML](index.html), [CSS](study.css) and [state definitions](study.js).

| State | Input and expected design |
| --- | --- |
| pre-release / pre-release-detail | Before 1 Feb 2027 00:00 MYT, route only. The date is the DES-08 fixture, with no committed launch date. |
| hint-1 / hint-2 | Day 08, no choice selected. Check answer disabled, with visible guidance. Heading wraps within the reading margin to address DES08-R3. |
| complete | Next review 9 Feb 05:00 MYT. Back to today and View route. |
| today | 8 Feb Day 08, no reviews due before 9 Feb 05:00 MYT. |
| review | 9 Feb 05:00 MYT, five due. |
| zone-due | R18 at 2026-01-04T21:00:00Z, existing due instant displayed as 4 Jan 16:00 America/New_York (UTC−05). The stored instant is unchanged. |
| day-30 | R25 at 2026-01-29T16:00:00Z, Day 30 available alongside oldest incomplete Edition 17. Pack incomplete. |

## Responsive and accessibility evidence

At narrow widths the navigation wraps and the reading column uses the available width with 16px minimum side padding. At desktop widths the reading column is constrained to 640px. Header and content use CSS safe-area insets on the corresponding edges. Desktop Today and Review retain separate header bounds. The capture script checks horizontal overflow and bounds at each width.

Buttons have a minimum 44px height. Keyboard focus uses a visible 3px outline with a 3px offset. The study uses text for state, a visible status region for selection guidance, and a border plus text for the active navigation item. Reduced motion disables transitions and animation. The capture script checks keyboard focus, the status region and reduced-motion media at 320px. A 320px layout is also a reflow proxy for a 640px viewport at 200% zoom. Actual browser zoom, mobile safe-area hardware, screen-reader announcements and runtime interaction require separate testing. The study buttons are visual controls and do not implement the complete journey.

[Contrast results](contrast.json) use the actual CSS foreground/background pairs and unrounded WCAG relative luminance ratios. Text is checked against 4.5:1 and meaningful borders/focus against 3:1. Disabled button text is recorded for information. The study does not establish production accessibility conformance.

## Reproduce

From the repository root, install the pinned dependencies and Playwright Chromium, then run

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
python3 artifacts/DES-09/contrast.py
node artifacts/DES-09/capture.mjs
git diff --check
```

The capture script starts a loopback-only Python HTTP server on port 18765 and stops it on exit. Browser and platform font rasterization can affect image bytes. Recheck visual geometry and source hashes when reproducing on another platform.

## Independent review

The accessibility/visual reviewer must inspect the source and captures at all four widths, verify time vectors, clipping, target and focus dimensions, status and reduced-motion evidence, and check contrast against actual colors. Record exact revision, findings, severity, fixes and independent recheck. DES08-R3 is proposed addressed by the revised question typography and reading margins. The author has not closed it. DES-10 owns complete journey wiring and DES-11 owns the final five-lens review.

## DES09-R1 correction for recheck

The independent review at `ad7dcd8d0add19d7ca320858f341d8987998dd11` found
S2 DES09-R1 because Today and Day 30 showed a generic update card. The
revised source preserves the route track, active stop, review summary, mission
and primary action at all four widths. Day 30 remains open alongside the
separate Edition 17 catch-up action. The capture script now checks the route,
mission and catch-up controls in addition to bounds. The refreshed captures
are ready for independent recheck. DES09-R1 remains open until that recheck.

## DES09-R2 correction for recheck

The independent recheck confirmed DES09-R1's route and mission correction.
DES09-R2 (S2) identified generic pre-release and review compositions. The
pre-release states now show unavailable route stops and the opening time
without a playable action. Both due-review states show the transfer prompt,
queue position, answer options, disabled check, reason and defer action.
The non-MYT example uses R18's unchanged UTC due instant and New York label;
its single-item queue is an independent design fixture. Capture assertions
cover these controls at every width. DES09-R2 remains open for independent
recheck of the refreshed source and captures.

## Independent recheck

Reviewer `/root` recorded a scoped PASS at
`7bf9e2c28551b070fa3db38e5797eb7f1fb3f947`. The reviewer inspected pre-release,
Today, Day 30, non-MYT review and desktop captures. DES09-R1 and DES09-R2
(S2) were verified corrected. The R18 UTC/zone and queue evidence was coherent.
The prior DES08-R3 (S3) heading margin was addressed by the responsive
question typography and reading margins. Real assistive-technology, platform
safe-area and browser zoom testing remain unverified. This verdict covers the
design study only.
