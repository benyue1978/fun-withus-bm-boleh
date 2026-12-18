# LONG-02 · Rotating topic practice

[Issue #321](https://github.com/benyue1978/fun-withus-bm-boleh/issues/321) adds variation to completed-lesson topic practice. The selected authored transfer context rotates with the pack-local calendar day and the replay count during the current visit. Reopening the app on the same day resets the visit counter, while the date-based selection remains deterministic. The two available contexts alternate for the current pack.

The selected prompt and pack version are checked again before feedback or scheduling a review. Replies remain in component memory. Synthesis lessons resolve their targets back to the original daily lessons. Malay input and echoed replies carry the Malay language tag.

```sh
pnpm exec vitest run tests/topic-practice.test.tsx tests/topic-practice-candidate.test.ts
pnpm exec playwright test tests/browser/topic-practice.spec.ts
```

The tests verify selection and version handling. Actual learning outcomes still require the public pilot.
