# #393 integration review

Reviewer: blind_b. Baseline revision `1e892197c000b97afbeffc70037dab32b27f680c`. I authored documentation and the three browser-spec adaptations for root affix, reduplication and cross-template QA; those adaptations are not independently reviewed by me.

## Findings

- Runtime entry uses the v13 evaluator and runtime puzzle attempt implementation. The old v12 evaluator, component fixtures and development helper remain for historical conformance tests, and I found no import path from the learner entry to that helper. Current production candidate is 1.3.2 with 1.3.0 projection schema. The production-pack checks bind projection and evaluator and reject unsupported modes.
- Current progress export is 1.6.0 only. Old versions are rejected before import, the default IndexedDB name is separate, and current roundtrip preserves saved targets, sessions, reviews and clock. Import rechecks state in a transaction and rejects stale/conflicting work. Current tests cover pending cross-tab actions, clock high-water, offline transfer and explicit old-format rejection.
- The service worker verifies the current pinned manifest and assets, keeps the active cache on failed install and repairs only pinned current assets. It removes older caches on activation. Browser tests cover failed updates, offline reload and current progress recovery. No fallback to a previous content bundle was found.
- Public authorization remains null in the checked-in configuration. Local assembled builds reject hosted environments. Public release checks exact evidence and requires separate production launch authorization. Tests use synthetic approvals to exercise the gate and do not authorize a release.
- QA-01 pin refresh was checked against the baseline. Only dependency hashes for package.json and two architecture documents changed in the report, all other report data is unchanged, and all current dependency and SHA256SUMS hashes match.
- S3 (test coverage, resolved in follow-up working tree): the baseline removed the explicit reload of an in-progress hint and rejected feedback. The adapted puzzle-progress browser spec restores this coverage on the current route. The cross-template and morphology specs also exercise current offline, keyboard and retry behavior.

## Verification and limits

`pnpm exec vitest run tests/runtime-public.test.ts tests/progress-transfer.test.ts tests/daily-journey.test.ts tests/edition-open.test.ts tests/puzzle-progress.test.ts tests/review-progress.test.ts` passed 6 files / 25 tests. Earlier focused transfer browser run passed 17 tests. Combined focused browser run passed all six tests in the three adapted specs; targeted ESLint passed. The combined run still had two failures in other specs at that point, assigned to their authors. Full-suite result and final revision require separate verification after fixes are frozen.

This review does not establish public release authorization, qualified editorial approval, real learner validation or actual assistive-technology conformance.
