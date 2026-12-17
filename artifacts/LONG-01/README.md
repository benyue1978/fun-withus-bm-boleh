# LONG-01 ongoing practice

Issue [#228](https://github.com/benyue1978/fun-withus-bm-boleh/issues/228) adds optional topic challenges for completed lessons. Each challenge uses the second stable, distinct transfer context for each target. Topics use the authored arc title, with the story title as a fallback. Missing or ambiguous bindings exclude a lesson.

Practice is explicitly unscheduled. Replies remain in the current screen and are discarded on exit. Self-check handles replies that differ from the model. Existing spaced review continues through the local review engine and its history and export path. An unavailable older review no longer blocks compatible reviews. Reused content version IDs with conflicting saved puzzle checksums block review until the conflict is resolved.

The challenge checks the pack ID, checksum and prompt bindings before feedback. An offline load failure retains the reply for retry. A changed pack returns the learner to selection. The downloaded PWA cache supplies available content offline.

## Verification

- `pnpm typecheck` and `pnpm lint`
- `pnpm exec vitest run tests/topic-practice.test.tsx tests/due-review.test.tsx`
- `pnpm exec playwright test tests/browser/topic-practice.spec.ts --workers=2`
- [Responsive captures](captures/) at 320, 390, 768 and 1440 pixels show the actual components using synthetic content. Browser tests exercise keyboard focus, matching and self-check through completion.

The captures and tests establish component behavior. They do not establish Malay fluency, learner outcomes, public release eligibility or actual long-term retention.
