# GAME-05 independent review

Source issue [#319](https://github.com/benyue1978/fun-withus-bm-boleh/issues/319). Reviewer role /root/dialogue_review, separate from the implementation author. Reviewed revision 4dc801a695b32b8047af8d52f5f93fad47847795, including content revision 881a995 and integration 76090f8, c1ee1f5, ff9c935 and 540cc20.

## Findings

- GAME05-R1, S2, browser evidence missing in 76090f8. Fixed in ff9c935 by tests/browser/dialogue-practice.spec.ts and responsive captures. Independently rechecked by running the Playwright test. Both 390px and 1280px cases passed, including keyboard interaction, retry, focus, offline continuation and unchanged scored step. Closed.
- GAME05-R2, S3, repeated rejection of clarification could imply it is inappropriate. Fixed in ff9c935 by explicitly describing the direct-response exercise and acknowledging clarification. Independently rechecked in the component and browser journey. Closed.
- GAME05-R3, S3, long source scope exposed as link label. Fixed in ff9c935 by concise reference label. Independently rechecked projection and source scope. Closed.

## Review scope

All eight arc lessons have two accepted initial routes to distinct follow-up scenes. The examples appear plausible as original Malaysian Malay practice. Nomoto and Soh's introduction supports the register context only. This review establishes no qualified editorial approval, rights clearance or learner validation.

The portable Node projection checks shape, reachable branches and pack checksum. The UI checks the current pack checksum and edition, keeps responses in component state and does not update scored progress. Public release requires distinct dialogue editorial and rights records bound to the content hash. Synthetic release tests and targeted Node and component tests passed. No blocking findings remain in the reviewed scope.

Commands independently run

- `node --test tests/dialogue-practice.test.mjs` passed.
- `pnpm exec vitest run tests/dialogue-practice.test.tsx` passed.
- `node --test tests/public-release.test.mjs tests/public-release-build.test.mjs` passed.
- `pnpm exec playwright test tests/browser/dialogue-practice.spec.ts` passed before the CSS-only and capture changes. The final mobile capture and CSS were independently inspected at 4dc801a.

## Integration recheck

Reviewed 982a982a6aea07fce549a078bb838998fa80709a independently. GAME05-R4, S2, historical player hash pin changed by the initial integration. Fixed in 982a982 by moving the supplement to ChallengeRoute. Rechecked that JourneyEditionPlayer matches the original e5adff1 bytes (SHA-256 f041ee429c8f9cd4d169680d61016ce672dee9b387b465d740f3c4b3b0b9bec4), and that the wrapper retains all three challenge paths. The effect ignores results after cleanup and checks the current loader and edition before rendering. The production loader verifies projection assets and checksum and supports the existing offline cache. `pnpm typecheck` and `git diff --check` passed. Browser rerun is tracked separately by the implementation author. R4 closed.

## Merge recheck

Reviewed head 578df7f1d86af03527e17bc7ab54b889c851a464. Compared with 982a982, the merge leaves the reviewed dialogue route, supplement, player, projection and component unchanged. GAME-06 adds separate word-production functionality and the dialogue captures were refreshed. No new dialogue findings.
