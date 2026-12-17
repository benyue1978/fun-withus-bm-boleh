# UX-02 story discovery

Issue #223 adds Explore to learning navigation. Search matches story titles and topic labels. Topics use authored arc titles from the gated source pack, embedded in build metadata and linked by edition arc ID. Missing titles produce no topic label. Only completed lessons appear. Reading uses the existing verified Spark and Pocket flow, with the selected content version and checksum checked on opening.

The page supports empty search, no completed lessons, offline cached content and load failure with retry. Saved phrases remain accessible during failure.

## Verification

- `pnpm typecheck`, `pnpm lint`, `pnpm build` passed.
- `pnpm exec vitest run tests/story-discovery.test.tsx` passed three tests.
- `pnpm exec playwright test tests/browser/story-discovery.spec.ts --workers=2` passed four viewport keyboard journeys.
- [Captures](captures/) show the empty library at 320, 390, 768 and 1440 pixels using the development synthetic pack. Existing STORY-01 tests cover the reading and saving interaction.

Independent visual review remains pending. The build reports the existing large-chunk warning.
