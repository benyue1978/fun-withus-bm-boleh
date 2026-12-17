# LONG-01 independent review

Reviewer `/root/handoff_reviewer` reviewed `133c11ce671cfd6282e0c58821a57fe8f4dc0ebe` for issue #228.

| Lens | Evidence and disposition |
| --- | --- |
| Static bindings | Completed lessons resolve unique edition, puzzle, Spark, target and alternate transfer prompt references. The active lesson is rechecked against the loaded version/checksum and prompt content. Missing references fail closed. |
| Temporal and version safety | **LONG01-SCHEDULE-01, S2, open.** `TopicPractice` records neither matching nor self-assessed outcomes in the scheduler. Blueprint line 91 requires delayed review from errors and elapsed time. The existing due-review scheduler handles due answers, but its due-only transition rejects early practice. Add an explicit version-bound practice outcome transition and persistence/retry tests. Existing conflicting-version detection protects review when stored puzzle sessions expose a checksum conflict. |
| Journey and recovery | Topic selection is reachable from completed route and Explore. Offline load failure preserves the reply; version change resets selection. Older unavailable reviews no longer block available ones. |
| Accessibility and responsive | Captures at 320, 390, 768 and 1440 show readable controls. Browser tests exercise keyboard focus, matching, self-check and completion. |
| Process and portability | Synthetic fixtures and captures are labeled. Replies remain local to the screen. The implementation makes no learner validation or public release claim. Scheduling gap prevents acceptance. |

`vitest run tests/topic-practice.test.tsx tests/due-review.test.tsx` passed 9 tests. `playwright test tests/browser/topic-practice.spec.ts --workers=2` passed 4 tests. Revision diff whitespace check passed. No source edits were made by this reviewer.
