# LONG-01 ongoing practice

Issue [#228](https://github.com/benyue1978/fun-withus-bm-boleh/issues/228) adds optional topic challenges for completed lessons. Each challenge uses the second stable, distinct transfer context for each target. Topics use the authored arc title, with the story title as a fallback. Missing or ambiguous bindings exclude a lesson.

Practice errors reset the compatible target to stage 1 for the next local day using the effective profile clock. Correct practice leaves the schedule unchanged. Replies remain in the current screen and are discarded on exit. Self-check handles replies that differ from the model. The versioned practice-error event is replayed through the local review engine and exported in progress format 1.6.0. Earlier formats remain readable. An unavailable older review no longer blocks compatible reviews. Reused content version IDs with conflicting saved puzzle checksums block review until the conflict is resolved.

The challenge checks the pack ID, checksum and prompt bindings before feedback. An offline load failure retains the reply for retry. An unconfirmed review write retries the same event. A changed pack returns the learner to selection. The downloaded PWA cache supplies available content offline.

## Verification

- `pnpm typecheck` and `pnpm lint`
- `pnpm exec vitest run tests/topic-practice.test.tsx tests/due-review.test.tsx`
- `pnpm exec playwright test tests/browser/topic-practice.spec.ts --workers=2`
- [Responsive captures](captures/) at 320, 390, 768 and 1440 pixels show the actual components using synthetic content. Browser tests exercise keyboard focus, matching and self-check through completion.

The captures and tests establish component behavior. They do not establish Malay fluency, learner outcomes, public release eligibility or actual long-term retention.

## Scheduling recheck

The practice-error event binds the content checksum and alternate prompt ID. The local adapter verifies the compatible version/checksum against stored puzzle checkpoints in the same transaction as review staging and commit. Portable validation requires the matching checkpoint. No reply text is recorded.

Run `vitest run tests/practice-review.test.ts tests/topic-practice.test.tsx tests/review-progress.test.ts` for replay, portable compatibility, stale versions and retry coverage.
