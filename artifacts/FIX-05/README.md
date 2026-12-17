# FIX-05 public challenge binding

Issue #269. Base revision c4f34f3. Dependencies GAME-03 #222, BATCH-01 #263 and HOST-02 #261 were identified as accepted in the Issue.

The public build now fingerprints the authored registry and binds it against the authorized projection. Only the explicit routing fields reach the learner bundle. Invalid, duplicate, stale or reordered bindings fail the build. The configured historical path remains supported. No real content or launch is authorized.

## Verification

- `pnpm lint`, `pnpm typecheck`, `pnpm content-audit`, `pnpm build` passed.
- `node --test tests/public-release-build.test.mjs` passed with synthetic authorization, stale registry and production denial checks.
- `pnpm exec vitest run tests/word-challenge-sidecar.test.ts tests/public-word-challenge-binding.test.ts` passed.
- `pnpm exec playwright test tests/browser/public-word-challenges.spec.ts --workers=1` passed both routes using a synthetic authorized production build, including offline reload and answer submission.

The browser fixture runs only in a temporary checkout and uses synthetic authorization records. It does not approve real content. The existing configured build remains unchanged in behavior.

## Review handoff

Independent reviewer to record the reviewed commit and findings across static binding, temporal and offline behavior, learner journey, release process and portability. The author has not independently closed findings.
