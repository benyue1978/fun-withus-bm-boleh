# WARM-01 · Optional lesson warm-up

Issue [#303](https://github.com/benyue1978/fun-withus-bm-boleh/issues/303) depends on PACK-06 (#289). This change starts from main at `fab2f22`, which includes PACK-06.

## Learner flow

The first step offers a collapsed, keyboard-operable disclosure. Learners can start the puzzle immediately. Lesson 01 provides a short orientation and an alternate transfer situation bound to its first target. It omits the target form and answer so the first challenge remains a challenge. Daily lessons revisit a target and transfer context from the preceding lesson. At an arc boundary the disclosure lists the preceding arc’s daily lessons and gives an example from its last lesson. Synthesis resolves each target to the daily lesson that introduced it and displays the first example. The route button returns to the learning path, where Archive provides access to earlier lessons.

The resolver checks the active pack, content, puzzle, template and first-step references before using the projection. Missing or ambiguous bindings suppress the disclosure. Existing saved sessions resume directly, including their hints. Opening or closing the disclosure does not write to storage. No new authored learning content, answer records or telemetry are introduced. The warm-up is available with the same bundled projection used by the offline player.

## Verification

- `pnpm typecheck` passed.
- `pnpm exec vitest run tests/lesson-warmup.test.tsx` passed, 5 tests. These cover first, daily, arc-boundary and synthesis bindings, stale and missing references, disclosure behavior, and all 60 editions.
- `pnpm exec eslint src/components/LessonWarmup.tsx src/components/JourneyEditionPlayer.tsx tests/lesson-warmup.test.tsx tests/browser/lesson-warmup.spec.ts` passed.
- `WARM01_CAPTURE=1 CI=1 pnpm exec playwright test lesson-warmup.spec.ts --workers 4` passed, 6 tests against the production preview. These cover keyboard disclosure and skipping, offline resume after a saved hint, synthesis and route return, and narrow and wide layouts.
- Captures show the expanded daily disclosure and first puzzle at [320](captures/prerequisite-320.png), [390](captures/prerequisite-390.png), [768](captures/prerequisite-768.png) and [1440](captures/prerequisite-1440.png) pixels.

The browser checks use Chromium and native disclosure semantics. Manual screen-reader testing remains for independent review. Qualified Malay review and public release gates remain unchanged.
