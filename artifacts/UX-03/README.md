# UX-03 keyboard focus

Issue #248. The story save control retains its DOM identity through pending, retry and confirmed states. Unavailable actions expose aria-disabled and guard activation. A completed story-progress retry returns focus to the heading when the removed retry control left focus on the document body.

Focused verification uses delayed synthetic writes and a failed opening at 390px and 1440px. Commands: pnpm typecheck, pnpm exec eslint src/components/SparkReading.tsx, pnpm exec playwright test tests/browser/story-focus.spec.ts.

Independent accessibility recheck pending.
