# LIB-01 · Learner Pocket

Issue [#201](https://github.com/benyue1978/fun-withus-bm-boleh/issues/201) adds a Pocket destination to the learner navigation. It reads the local saved-target journal, resolves the exact saved content version and linked highlight against the verified learner projection, and shows the form, gloss and story sentence. Revisit opens that story at the saved target. Undo uses the existing journaled unsave action and supports retry, including a warning for memory-only writes. A missing version, link, graph relationship or checksum leaves a removable historical record visible without substituting current content.

## Evidence

- Base revision `836ff98e42c531f09261ec68aaec3204ec52b9`
- Internal candidate pack SHA256 `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22`
- `src/components/LearnerPocket.tsx`, `src/components/JourneyEditionSpark.tsx` and `src/App.tsx` implement the destination and exact-target handoff. New saves pin the learner projection checksum as well as the version and highlight IDs. Legacy saves without a checksum remain visible and removable, and never resolve to current content. Progress export v1.4 preserves mixed pinned and legacy records; v1.0–1.3 remain readable under their original strict contracts.
- `tests/browser/learner-pocket.spec.ts` exercises the configured production candidate, save → Pocket → revisit → offline reload → undo, legacy and same-ID/different-checksum records, unavailable bundle access and undo, a storage failure and retry, native v1.4 export/import, keyboard focus, overflow and DOM/text/accessibility-tree checks at 320, 390, 768 and 1440 CSS px.
- `tests/learner-pocket.test.ts` checks exact resolution and rejects stale versions, missing links, invalid checksums and broken graph relationships.
- The [v1.4 JSON Schema](../../src/domain/progress-export.v1.4.schema.json) is used by the runtime structural validator. The [progress format guide](../../docs/architecture/progress-export.md) describes all versions and compatibility. Schema tests cover invalid checksums, missing collections and unknown fields.
- [Captures](captures/) show empty Pocket at all four widths and a real saved entry at 390 and 1440 px. Hashes are in [SHA256SUMS](SHA256SUMS).

## Reproduce

```sh
LIB01_CAPTURE=1 pnpm exec playwright test tests/browser/learner-pocket.spec.ts --workers=2
pnpm exec vitest run tests/learner-pocket.test.ts tests/progress-transfer.test.ts tests/spark-reading.test.tsx
pnpm exec eslint tests/learner-pocket.test.ts tests/browser/learner-pocket.spec.ts
pnpm typecheck
pnpm lint
pnpm unit
pnpm content-audit
pnpm build
shasum -a 256 -c artifacts/LIB-01/SHA256SUMS
```

Capture is opt-in. Browser tests use Chromium and a fixed clock. The focused browser run passed 9/9. Focused tests cover checksum binding and strict v1.4 validation. The full unit run passed 106 Vitest and 48 Node tests. Lint, typecheck, content audit and build passed. Vite reports its existing large-chunk warning. The accessibility checks use the browser accessibility tree and keyboard; a real screen-reader session remains outside this evidence. The offline test assumes the verified service worker has already installed. Historical versions absent from the current projection remain unavailable until that exact content is available. When the story bundle fails to load, Pocket still reads local saved records and permits undo. A retry can restore context once the verified bundle is available. No historical checksum is inferred for older records.
