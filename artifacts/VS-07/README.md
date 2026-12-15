# VS-07 — Local review history

[Issue #93](https://github.com/benyue1978/fun-withus-bm-boleh/issues/93) closes the persistence gap discovered while integrating VS-05. The accepted inputs are [VS-04](../VS-04/README.md), [ENG-03](../ENG-03/README.md), [ARC-04](../../docs/architecture/progress-and-event-ports.md) and [EXP-01](../EXP-01/README.md). Their accepted revisions are `00cb11d636e117ea976300ab8070e8bf37c68de3`, `7b3578543cb274967a1475bec85dac01a2ffe656`, `11898c2c1f4f4f9f688a66a3890d85bc2e0f0a35` and `fbc168b11825ace9c2def6b200d8bd0d54e70e62` respectively.

## Integration

The [review record](../../src/domain/review-progress.ts) stores an immutable transition, its clock and the preceding event ID. Validation replays the accepted review-v1 engine. A chain has one current head per profile and target. Missing parents, forks, changed payloads and duplicate IDs are rejected. Effective time cannot move backwards within a chain.

The [IndexedDB adapter](../../src/adapters/indexeddb-progress.ts) journals a `record-review` action, reserves its target across tabs and commits the event, head, profile high-water and receipt atomically. A retry uses the same action ID and payload. New actions must respect the stored clock high-water. An action already acknowledged in the journal remains recoverable after the clock advances. The journal reserves both target and schedule IDs. The caller uses `observeReviewClock(profileId, nowUtc)` before listing due work, `readReviewHeads(profileId)` for schedules and `recordReview` for a transition created with `reviewRecord(clock, transition, previousEventId)`. A persisted result is the only confirmation of a saved transition. Pending outcomes retain the existing journal and warning semantics. The caller owns action IDs and retries.

Database version 3 adds the review stores and a sparse journal index. Earlier stores remain in place. [The v1.1 export schema](../../src/domain/progress-export.v1.1.schema.json) includes review records. Exports without reviews retain v1.0. Imports accept both versions, validate and replay the history, preview conflicts and rebuild heads from committed records. Version 1.1 requires the profile timezone on every review record. A future timezone-change history requires a versioned migration. Pending actions are excluded. A conflicting review chain is never partially imported. The [backlog](../../docs/planning/03-task-backlog.md) now links this prerequisite to VS-06. Live backlog checksums in earlier packets were refreshed for that change. The offline browser harness bundles the adapter with Vite so it can load the pinned timezone dependency from a data URL while offline.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
shasum -a 256 -c artifacts/VS-07/SHA256SUMS
git diff --check
```

[Domain tests](../../tests/review-progress.test.ts) check replay, schema and tampering. [Chromium tests](../../tests/browser/review-progress.spec.ts) cover journal recovery, duplicate writes, clock rollback, portable round-trip, stale transitions, competing tabs and pending-import conflicts. Tests use synthetic profiles and transitions. Browser storage can still be cleared or evicted. No remote synchronization is introduced.

## Review

VS07-R1 (S2) concerned stale clocks on new actions. VS07-R2 (S2) concerned imported records with a different profile timezone. VS07-R3 (S2) concerned pending schedule IDs colliding with imports or other actions. The fix checks the high-water at staging, validates the profile zone, reserves schedule IDs and adds focused regressions. Previously acknowledged journals remain recoverable. /root/eng03_fix independently rechecked R1–R3 at 58cb8d366f09623de5fdbccee9d05830cfe51987 and passed the native Chromium, domain, offline, checksum and diff checks. [Review evidence](https://github.com/benyue1978/fun-withus-bm-boleh/pull/95#issuecomment-7735994104).

Independent review is recorded against the exact PR head in the linked PR. S1 and S2 findings block acceptance. VS-05 consumes this API after acceptance, and VS-06 verifies the integrated journey.
