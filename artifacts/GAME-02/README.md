# GAME-02 evidence

Issue #221. Implementation revision `ff3abc41196f703956b16f685fffba5e23a52d8d`.

The reusable reduplication adapter binds a word-form edition to the shared durable journey controller. The synthetic test edition covers five full-reduplication contexts with two accepted paraphrases per step. Source claims and sentence locators are recorded in the schema fixture. These examples are test material and are not a public content release. Qualified Malay review and rights clearance remain pending.

## Verification

- `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, and `pnpm build` passed.
- `pnpm exec playwright test tests/browser/reduplication.spec.ts --workers=1` passed 2 tests.
- `pnpm browser-smoke` passed 153 tests.
- Focused browser coverage includes keyboard selection, hints, rejection, retry, reload, offline continuation, fail-closed binding and widths 320, 390, 768 and 1440.

Independent review remains pending.

## Binding fix verification

Revision `19913831ae520db80913711cd2648912fb16a0c3` requires a separately
pinned authored descriptor for each challenge kind. Focused tests reject a
valid root/affix pack as reduplication and mismatched checksum, target order,
form and edition. Descriptor generation uses the synthetic source evidence
in `tests/browser/fixtures/build-word-challenge-descriptors.mjs`.

After the fix, lint, typecheck, unit, content-audit and build passed.
The focused browser suite passed 5 tests and browser-smoke passed 154 tests.
Independent recheck remains pending.
