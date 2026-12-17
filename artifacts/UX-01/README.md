# UX-01 evidence

Issue #219. The learning entry presents the current lesson, its bound story title, a direct start or resume action, route progress, and review. An optional native disclosure explains the lesson loop.

## Design

[Design directions and decision](../../docs/design/ux-01-learning-entry.md) include the implemented Woven route and the [Reading desk alternative](../../docs/design/ux-01-reading-desk.svg).

[Captures](captures/) show the configured local production build at 320, 390, 768 and 1440 pixels. Guide, archive and empty review captures are included at 390 and 1440. Populated review is covered by existing browser tests and is not pictured here.

## Independent review

- Reviewer `/root/ux_review`, model `gpt-6-luna`, inspected staged tree `6a71d6b17fbe8ce2b01aca34629d3d85a5ff1390`, source, tests, design alternative and screenshots.
- Initial scope concern about first-use guidance and route evidence was resolved by the disclosure and additional captures. Malay title language tagging was added.
- No open S1/S2 findings. Reviewer inspected evidence and did not run tests.

## Verification

- Local `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, and `pnpm build` passed.
- Final `pnpm browser-smoke` passed 149 tests. An earlier run reused a stale local server and failed the neutral-shell service-worker test. A clean rerun passed.
