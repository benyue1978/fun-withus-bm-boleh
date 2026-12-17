# USE-01 · Optional lesson writing

Issue [#304](https://github.com/benyue1978/fun-withus-bm-boleh/issues/304) adds an optional writing exercise beside the story. Each choice binds a transfer prompt to a target in the selected lesson and its original introduction. Synthesis lessons reuse the original target and prompt. A mismatched version or ambiguous reference makes practice unavailable while the story remains usable.

The learner writes in memory, reveals the model and self-assesses. Closing practice, changing prompts, leaving the lesson or changing content versions clears the reply. There is no storage, export, research event or network call for the reply. Saving a highlighted phrase and finishing the edition remain independent.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
pnpm exec eslint tests/lesson-productive-practice.test.tsx tests/browser/lesson-productive-practice.spec.ts
pnpm exec playwright test lesson-productive-practice.spec.ts --workers 1
```

The focused browser test uses the real assembled local candidate, completes Lessons 01, 05 and 57 offline, exercises keyboard disclosure and comparison, saves and finishes with a draft open, and checks local storage and IndexedDB for the synthetic reply. Set `USE01_CAPTURE=1` to reproduce the responsive viewport captures. The default Playwright configuration starts the local candidate on port 4189. An isolated build on port 4190 was used for the recorded run to avoid concurrent worktree servers.

[320](captures/writing-320.png) · [390](captures/writing-390.png) · [768](captures/writing-768.png) · [1440](captures/writing-1440.png)

The exercise uses learner self-assessment. It makes no claim of automated language grading or qualified editorial approval.
