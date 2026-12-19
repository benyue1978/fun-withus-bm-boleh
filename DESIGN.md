# BM Boleh — Jalan Kata Design System

> **Status:** Implemented visual and interaction baseline. DES-11 and FONT-01 were independently accepted. The illustrated entry and responsive evidence are recorded in [VIS-01](docs/design/VIS-01.md). The product is an adult-friendly, story-rich Malay learning game for English-reading learners. The proposed UI copy is provisional until a qualified Malay editor reviews it.

## Language roles

The interface uses English for navigation, actions, status, instructions and explanations. Learning material uses the language specified by its content metadata. A hint can include a learning-language example when the example is supplied by versioned content and tagged separately. Mark each passage, choice and gloss with its actual language for assistive technology. Titles can have a different language from the story body.

Keep instructional copy in the authoring language and learning examples in content. Never embed Malay phrases in interface components. Bind supplemental copy and title annotations to the exact content revision, and review them when the content changes. Unknown revisions must not reuse annotations from another pack.

## 1. Visual mood

Make language feel like a place the learner can move through. Use the grammar of local wayfinding: connected stops, short route labels, useful signs, and a folded field map. The screen should feel like a lively travel game for adults, with confident color and editorial care. It should never depend on a mascot, novelty emoji, points, streak pressure, or cultural shorthand to feel playful.

The signature visual is a route line that becomes a real interaction: it marks the active edition, joins the challenge to its context, and shows which content is completed, current, due, or still ahead. Use one vivid sun-yellow action surface for the main action. Keep other surfaces calm, offset, and varied by task rather than placing every section inside the same rounded card.

Reference anchors: use the live route/state relationship in [Mini Metro](https://store.steampowered.com/app/287980/Mini_Metro/) as a structural lesson, and the daily-entry plus archive coexistence described by [NYT Games](https://apps.apple.com/us/app/nyt-games-wordle-crossword/id307569751) as a return-flow lesson. Do not copy either product's palette, icons, map, brand, scoring, streaks, or archive/paywall behavior. The specific BM Boleh reference choices and observations live in [VISUAL_REFERENCES.md](docs/design/VISUAL_REFERENCES.md).

## 2. Semantic color tokens

All values are opaque sRGB hex colors. Do not invent per-screen colors. The calculated contrast ratios below use the stated sRGB pairs and are a design check, not a claim of implementation conformance.

| Token | Hex | Role | Contrast evidence |
|---|---|---|---|
| Ink | #112F37 | Main text, dark surface, selected text | 12.978:1 on Canvas; 13.864:1 on Surface |
| Canvas | #EFF7F4 | Main page background | Use Ink or Route text |
| Surface | #FFFDF3 | Reading and answer surface | Use Ink, Route, or Pepper text |
| Route | #246C79 | Active route, links, positive result, selected border | 5.515:1 on Canvas; 6.007:1 white on Route |
| Sun | #F3C94D | Primary action, active destination marker | 8.934:1 Ink on Sun; never put white small text on Sun |
| Pepper | #B74635 | Incorrect state, urgent status, controlled warm accent | 5.226:1 on Surface; 5.329:1 white on Pepper |

Pairings to use by default: Ink on Canvas or Surface; Ink on Sun; Route or Ink on Canvas; white on Route only when needed; Pepper on Surface. State must also be stated in text and/or a distinct shape. Do not use hue alone to communicate correctness or selection. Recalculate every rendered pair when opacity, size, font weight, or surface changes. Aim for WCAG 2.2 AA: text 4.5:1 (large text 3:1), meaningful UI boundaries and state graphics 3:1.

## 3. Type roles and scale

- Display and route headings: Barlow Condensed SemiBold/Bold. Its signage-like proportions support the wayfinding idea. Use for short headings, edition markers, and the wordmark only.
- Body, questions, answer choices, and explanations: Karla Regular/Medium/Bold. Keep it open and readable for Malay diacritics and longer English explanations.
- Do not add a third display or mono font for decoration. Use tabular numerals only when the implementation font supports them.
- Mobile body baseline: 17 px / 25 px; supporting text: 15 px / 22 px; metadata: 13 px / 18 px; question: 25–30 px with line breaks determined by content; page display: 36–44 px. Desktop may scale headings up, not body copy down.
- Use sentence case and left-aligned long copy. Avoid all-caps eyebrows and single-word gradient highlights. Long reading lines should remain comfortably narrow; no paragraph is centered.
- Portable fallback stacks: display: Barlow Condensed, Arial Narrow, sans-serif; body: Karla, Arial, sans-serif. Upstream Google Fonts sources list both families under SIL OFL 1.1 ([Barlow Condensed license](https://github.com/google/fonts/blob/main/ofl/barlowcondensed/OFL.txt), [Karla license](https://github.com/google/fonts/blob/main/ofl/karla/OFL.txt)); exact binary version, checksum, notices, glyph coverage, and rendered fallback are tracked in [the token manifest](docs/design/ui-design-tokens.json) and must be verified before implementation. The manifest alone is authoritative for numeric token values; this document explains their semantic use. If values conflict, the manifest wins and the prose must be corrected.

## 4. Layout and spacing

- Design phone-first. MVP is a responsive web/PWA; CSS px are the canonical design unit. Required review widths: 320, 390, 768, and 1440 CSS px. The 390 px frame is the canonical content fixture; 320 px is the overflow stress case.
- Phone side inset: 18–20 px. Tablet content max width: 680 px for one task, with a deliberate scenario/answer split only when both columns remain readable. Desktop content max width: 1120 px with a 12-column grid; use one dominant task region, not dashboard tiles.
- Base spacing steps: 4, 8, 12, 16, 24, 32, 48, and 64 px. Use 16–24 px between related blocks and 32–48 px between journey sections.
- Shape tokens: control radius 12 px; reading surface radius 16 px; route stop circle 999 px; mission slip uses a 12 px radius with one clipped corner. Use the shape that explains the object, not a universal radius.
- Keep the main action reachable near the bottom of a phone task. Reserve the bottom safe area; never overlap the browser/system inset or bottom navigation. In Puzzle, the submit action takes priority over the bottom nav.
- Use varied geometry by meaning: map stops can be circular, answer controls are wide touch rows, reading is an open page, and a ticket panel can have a clipped corner. Avoid the same radius and shadow on everything.
- No default shadow. Use a thin rule, background shift, outline, or clear spacing before adding elevation. Shadows are for true overlays only.

## 5. Component and interaction states

| Element | Required states | Behavior and copy rule |
|---|---|---|
| Route stop | upcoming, current, completed, due, unavailable-before-release | Name the place/content. Show completion with shape plus label; keep the current released edition reachable. |
| Answer choice | default, keyboard focus, selected, submitted-correct, submitted-incorrect, disabled | Full-row 48 px minimum target; selected state uses border plus check/selected label; do not reveal correctness before submit. |
| Primary action | idle, focus, pressed, submitting, disabled, journaled-pending, memory-only-pending | Use one clear verb and name its result. A journaled pending action can recover after reload; memory-only state cannot. Preserve the answer and explain the limit if local storage cannot confirm the journal. |
| Hint | closed, open level 1, open level 2, exhausted | Optional and non-punitive. State exactly what the hint reveals. |
| Feedback | correct, incorrect, hinted-correct, recoverable error | Plain statement, option-specific explanation, useful next step; use text and icon/shape as well as color. |
| Phrase save | unsaved, saving, saved, failed/retry, undone | Confirm only after local repository acknowledgement; undo is explicit. |
| Review | due, in progress, deferred, empty | One new-context item at a time; show queue position and local due date; defer never erases progress. |
| Network/storage state | online, offline with cached content, journaled pending write, memory-only pending write, retry succeeded | Never claim an unacknowledged write was saved. Explain whether a pending action survives reload; keep retry action and preserve input. |

Content workflow states such as `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` belong to repository authoring/review records and CI/release metadata. The static app has no server-side content backend; these workflow labels, review reports, and reviewer actor IDs are excluded from the learner content projection and client bundle, as well as from learner-facing copy, navigation, badges, accessibility names, DOM, and accessibility tree. Learner-facing states describe the actual experience (`available`, `due`, `saved`, `retry needed`) without exposing editorial or release operations.

Keyboard focus is visible and follows reading order. Screen readers receive the selected option, step position, feedback, save status, and retry outcome. Respect prefers-reduced-motion: transitions may shorten to a state change without movement. Touch targets are at least 44×44 px; design targets are 48 px high.

## 6. Elevation, borders, and shape

Keep task surfaces grounded and tactile: clean paper-like surface against a cool mint field, a route rule with deliberate stops, and a single clipped-corner mission slip where context needs emphasis. Avoid blur, decorative gradient, floating light spots, repeated elevated cards, and ornamental icons. Any drawn map geometry must represent a real destination or relationship.

## 7. Do and do not

**Do:** lead with a specific mission; use real Malay words and scene copy; label Day number separately from calendar date; make answer and feedback hierarchy obvious; make the map respond to actual progress; let users skip older incomplete days; make save/retry state honest; export stable text and content IDs alongside visual assets.

**Do not:** use streaks, fake scores, fake learner counts, heart/lives, leaderboard, locked backlog, generic XP bars, generic three-card hero, default purple/blue gradient, gradient headline, emoji icons, all-caps metadata labels, arrows added only for decoration, uniform card stacks, or motion that does not respond to a learner action. Never copy another product's mascot, logo, exact copy, illustration, or brand system.

## 8. Responsive rules

- 320–430 px: one column; show one task at a time; answer rows and primary action use available width; scrolling is allowed and explicit; no horizontally clipped choice or map stop.
- 431–767 px: retain one task column, increase side gutters only when available space warrants it.
- 768–1023 px: keep task reading width capped; scenario and answers may sit side by side only if answer and explanation line lengths remain intact.
- 1024 px and wider: persistent compact wayfinding may appear; the live challenge remains the focus. Do not turn Today into a metrics dashboard.
- A calendar date may vary with the review profile timezone; the release Day N remains fixed to the pack timezone. Show both labels where they could otherwise conflict.
- MVP scaling follows browser zoom and text reflow; verify at 200% zoom. PWA safe areas use browser viewport and platform safe-area insets. Native iOS/Android is out of MVP scope: before a native port, define CSS px to pt/dp mapping, platform text scaling, safe-area behavior, and new screenshots; do not assume a one-to-one unit conversion.

## 9. Agent prompt and handoff guide

Before implementation, use the exact flow and copy contract in docs/design/UX_REDESIGN_AND_LEARNER_JOURNEY.md and the content IDs/answer model in docs/design/MVP_GAME_UI_CONCEPTS.md. Use the editable repository sources and [design handoff](docs/design/DESIGN_HANDOFF.md) for visual acceptance. Canonical strings, stable IDs, time rules, and behavior live in versioned repository documents and JSON content packs. Figma is optional. The MVP is a static client-side PWA; keep sign-in, account, server-sync, and database UI out of the design unless a later product decision adds them. Runtime and deployment boundaries live in [ARCHITECTURE.md](ARCHITECTURE.md).

Build design tokens as semantic CSS custom properties or the chosen platform's equivalent; do not require Tailwind, React, a proprietary component registry, or a Figma-only runtime. If Tailwind v4 is selected later, map only these semantic tokens and explicitly reset unused defaults. Reuse one implementation of route stop, answer choice, button, progress, feedback, and save state. Keep content and scheduling separate from view components.

Use a two-pass workflow: first review information hierarchy, content IDs, layout, and states; then implement. After implementation, capture 320, 390, 768, and 1440 px views, compare them to the independently accepted repository design sources and reference captures, inspect contrast and focus, and record exact defects/fixes. Recheck the full Today → Puzzle → Feedback → Spark/Save → Review and recovery journey. A screenshot or agent review is not evidence of real learner comprehension or qualified Malay editing.
