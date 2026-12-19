# REVIEW-TRANSFER-01

Issue [#412](https://github.com/benyue1978/fun-withus-bm-boleh/issues/412). Base revision `c324a78573a8c9f3f68a4a327e5d125c10dee8d5`.

## Behavior

The first retrieval uses the lesson context when available. Correct unhinted answers schedule a different same-target context. A failed later stage returns to the baseline, so the next delayed stage can use the alternate again. Deferrals preserve the context. Answer events retain the answered prompt ID and, when changed, the next prompt ID. Replay and the current export schema validate the transition. No migration is introduced.

## Verification

- `pnpm typecheck`, `pnpm lint`, `pnpm unit`, `pnpm content-audit`, `pnpm build` passed locally.
- Candidate coverage checks all 480 steps for a distinct same-target alternate differing from the lesson context.
- Playwright: 229 tests passed with a temporary port override for the default test server, plus the new offline transfer test passed separately. The first run reused a pre-existing validation server on port 4173 and failed; the isolated run used port 4193 and passed. The first hosted unit check timed out in the coverage test. The test now constructs a schedule fixture directly and resolves the next prompt once per step; all 480 steps remain covered. The focused test passed in 0.58 seconds. Hosted CI remains required.
- Independent design review by `adjudicator`; code review by `arc00_final_reviewer`. The reviewer flagged a mismatch with the initial issue wording about errors retaining context. The issue acceptance was clarified to reset later-stage failures to baseline, and the reviewer confirmed the resulting behavior. A stage-one reset invariant and regression assertion were independently rechecked. The new browser test was independently reviewed for its time boundaries and offline path. `adjudicator` reviewed this evidence record against the files and reran 33 focused tests. No open blocking findings were reported.

This verifies software behavior and textual context differences. It does not establish Malay quality, rights clearance or learner outcomes.

## Reviewed file SHA-256

| File | SHA-256 |
| --- | --- |
| `src/components/JourneyDueReview.tsx` | `556d32d5b82fc206e4406e0e3d1cb3437fa2d722b132ef16cace2ef6747c7f6c` |
| `src/domain/progress-export.v1.6.schema.json` | `c6b015981afc9f6e654c3c506d8f4518bc070a040fba88ac34e3d1b3832b4bf0` |
| `src/domain/review-progress.ts` | `f32596d4f900f6ea71fb00b51f3a740304c72333149c64477f8360cda6802d25` |
| `src/domain/review-scheduling.ts` | `3c61aa75a1b50721bdf35c5eadf2928efd637058403f38aaf75d2fadc0db3936` |
| `src/learner/review-session.ts` | `f9ab688d9a0b8e5b47f2b2a688f36848982f0fec3ed6f14144a16df3ba3fe7f6` |
| `tests/review-progress.test.ts` | `9a06524ac19c1fa2fb7b015166885564db059a8601aa8d40f4202c59874787fd` |
| `tests/review-scheduling.test.ts` | `7d1c281341eabc48843d2d3e93e04b486811b5de8a70589d803f90d1bfdf2d44` |
| `tests/review-session.test.ts` | `4c0fd2528a325a1c17c5ebc447d9b0fada521588050699ed2c3bc8b962009f34` |
| `tests/review-transfer.test.ts` | `ac56a61c2e7ee45f8656b75e448e7b8445add1717156395f4a209db44a1c32d4` |
| `tests/browser/review-transfer.spec.ts` | `96c035031e6f0332328cc3fa3b96ba480cf9a57326ebad1de868e4f36e9c4a4b` |
