# FB-01 · First-lesson scaffolding

Issue #337 adds progressive English support alongside the original Malay hints and rejection feedback for all eight steps in lesson 01. The first hint gives context, the second adds the word count, and a rejection supplies a short model and meaning. Correct-answer scoring, retry, progress and saved attempts are unchanged.

The original English examples were authored for this change using the existing lesson's task and expression. The source is `src/learner/beginner-scaffolds.ts`. This is internal candidate copy pending qualified Malay editorial and public-distribution rights decisions. The resolver binds the exact pack checksum, puzzle and step; other packs use the existing copy. Public authorization requires separate scaffold editorial and rights evidence bound to the source hash, in addition to the existing release gates.

Verification uses `pnpm exec vitest run tests/beginner-scaffolds.test.ts`, `pnpm exec playwright test tests/browser/beginner-scaffolds.spec.ts`, and the synthetic public-release tests. Browser coverage includes hint expansion, rejection, retry, acceptance and the next step at 320, 390, 768 and 1440px. Synthetic authorization tests do not establish actual approval or learner comprehension.
