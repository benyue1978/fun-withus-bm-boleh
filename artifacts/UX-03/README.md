# UX-03 keyboard focus

Issue #248. The story save control retains its DOM identity through pending, retry and confirmed states. Unavailable actions expose aria-disabled and guard activation. A completed story-progress retry returns focus to the heading when the removed retry control left focus on the document body.

Focused verification uses delayed synthetic writes and a failed opening at 390px and 1440px. Commands: pnpm typecheck, pnpm exec eslint src/components/SparkReading.tsx, pnpm exec playwright test tests/browser/story-focus.spec.ts.

Independent accessibility recheck pending.

## Independent recheck

Reviewer /root/game_synthesis_author reviewed `389adf7509d82d032c9967bdab9942b3c15a40cd`. The save control retains its DOM identity through pending, retry and success. Guarded aria-disabled actions retain focus. Opening retry returns focus to the heading only when focus has fallen to the document body, preserving focus elsewhere.

The focused browser tests passed at 390px and 1440px with delayed writes and a failed opening. The tests assert focus on retry and confirmed save. User movement to another control during the opening retry is covered by source inspection and remains a useful additional automated scenario.
