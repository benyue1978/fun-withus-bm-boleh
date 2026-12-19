# UI-05 · Lesson theme language and context

Issue #424 addresses shared puzzle prompts that were displayed as the current “Situation” on every step and marked with the English authoring language. In candidate 1.3.4, 56 shared prompts are Malay themes and four capstone prompts are English instructions. Step-specific questions and interaction context remain unchanged.

The [metadata generator](../../scripts/puzzle-scene-metadata.mjs) verifies the candidate manifest and pack. It binds each annotation to the exact candidate checksum, puzzle ID and prompt text. Unknown or changed text receives a neutral “Lesson context” label and an unknown language attribute. A new candidate requires review and regeneration of the annotations. No translations, scoring changes or content approvals are introduced.

Run `node scripts/puzzle-scene-metadata.mjs --check` and `pnpm exec vitest run tests/puzzle-scene.test.tsx`. The [responsive evidence](captures/manifest.json) covers the four templates and an English capstone at 320, 390, 768 and 1440 CSS pixels. The manifest records the source hashes and capture command. Browser checks also advance to the next step and verify the shared label remains stable.

Native screen-reader speech and the suitability of individual themes for learners still require qualified human validation. The label does not certify that each theme is semantically related to each step.

The capture source hashes are verified against historical merge revision `a7f7185`. The recorded images describe that revision, and later interface changes require their own evidence.

## Test isolation

The smoke browser server builds into its own cache directory. This prevents a simultaneous normal `pnpm build` from replacing its neutral-shell assets with the local learner build. The isolation was added after a concurrent build produced six browser failures. A clean full browser rerun passed before the isolation change, and the affected tests are rerun with a concurrent normal build afterward.
