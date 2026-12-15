# ACC-01 · Core journey accessibility pass sheet

[Issue #133](https://github.com/benyue1978/fun-withus-bm-boleh/issues/133) covers the implemented learner shell, puzzle, Spark and due-review flows. This is a synthetic, local implementation audit, not a claim of full WCAG conformance or a substitute for testing with assistive technology and learners.

## Method and evidence

The baseline was `97de7feffed39d94600e466094ea089c90429507`. The content-only additions through `d34b49f602178400be08dfca00a0fd5bb335fcc9` did not change learner UI. The baseline observations and representative screenshots are in [baseline-observations.json](baseline-observations.json) and [baseline-captures](baseline-captures/). The current observations, captures and contrast report below describe the PACK candidate identified in the final verification section.

Run from the repository root with dependencies and Chromium installed.

```sh
pnpm exec vite --host 127.0.0.1 --port 4198 --strictPort
# In a second terminal
node artifacts/ACC-01/audit.mjs
node artifacts/ACC-01/summarize.mjs
node artifacts/ACC-01/zoom.mjs
```

Set `ACC_BASE_URL` to use another server. The audit uses Playwright Chromium, a fixed clock, clean browser contexts, reduced-motion preference and synthetic fixtures. It samples 320, 390, 768 and 1440 CSS px, including the Today and archive views, puzzle selection, hints, rejection/retry and acceptance, all five steps, Spark save/undo, due review, offline defer, comparison, feedback and empty queue. At 320 and 1440 it writes [screenshots](captures/). A separate script uses a temporary Chromium extension and `chrome.tabs.setZoom` to exercise actual 200% browser zoom in a 640px window. The extension and browser profile are removed afterward. The [observations](observations.json) contain measured bounds, computed styles, focus and live regions. Chromium's accessibility tree is sampled at 320px. The [contrast CSV](contrast.csv) records each sampled state and pair without rounding. The script overwrites the current evidence.

### Keyboard and status

Tab reaches the wordmark, navigation and form controls. Space selects a radio, the next Tab reaches Check answer, and the hint, retry, continue and exit actions are keyboard-operable. Focus moves to feedback and review headings on the tested transitions. The radio checkpoint temporarily disables its fieldset and Chromium drops focus to the document body after selection. This is tracked below. The scripted path uses direct focus/clicks for some actions and therefore does not establish a complete keyboard-only traversal.

Hint and save/undo announcements use status/live regions, and review defer/empty/feedback messages expose status. Inspect the `ax` entries for computed accessible roles and live properties. No physical screen reader was run, so speech timing and platform-specific behavior remain unverified. Reduced motion is emulated and computed durations are recorded. The stylesheet uses 0.01ms durations for the general reduced-motion override and disables motion in component overrides.

### Size and contrast

The project target is 44 × 44 CSS px. The measurement uses the enclosing label for radio targets. Inline Spark glossary text is an inline target and has the WCAG 2.2 SC 2.5.8 inline exception. The 44px project target is stricter than SC 2.5.8's 24px minimum and is also the enhanced SC 2.5.5 target. Disabled controls are excluded from active target checks.

For [SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), normal text needs 4.5:1 and large text 3:1. Large means at least 24 CSS px regular or 18.666666666666668 CSS px bold. Inactive controls, purely decorative text and logos have criterion exceptions. The script conservatively includes logo text and excludes disabled text from pass/fail. For [SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), necessary visual information identifying controls, states and graphics needs 3:1 against adjacent colors. Inactive controls and unmodified user-agent appearances are excepted. The CSV includes border pairs for inspection, including decorative or redundant boundaries and disabled indicators that do not independently establish failure. The current-state dot, selected choice, navigation underline and focus outlines are examined alongside their text or state labels. The decorative brand mark is hidden from assistive technology.

The calculation composites solid ancestor backgrounds over white, converts sRGB to relative luminance and uses (lighter + 0.05) / (darker + 0.05). The script compares full-precision results. It does not model images, gradients, overlapping elements, forced colors or all pseudo-elements. The route line uses the same route color as the dots. Focus outline and border comparisons use the measured adjacent background. Review the raw measurements for applicability. The browser-zoom check verifies the viewport, device pixel ratio, media query and scroll width. Physical assistive technology remains a manual verification item.

### Baseline findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| ACC01-R1 | S2 | At 320px the feedback states have scroll width 343px, and at 390px 441px. Review also overflows. A CSS zoom simulation also showed header overflow. Actual browser zoom is checked separately after the fix. See baseline observations and captures. | PACK-01 adds header wrapping at ≤480px. Fixed in candidate f2cc3da, retested at c11a657; independently recheck before closure. |
| ACC01-R2 | S3 | Today’s Review due words button measures 153.734375 × 31.5px, below the project target. | PACK-01 sets mission button minimum dimensions to 44px. Fixed in candidate f2cc3da, retested at c11a657; independently recheck before closure. |
| ACC01-R3 | S3 | In `src/components/SituationPuzzle.tsx`, selecting a puzzle radio via Space briefly disables its fieldset during the persisted checkpoint and focus falls to body. Open `/learn/puzzle` on a fresh synthetic route, focus the second radio, press Space, wait for saving, and inspect `document.activeElement`. The next Tab reaches Check answer, while arrow navigation needs refocus. | Open S3. Reported for shared UI follow-up. No shared UI edits are included here. The next Tab still reaches Check answer. Owner is the client accessibility implementer for FIX-01 triage. PACK-01 fixed the analogous WordFormMeaning fieldset behavior. FIX-01 can decide whether to apply that approach to SituationPuzzle, preserving focus without stealing it after navigation. |

S1 denotes a core journey blocker, S2 a substantial barrier, S3 a limited usability issue and S4 a minor observation. No S1 or S4 finding was observed in this bounded pass. Findings require independent recheck before closure.

## Final verification

The tested source is PACK-01 candidate `c11a65783aca94b0d599d3e0bb87313ece144b69`, based on main `d34b49f602178400be08dfca00a0fd5bb335fcc9`. The visual fixes originated at `f2cc3da00783f68b4b8162ba1b5376c38e4d4037`. The follow-up adds the production entry guard and leaves the learner components and styles unchanged. The audit uses the development synthetic route, which the guard continues to allow. This report depends on that candidate's integration. The ACC change itself contains evidence and scripts only.

- `node artifacts/ACC-01/audit.mjs` recorded 68 states. No sampled text contrast failures or horizontal overflows remained. All enabled non-inline targets met the 44 × 44px project target. The inline Spark glossary remains exempt.
- `node artifacts/ACC-01/summarize.mjs` generated the full-precision [contrast report](contrast.csv). For example, route on canvas is 5.514886681920768:1, route on surface is 5.891172036793501:1, and selected ink on sun is 8.934231348812183:1. Focus on a radio has a 5.891172036793501:1 outline against its adjacent surface. The selected border against canvas is 12.978383208566811:1. Disabled borders are excluded from meaningful-state requirements.
- `node artifacts/ACC-01/zoom.mjs` verified actual Chromium 200% zoom with outer width 640, inner width 320, device pixel ratio 2 and scroll width 320 on Today and rejected feedback. See [zoom observations](zoom-observations.json) and the zoom screenshots.
- `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit` and `pnpm build` passed locally on the candidate. Unit reported 95 Vitest tests plus the Node test suites. The build emitted an existing chunk-size warning. Required browser-smoke and aggregate checks are supplied by the PR CI; the local audit uses port 4198 to avoid the shared smoke ports.
- R1 and R2 have passing candidate rechecks recorded here and await independent review. R3 remains open at S3. No claim of screen-reader speech verification or full WCAG conformance is made.
