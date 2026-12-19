# #393 final persistence and integration review

Revision: `9938ec56a4782def3454efadc87b7dd23e784e26`. Reviewer: blind_b. I previously authored documentation and the root-affix, reduplication and cross-template browser adaptations. Their independent review belongs to another reviewer.

## Disposition

- RM393-P01 (S3, closed): the current synthetic fixture constructs a 1.6 export directly. It no longer relabels a historical export. Unit and browser transfer tests use the current fixture.
- No open blocking persistence finding. Import rejects non-1.6 files before writes, requires pinned saved-target checksums and current puzzle schema references. The new default database name leaves old storage untouched. Current exports retain attempts, saves, reviews, sessions and edition opens.
- Import recomputes conflicts inside the transaction, preserves pending actions and review chains, rejects stale previews, and keeps the clock high-water mark. Current browser tests retain cross-tab conflicts, offline export/import and explicit legacy-file rejection. In-progress hint and rejected-feedback reload coverage was restored in the adapted puzzle test.
- The active learner runtime binds the current evaluator and content. Offline recovery verifies the worker's current manifest and assets; failed installation preserves the active cache. The checked-in public authorization is null and local candidate builds reject hosted deployment. Public launch remains separately gated.
- QA-01 dependency pins match current files. The refreshed expected report changes only the package and two architecture-document hashes; all other report data matches the prior revision.

## Verification

At the revision above, `pnpm exec vitest run tests/runtime-public.test.ts tests/progress-transfer.test.ts tests/daily-journey.test.ts tests/edition-open.test.ts tests/puzzle-progress.test.ts tests/review-progress.test.ts` passed 6 files and 25 tests. `pnpm exec tsc -b --pretty false` and `git diff --check 1e892197 9938ec56` passed. The focused transfer browser run passed 17 tests on the same persistence code. The follow-up browser adaptations passed their focused tests before the freeze. The full browser suite is verified separately by the root agent.

Review used source inspection and synthetic tests. It establishes neither qualified editorial approval nor public launch authorization.
