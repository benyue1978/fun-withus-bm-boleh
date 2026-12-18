# GAME-06 · Active word formation

[Issue #320](https://github.com/benyue1978/fun-withus-bm-boleh/issues/320) adds optional productive practice to the 15 morphology lessons. The 30 GAME-04 models provide the base, meaning and affix or repetition cue. Learners type a form, compare it with the model, retry or reveal the model, and advance. The original recognition exercise and scored progress remain unchanged.

The exercise checks a single authored word model after Unicode, case and hyphen normalization. A different form is presented for comparison, without claiming all other Malay forms are invalid. Feedback distinguishes an unchanged base or missing repetition hyphen. Replies stay in component memory and are discarded on navigation. The feature uses the existing version-bound GAME-04 data and release gates.

[Mobile](captures/lesson-05.png) and [desktop](captures/lesson-06.png) captures show the real local candidate at 390 and 1280 pixels. The browser tests cover keyboard input, feedback, retry and offline continuation.

```sh
pnpm exec vitest run tests/word-production.test.tsx
GAME06_CAPTURE=1 pnpm exec playwright test tests/browser/word-production.spec.ts
```

Automated tests do not establish Malay accuracy, legal rights, or learner outcomes. The existing qualified review and rights gates remain required for public use.
