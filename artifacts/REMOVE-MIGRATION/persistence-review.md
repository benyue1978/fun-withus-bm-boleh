# #393 persistence independent review

Role: independent persistence reviewer (blind_b). Scope is the uncommitted persistence changes on HEAD `04a514498791d32183980c8d4b56a73a41fb4b08`. This is a working-tree review, not a commit approval.

## Findings and disposition

- RM393-P01 (S3, resolved in author working tree). The original synthetic current fixture spread the historical EXP-01 export and relabeled it. This was test-only, but obscured the current-only boundary. The new `tests/current-progress-fixture.ts:currentBasicProgressFixture` constructs 1.6 records directly; the transfer unit and browser tests use it. The puzzle fixture derives a current attempt and session from the current evaluator. Rechecked the changed fixture and focused unit tests.
- No blocking persistence finding remains in the inspected scope. `validateProgressFile` rejects any formatVersion except 1.6.0 before current schema validation; saved targets require packChecksum and puzzle references accept schema 1.3.0 only. The adapter initializes `bm-boleh-progress-current` at version 1 and does not open the old default database. There is no legacy import or schema conversion in this path.
- Current export always emits the required collections; import validates and replans against transaction state. Record/target ownership and pending actions prevent conflicting writes, review chains are replayed as a unit, and the profile clock advances only when newer. Same identity/timezone with different creation time permits a fresh installation to restore a backup. Focused tests cover roundtrip, malformed and old versions, pending actions, stale previews and clock high water.
- The browser isolation test uses named test databases and verifies the old store is unchanged. It does not directly test the two default names; the default name separation was verified by source inspection. Browser tests cover current file transfer and cross-tab pending conflicts.

## Verification

- `pnpm exec vitest run tests/progress-transfer.test.ts tests/puzzle-progress.test.ts tests/review-progress.test.ts`: 3 files, 10 tests passed.
- `pnpm exec tsc -b --pretty false`: passed during review.
- `pnpm exec playwright test tests/browser/progress-transfer.spec.ts tests/browser/progress-file-transfer.spec.ts --workers=2`: 17 passed on the final rerun. Earlier attempts could not start Vite while concurrent runtime edits were in progress, with `Unsupported runtime content schema`.

Scoped fingerprint at review time: SHA256 `13a84293fc2feef8e4460e76a9e7b994573e350e210f4f88f2f58ca3851eaefc` of `git diff --binary HEAD -- src/domain/progress-transfer.ts src/domain/progress.ts src/domain/puzzle-progress.ts src/domain/progress-export.v1.6.schema.json src/adapters/indexeddb-progress.ts tests/progress-transfer.test.ts tests/puzzle-progress.test.ts tests/review-progress.test.ts tests/progress-fixtures.ts tests/browser/progress-transfer.spec.ts tests/browser/progress-file-transfer.spec.ts tests/browser/progress-harness.ts`. Untracked fixture SHA256 `afe9d9c77c31a087dd490fc9b7b286ac54f2efd8ba520658ccf04aa2eae13b7d`.

Limits: source and synthetic tests only, no real learner data or browser storage recovery from a released version was used. Historical exports are deliberately unsupported.
