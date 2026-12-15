# VS-03 — Spark reading and Pocket save

Issue [#82](https://github.com/benyue1978/fun-withus-bm-boleh/issues/82) connects a completed situation puzzle to the edition's Spark and its linked target. The learner can reveal the target gloss, save the target and undo a confirmed save.

## Accepted inputs

| Dependency | Accepted revision | Evidence |
| --- | --- | --- |
| VS-02 | `9f3c4edfcfd2bbbabb04670c0154753afc6fd13a` | [Situation puzzle](../VS-02/README.md) |
| VS-04 | `00cb11d636e117ea976300ab8070e8bf37c68de3` | [Local progress](../VS-04/README.md) |
| DES-11 | `8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9` | [Design handoff](../DES-11/README.md) |
| FONT-01 | `9db69ffb83c25cefc09e51684eadafc2b5d45f86` | [Local fonts](../FONT-01/README.md) |

## Implementation and boundaries

[SparkReading](../../src/components/SparkReading.tsx) resolves the edition, puzzle, target, Spark and highlight references from a validated learner projection. It checks the NFC body, Unicode-scalar offsets and SHA-256 before rendering the linked expression. The gloss comes from that target. Save and undo use immutable local actions and show confirmation after the repository acknowledges the action and the saved record is read back.

The [progress port](../../src/domain/progress.ts) and [IndexedDB adapter](../../src/adapters/indexeddb-progress.ts) add an `unsave-target` action. It removes only the matching saved record, journals and receipts the change atomically, and leaves a later save with a different ID intact. The [import planner](../../src/domain/progress-transfer.ts) reserves pending undo targets. Pending journaled and memory-only outcomes retain the same action for retry. Memory-only work warns about loss on close or reload. Navigation is guarded while the change is pending.

The [development bridge](../../src/components/DevSparkReading.tsx) opens the linked Spark after the five-step puzzle. It uses the existing synthetic projection and local IndexedDB. The bridge is excluded from production, where no accepted learner pack is connected yet. The [preview](preview.html) uses a separate illustrative synthetic story and database. It does not establish qualified Malay review, rights clearance, public release or device durability.

## Evidence

The [browser tests](../../tests/browser/spark-reading.spec.ts) cover the integrated five-step route, linked gloss, save/undo and reload at 390 and 1440 pixels, and journal recovery and stale undo. The [unit tests](../../tests/spark-reading.test.tsx) cover checksum and reference failures, Unicode-scalar highlighting, pending save and undo, and retry. The [import test](../../tests/progress-transfer.test.ts) covers pending-undo reservation.

| State | 390 | 1440 |
| --- | --- | --- |
| Reading | [Image](captures/390-reading.png) | [Image](captures/1440-reading.png) |
| Gloss | [Image](captures/390-gloss.png) | [Image](captures/1440-gloss.png) |
| Saved | [Image](captures/390-saved.png) | [Image](captures/1440-saved.png) |
| Undone | [Image](captures/390-undone.png) | [Image](captures/1440-undone.png) |

Run from the repository root with the pinned toolchain and Chromium installed.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
CI=1 VS03_CAPTURE=1 pnpm exec playwright test tests/browser/spark-reading.spec.ts --workers=1
shasum -a 256 -c artifacts/VS-03/SHA256SUMS
git diff --check
```

Screenshots use Chromium and the local fonts. Actual screen-reader, device and qualified language validation remain separate work. Browser storage can be cleared by the platform or user.

## Independent review

Pending independent journey and accessibility review of the exact candidate revision. Record S1/S2 fixes and rechecks before acceptance. Record remaining S3/S4 with owner and follow-up.

## Review findings

VS03-R1 (S2) — Opposing save and undo actions could stage against the same target under different record IDs. The adapter now checks the journal for opposing actions on the same profile and target inside the staging transaction. A two-tab regression checks rejection, reload, recovery and a subsequent save.

VS03-R2 (S2) — Reloading the Spark route previously lost its in-memory navigation guard. The development bridge now restores the route only for an acknowledged journal action matching the exact profile, content version, target and highlight. The view offers retry using the original action ID. The browser regression reloads the actual route offline and retries against native IndexedDB. Its test harness replays previously loaded Vite resources to model a cached shell because the development server has no service worker. Memory-only actions remain unrecoverable after reload.

Independent recheck [passed at `2020e9ebacb1f3bce728cf22b0a3873f0f007a69`](https://github.com/benyue1978/fun-withus-bm-boleh/pull/98#issuecomment-7737329485). The reviewer reproduced opposing actions across two Chromium tabs, checked recovery and a later save, and exercised the offline route reload and retry with simulated cached development resources. VS03-R1 and VS03-R2 are closed. No open S1/S2 findings remain. Real assistive-technology and qualified language validation remain S3 follow-up for accessibility and content validation work.
