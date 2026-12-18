# LONG-02 independent review

Issue #321. Reviewer role: independent reviewer (long_review). Author and reviewer are distinct.

Reviewed implementation 4f487005d6afa0db387036d560bf8fc6dad614c4 and fix 658dcb1c13d8597ff700fa6f56a59ea6faa3ce5c.

## Findings

- LONG-02-R1, S3, accessibility. Repeated Start challenge buttons lacked lesson-specific accessible names in TopicPractice.tsx. Fixed in 658dcb1 by including the lesson title in the accessible name. Independently rechecked the rendered markup and updated test selectors. Disposition closed on code inspection.

## Review scope and evidence

- Selection sorts authored prompts by ID and rotates by local calendar day and visit replay count. Candidate test covers 60 lessons and verifies adjacent variation and source linkage.
- Version and checksum plus selected prompt content are rechecked before checking and scheduling. Error recording receives target and prompt IDs without raw reply text. Existing tests cover changed versions, retry after offline failure, and replay scheduling.
- At 658dcb1, `pnpm exec vitest run tests/topic-practice.test.tsx tests/topic-practice-candidate.test.ts` passed 7 tests in 2 files. Frozen lockfile installation succeeded.
- Limitations: browser and screen-reader behavior were inspected through code and test coverage, without a new live browser or assistive-technology run. The candidate test uses synthetic completion status. Deterministic tests do not establish linguistic accuracy or legal rights.

## Browser fixture recheck

Revision 399a1868804f767f94b7ddb88f985533b5f5f189 adds the required localDate to the synthetic browser journey. Inspection confirms the change is confined to the fixture and supplies a valid date for the rotation function. The author reported browser tests passing at 320, 390, 768 and 1440 pixels after this fix. This reviewer did not independently rerun those browser tests.
