# VS-04 local progress persistence

Issue [#53](https://github.com/benyue1978/fun-withus-bm-boleh/issues/53) implements the attempt/save subset of [ARC-04](../../docs/architecture/progress-and-event-ports.md). Dependency main revision `11898c2c1f4f4f9f688a66a3890d85bc2e0f0a35` provides the contract. Independent review results are below.

## Behavior and boundaries

- [Domain contract](../../src/domain/progress.ts) exposes typed actions, immutable snapshots, outcomes and conflict errors. [IndexedDB adapter](../../src/adapters/indexeddb-progress.ts) owns browser types and local transactions.
- A journal write waits for transaction completion. Commit atomically writes the record and exact canonical JSON fingerprint receipt and removes the journal entry. A retry reconciles by ID. Conflicting payloads fail explicitly. A unique profile/target index prevents duplicate saves.
- On a failed or uncertain acknowledgement, the adapter reconciles the journal and receipt when possible. A confirmed journal remains recoverable; unconfirmed work stays in session memory with a loss warning. Startup callers use `recoverPendingActions` and retry each action. Failed retries retain pending work.
- This task adds no learner UI, remote storage, scheduling or import/export. The neutral shell does not import the adapter. No schema migration from a previously deployed progress store is required for this initial database version.

## Verification

| Command | Result |
| --- | --- |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Pass |
| `pnpm unit` | Pass, including domain snapshot/fingerprint tests and 39 Node tests |
| `pnpm content-audit` | Pass, deterministic audit |
| `pnpm build` | Pass |
| `pnpm browser-smoke` | Pass, 10 Chromium tests |
| `git diff --check` | Pass |

[Browser tests](../../tests/browser/progress.spec.ts) use synthetic records and a test-only Vite harness. They cover journal reload, offline writes and later reload, transaction abort and retry, lost acknowledgements, explicit conflict, memory-only loss on reload, two-tab matching writes and duplicate target saves. Fault injection is adapter-only. The offline write test loads the harness before taking the browser offline and reconnects before reloading it; the separate shell smoke tests exercise offline shell reload. These checks do not establish durability after browser storage eviction, device failure, or every browser engine. Browser storage can be cleared by the user or platform.

The initial attempt to use a new IndexedDB emulation dependency invalidated QA-01's package/lockfile pins. It was removed. The final change retains the existing toolchain, uses native Chromium for adapter integration and Vitest for pure domain tests.

## Review disposition

VS04-R01 (S2) — the write path now commits the acknowledged staged action ID rather than rereading the caller-owned object after an asynchronous boundary. The browser regression mutates both the caller's ID and payload during the write and verifies the original snapshot is committed.

VS04-R02 (S2) — concurrent staging reserves the action ID before awaiting storage, and memory/confirmed maps recheck fingerprints before updates. A conflicting caller fails without replacing the original pending action. The browser regression exercises concurrent failure and retry.

VS04-R03 (S3) — staging checks the existing domain record and reserves its typed record ID in a unique journal index within the same transaction. Concurrent tabs with distinct action IDs cannot stage conflicting records under the same domain ID. The browser regression checks both pending and committed collisions and recovery of the valid action. This prevents collisions through the adapter; externally corrupted storage is outside this initial schema contract.

`/root/arc04_review` independently rechecked R01–R03 at `840e3952826cbbd569a2f2c340ad650c2440d309`: pass, eight targeted Chromium tests plus typecheck, lint and diff check. The reviewer also passed merge head `201a974d074930a3dcce89a5a7c7df32ba65b8fc`; only upstream ARC-06 files changed. No blocking findings remain for this task.

## CodeRabbit review dispositions

- Duplicate save: `persisted` confirms the action receipt. If the profile already saved the target, the original saved record and context remain; the duplicate record ID and context do not appear in reads.
- Overlapping calls: retain the durability observed at entry and acknowledgements received by the current call. A later failed inspection cannot downgrade that confirmed state.
- Recovery conflict: skip the conflicting entry, retain it in the journal and expose its ID through `recoveryConflicts()`. Other acknowledged actions remain recoverable. The conflicting in-memory payload is preserved for explicit resolution.

Targeted CodeRabbit regressions run with `pnpm exec playwright test tests/browser/progress.spec.ts`, covering overlapping acknowledgements, failed inspection, and recovery with a conflicting local action.
