# FB-04 independent review

Issue #340. Reviewer role host_final_review, independent of author. Reviewed 5f361cbaaa102a801b5cb7be5c64aeb29099ad36.

## Findings

S3, synthesis group label. The pinned 60-lesson pack has 56 arc-bound lessons and four synthesis editions with null arcId. These appear under Other lessons. They remain accessible in order with correct progress. A Synthesis label for explicitly identified synthesis editions could improve scanning if that metadata is carried through. The fallback is safe and this finding is nonblocking.

## Verification

- Inspected the pack: 60 editions, eight contiguous arcs, four null arc IDs, no repeated arc blocks. Arc titles come from the pack metadata.
- The missing-topic/unavailable fixture exercises fallback and disabled actions. Group tests cover complete, in-progress and untouched stops and callbacks.
- `pnpm exec vitest run tests/journey-overview.test.tsx` passed 7 tests.
- `pnpm exec playwright test tests/browser/archive-groups.spec.ts` passed at 320, 390, 768 and 1440px. Tests cover keyboard disclosure, current group, offline refresh and resumed hint state.

Native details/summary provides expanded semantics. Archive route and existing version-bound progress actions are preserved. Screen-reader speech was not verified. Full CI remains required.

## S3 recheck

Resolved at ab5cb6fbbb79942db284492438d1abb4aa9f6630. The journey carries editionType from the projection. Explicit synthesis editions without an arc now use Synthesis, while missing or unknown theme metadata continues to use Other lessons. Arc groups keep separate keys. The added tests cover synthesis and missing-theme fallback. `pnpm exec vitest run tests/daily-journey.test.ts tests/journey-overview.test.tsx` passed 18 tests. No new blocking findings.
