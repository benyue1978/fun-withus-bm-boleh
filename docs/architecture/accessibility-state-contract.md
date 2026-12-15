# Accessibility state and responsive contract

ARC-06 specifies proposed Jalan Kata behavior for implementation and review. It is a portable design contract. Runtime evidence belongs to ACC-01 and visual evidence to DES-09. No browser, Figma, assistive technology or learner test is claimed here.

## Sources and scope

Issue [#51](https://github.com/benyue1978/fun-withus-bm-boleh/issues/51) depends on DES-01, merge `1ccd538`. The pinned base is `16f998fa00e176ea6b8b6268cb1548985fdb0161`.

| Source | Git blob | SHA-256 |
| --- | --- | --- |
| [Journey](../design/UX_REDESIGN_AND_LEARNER_JOURNEY.md) | `a7e6067a66a03f8cef98dae086055dfe6e4d62e4` | `3976f99900d21cd07233506676351062b98feea5e06e22c140a3df220f5ffaa5` |
| [Tokens](../design/ui-design-tokens.json) | `2a2f94349786ddc94b969cd1630855895daef4bf` | `5bacdb8e1f0dcdcc32c10c6f0c58b9619e815d22f76e6f9f726613912a614190` |

[WCAG 2.2 SC 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum) requires 4.5:1 for text and images of text, or 3:1 for large-scale text. Large means at least 18 pt (24 CSS px) regular or 14 pt (18⅔ CSS px) bold. Inactive controls, purely decorative or invisible text, text in pictures with significant other visual content, and logotypes have the criterion's exceptions. A 700 weight is treated as bold for this proposed check. [SC 1.4.11](https://www.w3.org/TR/WCAG22/#non-text-contrast) requires 3:1 against adjacent colors for visual information needed to identify controls and states or understand graphics. Inactive controls and unmodified user-agent appearance are excepted; graphical objects whose particular presentation is essential are excepted. A decorative border is exempt only when it is unnecessary to identify the control or state. Evaluate each required adjacent edge in the rendered state.

The W3C Recommendation dated 12 December 2024 was consulted on 15 December 2026. The W3C explanations for [text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) clarify the thresholds. Compare unrounded ratios. The [contrast report](../../artifacts/ARC-06/contrast-report.md) and [generator](../../artifacts/ARC-06/contrast.py) cover proposed opaque token combinations, including deliberately unsafe alternatives. Run `python3 artifacts/ARC-06/contrast.py` from the repository root. The script linearizes sRGB channels at 0.04045, calculates relative luminance and divides the lighter value plus 0.05 by the darker value plus 0.05. Its result uses full floating-point representation. Actual CSS opacity, overlays, font sizes, focus adjacency and any other rendered pairs need a fresh check.

## Responsive matrix

All widths are CSS viewport px. Preserve source and focus order across layout changes. Use fluid text and wrapping, logical reading order, 44×44 px minimum interactive hit areas and a 48 px design target. At 200% browser zoom, check the full path and all controls with no clipping, hidden status or loss of action. Check reflow at 320 CSS px equivalent and account for safe-area insets and sticky regions.

| Width | Layout and scrolling | Check |
| --- | --- | --- |
| 320 | Single column, route summary above task; wrap labels and choices; content scrolls vertically. | Puzzle, both hints, feedback, Spark save and error, keyboard focus and all targets. |
| 390 | Single column with comfortable spacing; avoid fixed-height answer rows. | Today, Puzzle and Review, navigation and retry; no sticky control covers focused content. |
| 768 | Use a wider reading column; stack supplementary route content if space is insufficient. | Logical focus order and reflow on rotation, long labels and status messages. |
| 1440 | Compact wayfinding may sit beside the task; constrain reading measure. | Today and Review header separation, keyboard traversal from navigation to task and back. |

## State and journey matrix

Each row applies at every width. Use semantic controls and visible focus. Text and shape communicate status alongside color. Announce changes once with a suitable status region, and move focus deliberately when navigation changes the page. Do not announce a countdown every second. With reduced motion enabled, replace route travel, feedback entrance and scrolling animation with immediate state changes. Keep all status text and focus cues visible. Test keyboard-only operation with Tab, Shift+Tab, arrow keys for grouped choices, and Enter/Space for controls. Ensure focus never disappears behind sticky navigation.

| State or transition | Keyboard and focus | Screen-reader status and reduced motion |
| --- | --- | --- |
| Static relationships | Navigate Today, Route, Review and Pocket in reading order. Route stops link only to released editions. | Name edition, step, Spark and review relationships with headings and meaningful labels. Route geometry is decorative when labels convey the same information. |
| Pre-release / upcoming | Tab to See the route; future stops have no activation. | State start date and unavailable status. Release transition updates text without animation. |
| Today / returning | Start today or continue; separate route to oldest incomplete edition. | Announce current edition, date, completion and due count. Focus destination heading on navigation. |
| Puzzle / selection | Native grouped choices support keyboard selection; submit disabled until selected. Focus remains on selection. | Expose group question, position of five and selected state. Show check plus text or border. Do not reveal correctness before submission. |
| Hint 1 / hint 2 | Toggle each available hint; preserve choice and return focus to trigger on close. | Expose expanded state and hint level. Revealed text is readable without motion. |
| Incorrect / retry | Reach explanation and retry; restore focus to the question or choice on retry. | Announce incorrect and the explanation, including hinted status when applicable. Use text and icon with sufficient contrast. |
| Correct / Spark | Continue to story, navigate highlights and save or undo. | Announce correct, target explanation and saved status only after confirmed write. No automatic scrolling animation. |
| Save pending / failure | Preserve selection, provide Retry and exit. | Distinguish journaled recovery from memory-only loss on close; announce retry outcome. Do not imply saved before acknowledgement. |
| Edition complete | Back to Today or choose Review; no forced review. | State completion and actual saved count, next review timing where available. |
| Review due / defer | Answer or defer; one item at a time. | Name position, local due time and result. Deferral preserves the original schedule; announce next availability. |
| Review empty | Today and Pocket remain reachable. | State no items due. Single-item completion reaches empty; Day 09 five-item fixture leaves four after first answer. |
| Route / catch-up | Open any released incomplete edition. | Label completed, current and upcoming states. Focus returns to the originating stop on return where possible. |
| Research consent / export / withdrawal | Explicit choice, separate research export and progress export, accessible deletion/retry. | Explain consent scope, local storage and retention; announce locked, deletion pending or complete. No capture after refusal. |
| Offline / recovery | Cached tasks remain usable; retry pending writes without network. | Announce offline and persistence state. Journaled actions recover after reload; memory-only actions may be lost. |

## Accessible fixture relationships

The DES-01 fixture uses Day 08 and the bungkus target. Preserve these relationships in headings, groups, labels and contextual navigation. The IDs below are data references. Expose meaningful learner-facing names such as “Day 08 · Kopitiam” and the visible question or target name. Keep IDs out of spoken labels unless they are meaningful to learners.

| Relationship | Accessible presentation and focus |
| --- | --- |
| Edition `edition-08` → Puzzle `edition-08-puzzle-01` → Step `edition-08-puzzle-01-step-01` | Name the edition and puzzle heading, then group the question and options under the step position. Start moves focus to the puzzle heading. Selection stays in the group. |
| Edition `edition-08` → Spark `spark-08` → Highlight `highlight-08-01` → Target `lex-bm-bungkus-001` | Spark is a sibling of Puzzle under Edition. Continue moves focus to the story heading. Give the highlight a readable name and an associated gloss/save control. Preserve reading order and return focus to the highlight trigger after closing its detail. |
| ReviewPrompt `review-08-01` → Target `lex-bm-bungkus-001` | Name the new-context question and review position. Reveal target explanation after submission. Move focus to the feedback heading or announce the result once. |
| Attempt → selected AnswerVariant → Step `edition-08-puzzle-01-step-01` | Attempt records the selected variant, outcome and time. Identify the selected answer and feedback in the step context. A/B/C are fixture choice labels, with stable variant IDs assigned by content; no separate AnswerEvent is defined. |
| SavedTarget → Target `lex-bm-bungkus-001` | Name the saved expression and its source context. Announce confirmed save/undo or pending failure. Keep focus on the initiating control. |
| ReviewEvent → ReviewSchedule → ReviewPrompt `review-08-01` | Present review history with prompt context, outcome and local date/time. Keep schedule and event distinct. Return focus to the originating review control or the next queue heading after completion. |

The fixture's content relationships and learner-state records remain separate. Avoid making every diagram edge a tab stop. Use interactive controls only where a learner can act, and expose relationships through semantic grouping and descriptive names.

## Time and process vectors

| Vector | Required outcome |
| --- | --- |
| Before pack release | Show start date and route only. No Puzzle CTA. |
| Pack midnight, before and at boundary | Before boundary retain prior edition; at boundary show next Day N in pack timezone. Announce changed state once when relevant. |
| Day 09 / 05:00 MYT | Show five due items oldest first, with Day 08 transfer first. Distinguish edition label from profile-local review date. |
| Profile timezone changes | Keep existing UTC due instant, format in new zone and preserve focus; label zone explicitly. |
| Defer at 17:00 / 20:00 | Return at 20:00 same local date / 05:00 next local date respectively. Preserve stage. |
| Day 30 complete with earlier work | Keep oldest incomplete route and Day 30 visible; pack complete only when all required editions and Sparks are complete. |
| Offline journal acknowledgement lost | Reconcile by action ID. Only confirmed journal is recoverable on reload; memory-only warning and retry remain available. |
| Process review | Walk released first run → incorrect → retry → correct → Spark → save → complete; repeat with hints, save failure/retry, single due → empty, and returning → archive → catch-up. |

The [journey](../design/UX_REDESIGN_AND_LEARNER_JOURNEY.md) defines fixture relationships and the [portable architecture](../planning/01-portable-architecture.md) defines time and persistence behavior. Keep source IDs separate from view labels.

## Repair and implementation handoff

The contrast report identifies low-contrast label, fill and focus combinations. Use its proposed ink-on-sun, surface-on-route and contrasting outlines where the visual information is necessary. Check both sides of a boundary and every actual background. Route proposed repairs to DES-09 for visual evidence and to ACC-01 for rendered CSS, keyboard, screen-reader, reduced-motion, target-size and zoom verification. Record state, viewport, actual colors, sizes, ratio, exception and evidence revision. Track defects with severity, fix and independent recheck. Static token checks cannot establish runtime conformance.
