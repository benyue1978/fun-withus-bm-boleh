# VIS-01 independent review

Reviewer /root/game_synthesis_author reviewed 1fd6b2c54211bb3eefd2c24e33ce6531a887727d against issue #293.

## Findings

- V01-F1, S2, open. The browser tests exercise first-use only, and programmatically focus Start before pressing Enter. They do not demonstrate Tab order, return focus or the changed temporal states. The unit tests cover a synthetic resumed action and completion, but do not establish browser behavior for revised content, unavailable stops or offline recovery. Add representative keyboard traversal and state/recovery evidence, including return focus and disabled actions.
- V01-F2, S3, open. The design document says unavailable stops retain text labels. The route-line markup renders Current and Complete only, leaving upcoming and unavailable stops without a status. Add explicit status text for the applicable stops or reconcile the design claim and accessible presentation.

## Checks

Rendered and inspected all three SVG studies. The chosen Street atlas matches the shipped SVG byte for byte. Inspected entry captures at 320, 390, 768 and 1440 pixels. The layout remains legible at these widths and the decorative artwork is hidden from assistive technology. At 768 the artwork crops at the edges as expected from object-fit cover.

`CI=1 pnpm exec playwright test mission-scene.spec.ts --workers 4` passed four tests. `pnpm exec vitest run tests/journey-overview.test.tsx` passed four tests. `git diff --check 1fd6b2c^ 1fd6b2c` passed. The SVGs are self-contained, with local fonts used for live text. The review does not establish screen-reader usability or offline behavior for the new presentation.

## Independent recheck

Reviewed 49dabccec49e0ee6c6d2f80f5a13d5d777ca0657.

- V01-F1, S2, verified for the scoped entry journey. The responsive browser tests now traverse with Tab to Start, activate with Enter, and a separate test checks return focus, persisted hint state and offline reload/resume. Unit tests cover revised, unavailable and upcoming states, disabled unavailable action and completion. The browser run exercises the offline shell with a configured local candidate.
- V01-F2, S3, verified. Route stops now expose their status in text, including upcoming and unavailable. An unavailable current action is disabled and labeled Content unavailable.
- `CI=1 pnpm exec playwright test mission-scene.spec.ts --workers 4` passed 5 tests. `pnpm exec vitest run tests/journey-overview.test.tsx` passed 5 tests. `git diff --check 49dabcc^ 49dabcc` passed. Inspected the updated four captures. The 320px capture includes an offline-ready notice and the narrow route labels sit close together. Screen-reader usability remains unverified.
