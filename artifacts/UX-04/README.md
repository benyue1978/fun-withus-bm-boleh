# UX-04 · Search the reading library

[Issue #325](https://github.com/benyue1978/fun-withus-bm-boleh/issues/325) extends Explore search to completed stories’ Malay text and explicitly linked learner-facing forms and glosses. Search folds accents and compatibility forms and matches all entered terms. Topic filtering remains available. Broken references fail closed, and results retain the pack version and checksum.

Search queries stay in component memory. The reader button includes the story title in its accessible name. The real candidate test covers 60 stories; the browser fixture checks keyboard and offline in-memory search at 390 and 1280 pixels.

```sh
pnpm exec vitest run tests/story-discovery.test.tsx tests/story-search-candidate.test.ts
pnpm exec playwright test tests/browser/story-search.spec.ts
```
