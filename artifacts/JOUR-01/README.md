# JOUR-01 — Daily route, Archive and catch-up

Issue [#105](https://github.com/benyue1978/fun-withus-bm-boleh/issues/105). The route model derives the current stop, oldest incomplete stop, due count and pack completion from a validated projection and local progress. The pack zone and persisted high-water clock determine release dates. Day 30 remains current after its release, and completion requires five distinct correct steps plus the matching verified story open for every edition.

## Implementation and boundaries

- [Daily journey derivation](../../src/domain/daily-journey.ts) preserves version-bound progress and refuses ambiguous reused version IDs. [Overview](../../src/learner/journey-overview.ts) reads the local repository and observes the high-water clock.
- [App](../../src/App.tsx) connects Today, Archive, selected stops, story and due review. An injected `JourneySource` supplies a validated matching projection and evaluator manifest through `loadBundle`. With a configured source the application root opens the learner journey and `/smoke` retains the neutral shell. The development fallback uses the synthetic pair. No candidate pack is authorized by this task.
- [Player](../../src/components/JourneyEditionPlayer.tsx) connects the four accepted template renderers to pinned checkpoints and review scheduling. [Story](../../src/components/JourneyEditionSpark.tsx) uses verified edition openings. [Review](../../src/components/JourneyDueReview.tsx) uses the local review queue.
- [Overview UI](../../src/components/JourneyOverview.tsx) shows released stops, current and oldest incomplete routes, version history indicators and unavailable content. Complete stops open their linked story. Previous progress remains bound to its original version.
- Accepted inputs include JOUR-00 at `c229d83`, DES-11 at `8f0a4bc`, VS-06 at `9ba8de1` and the four accepted template implementations through `50cf699`. The source and capture hashes below identify this candidate's files.

## Reproduction

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
pnpm browser-smoke
JOUR01_PORT=4198 JOUR01_BASE_URL=http://127.0.0.1:4198 JOUR01_CAPTURE=1 pnpm exec playwright test --config playwright.jour01.config.ts --workers=1
shasum -a 256 -c artifacts/JOUR-01/SHA256SUMS
git diff --check
```

The [time vectors](../../tests/daily-journey.test.ts) cover pack midnight, clock rollback, skipped days, version mismatch, duplicate answers, Day 30 with an older incomplete edition and all 30 complete. The [browser tests](../../tests/browser/daily-journey.spec.ts) cover four widths, keyboard navigation, Archive, resume, all four template entry points, the full oldest-stop catch-up path, offline continuation, future and unknown URLs, and the injected source boundary. Captures show the missed-week route and Archive at 320, 390, 768 and 1440 CSS pixels, plus pre-release and Day 30 states.

The browser runs use synthetic data. Offline continuation is tested after loading the required modules and source. Real assistive-technology sessions, learner validation, qualified language approval and production launch remain separate. Independent review and hosted checks are recorded on the PR.
