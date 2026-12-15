# ENG-03 — Headless review scheduling

Issue [#69](https://github.com/benyue1978/fun-withus-bm-boleh/issues/69) supplies pure, versioned review transitions. Independent temporal and portability review passed for the implementation revision recorded below. This work adds no player UI, persistence, network path or release action. REV-01 retains its VS-05 dependency.

## Accepted inputs

| Dependency | Accepted merge | Source |
|---|---|---|
| ARC-04 | `11898c2c1f4f4f9f688a66a3890d85bc2e0f0a35` | [Progress and event ports](../../docs/architecture/progress-and-event-ports.md) |
| ARC-05 | `f06f98c09303ceb1b7604114a5c4f28461a55efa` | [review-v1](../../docs/architecture/review-v1.md) |
| ENG-02 | `6436b8373d48455bedbdde404c4eca27251d88f5` | [Calendar primitives](../../src/domain/calendar.ts), [evidence](../ENG-02/README.md) |

## Domain handoff

[review-scheduling.ts](../../src/domain/review-scheduling.ts) exports versioned input, output, schedule and event types. Callers supply the UTC now, previous high-water UTC, profile zone and rules version. `effectiveReviewClock` takes the later instant and returns the next high-water value. The caller owns persistence of that value.

`firstReviewSchedule` creates stage 1 on the next local date at 05:00. `answerReview` advances correct unhinted answers from stage 1 to 2 at +3 dates and from stages 2/3 to capped stage 3 at +7 dates. Wrong or hinted answers reset to stage 1 at +1 date. `deferReview` preserves the original due instant and stage and sets a separate deadline at 20:00 today or 05:00 tomorrow when the event is at or after 20:00. Answer and defer require the item to be due by the effective clock. The effective clock determines the local date and time for new slots. For normal late answers this is the event date. After rollback the high-water date and time govern new slots and the defer cutoff. The event retains the observed UTC instant and its local date for audit, even when the effective clock is later.

`listDueReviews` compares the effective deadline inclusively and sorts by deadline, edition ordinal and ASCII target ID as specified in ARC-05 R24. A timezone change affects future calculations and labels, and leaves existing UTC deadlines and prompt version IDs unchanged. New events retain the chosen wall-time resolution, zone and rules version. Invalid versions, dates, zones, duplicate active targets and premature actions fail with a RangeError.

The caller supplies stable IDs, ensures one active schedule per profile/target, and atomically persists returned state and events through the progress adapter. Idempotency, concurrency, consent, withdrawal/migration and historical storage remain outside this module. The pinned calendar uses IANA 2026f. Future rules require a version change and new conformance tests. The scheduling intervals remain product hypotheses.

## Verification

| Command | Observed result |
|---|---|
| `pnpm lint` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm unit` | Passed, 34 Vitest and 39 Node tests |
| `pnpm content-audit` | Passed, with synthetic candidate blockers retained |
| `pnpm build` | Passed, neutral smoke shell |
| `pnpm browser-smoke` | Passed, 33 browser tests |
| `git diff --check` | Passed |

[Node/Vitest vectors](../../tests/review-scheduling.test.ts) use independently written expected UTC results from ARC-05 R04–R18 and R24, plus invalid-input, DST, preservation and boundary cases. The [browser test](../../tests/browser/review-scheduling.spec.ts) imports the same module under a Honolulu device timezone and checks the Kuala Lumpur results. The full suite is implementation evidence for these transitions and the existing smoke shell. It does not establish a player journey, runtime persistence, release readiness or completion of REV-01.

## Independent review

Independent temporal and portability reviewer: coordinator `/root`, in this session. Reviewed implementation revision `e24ecef205a1a0455aa42adf3c8cdeeebe5bf41f`. Result PASS.

| Finding | Severity | Evidence | Disposition | Fix and independent recheck |
|---|---|---|---|---|
| ENG-03-REVIEW-01 | S2 | At `3e4ad97`, raw device time could create a deadline already due under the high-water clock. | Fixed | `e24ecef` anchors new slots and the defer cutoff to effective time, retains observed event time, and adds rollback vectors. The independent reviewer rechecked the exact revision above and passed it. |

The subsequent packet-only commit records this review without changing the reviewed implementation.

[SHA256SUMS](SHA256SUMS) pins the inputs and changed implementation/test files.
