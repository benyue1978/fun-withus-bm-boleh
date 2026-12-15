# VS-09 — Durable puzzle sessions

Issue [#99](https://github.com/benyue1978/fun-withus-bm-boleh/issues/99) connects the accepted puzzle attempt engine to the journaled local progress adapter. The development learner route resumes a checkpoint against its exact pack, puzzle, template and step references.

## Accepted dependencies

| Artifact | Accepted revision |
| --- | --- |
| [VS-02 puzzle journey](../VS-02/README.md) | `9f3c4edfcfd2bbbabb04670c0154753afc6fd13a` |
| [VS-04 local persistence](../VS-04/README.md) | `00cb11d636e117ea976300ab8070e8bf37c68de3` |
| [ENG-04 attempt engine](../ENG-04/README.md) | `f41f400f24fd8b6eafd0eec6cb8b508a9a87e6c6` |
| [VS-08 review integration](../VS-08/README.md) | `29b5944cedd962476313223c883438c43c8923f3` |

The live source and backlog checksums in the affected journey packets track this integration. The historical [ARC-02B manifest](../ARC-02B/SHA256SUMS) retains its original pin because ARC-03 binds those exact bytes. Its backlog entry refers to the historical revision recorded in [ARC-03](../ARC-03/README.md).

## Persistence and recovery

[PuzzleSessionStore](../../src/learner/puzzle-session.ts) retains a stable action ID while a write is unconfirmed. The [checkpoint contract](../../src/domain/puzzle-progress.ts) identifies the exact content snapshot and validates the allowed attempt state. The attempt engine rechecks the bound content on resume. A changed version keeps the earlier checkpoint and offers an explicit new-version path.

Selection, hints, retry, exit and progression use checkpoints. A submitted attempt and its checkpoint are committed together before feedback is shown. The IndexedDB journal supports recovery after interruption, and revision checks reject stale tab writes. The UI keeps unconfirmed work available for retry and warns before leaving. If local storage cannot be confirmed, the learner can retry the same action. An accepted target's review schedule is recovered from the accepted checkpoint if scheduling was interrupted.

The checkpoint's `scheduleAnchorUtc` records the later of the submission time and the profile's observed clock high-water. The adapter reserves this anchor when staging a new submission. Recovery uses the original submission time and anchor to schedule the first review on the original effective local day. A linked checkpoint is required to authorize historical scheduling. A later clock advance or rollback must not shift that first review to the recovery day.

Portable progress format 1.2.0 includes `puzzleSessions` with the existing attempts, saves and review history. The reader retains 1.0.0 and 1.1.0 support. Import preview reports conflicts and pending reservations without silently replacing a local checkpoint. The checkpoint stores typed response IDs and versioned state. No free-text notes or editorial workflow records are added.

## Evidence

The [capture index](capture-index.json) maps the synthetic development journey at 320, 390, 768 and 1440 CSS px. At 390 and 1440 it includes rejected feedback, reload and accepted feedback. The capture script fixes the clock and uses fresh browser contexts with reduced motion. [Domain tests](../../tests/puzzle-progress.test.ts) cover structural validation and portable versions. [Native adapter tests](../../tests/browser/puzzle-progress.spec.ts) and [journey recovery tests](../../tests/browser/puzzle-recovery.spec.ts) cover interruption, retries, tabs, hints and resume.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
node artifacts/VS-09/capture.mjs
shasum -a 256 -c artifacts/VS-09/SHA256SUMS
git diff --check
```

The capture script ran successfully in local Chromium. The author reported passing lint, typecheck, unit, content audit and build, plus 9 of 9 focused browser recovery tests. The full browser suite and exact-head independent review are recorded with the pull request after verification.

## Limits

This development bridge uses the synthetic conformance pack. Its puzzle and feedback copy are placeholders and do not establish language accuracy or release eligibility. The production bundle remains separate from the development bridge. Browser automation checks keyboard, focus and status behavior. Real assistive-technology and device testing remain open under ACC-01. The development bridge caches its bound synthetic projection and manifest together when Cache Storage is available and revalidates the pair on recovery. Cache failures leave the in-memory copy usable for the current session. Offline reload also requires the app modules to be available. The production static bundle and service-worker integration remain owned by PACK-01 and the offline tasks. No backend or launch is included.
