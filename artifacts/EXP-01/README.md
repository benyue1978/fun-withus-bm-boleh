# EXP-01 progress export and import

Issue [#60](https://github.com/benyue1978/fun-withus-bm-boleh/issues/60) is based on main `00cb11d636e117ea976300ab8070e8bf37c68de3`. The accepted [ARC-02 contract](../../docs/architecture/content-versioning-and-interactions.md) and [ARC-04 port](../../docs/architecture/progress-and-event-ports.md) define version and history boundaries. VS-04 supplies the local journal and receipts.

## Operation

The `bm-boleh-progress-export` version `1.0.0` file contains one profile, committed attempts with immutable snapshots and saved targets. The illustrative 0.1.0 example in the portability map is not a supported import format. The [JSON schema](../../src/domain/progress-export.v1.schema.json) and runtime validator reject unknown fields, unsupported versions, invalid UTC instants, invalid zones, duplicate IDs and mismatched profile references. Content IDs and versions are retained as supplied. Resolving their historical content requires the corresponding pack or the stored snapshot.

Initialize a new guest profile with `initializeProfile` before exporting. `exportProgress` returns a validated file and counts of excluded journaled and memory-only actions. Disclose these counts before the user chooses to export. Use `serializeProgressFile` for JSON. Research consent, research events, receipts and pending actions never enter the file. The initial adapter supports attempts and saves; review events will require a versioned extension when review persistence exists.

`previewImport` accepts JSON text or a parsed file and reports additions, duplicates, conflicts and a possible profile clock update. `applyImport` revalidates the file, checks its preview fingerprint and recomputes the plan in one transaction. A changed plan requires a new preview. Conflicting records are skipped and reported; a conflicting profile identity or timezone blocks the entire import. The later clock high-water mark wins. Existing records are never overwritten. Pending local record IDs block imports of those IDs. Repeating the import produces duplicates without extra effects.

The IndexedDB upgrade from version 1 to 2 adds a profile store and preserves existing progress. The [synthetic fixture](synthetic-progress.v1.json) round trips through a clean database with an identical parsed file. No learner data was used.

## Verification

| Command | Result |
| --- | --- |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Pass |
| `pnpm unit` | Pass, including schema and rejection vectors |
| `pnpm content-audit` | Pass |
| `pnpm build` | Pass |
| `pnpm browser-smoke` | Pass, 21 Chromium tests |
| `git diff --cached --check` | Pass |

Browser coverage includes clean and repeated imports, conflicting records, stale and modified previews, pending work, excluded export counts, version 1 upgrade and clock high-water behavior. The browser test compares the exported file with the synthetic input. Independent portability review remains pending.

## Output hashes

| Path | Git blob | SHA-256 |
| --- | --- | --- |
| `src/domain/progress-export.v1.schema.json` | `342d0b472cbfb2a3b5b4085ecd507fd7bad9afae` | `f87db56299d06fb82c575209b200dc447dca44832c7f9d6e4dddb9ce4f85866e` |
| `src/domain/progress-transfer.ts` | `a8f4b0d79c3a422edf5f0c86e2bf426e3dfde365` | `73f56b4c4fc7e207940391e92ad4ad9cd9e2efd22ea89a03e0a454d214c1fb18` |
| `src/adapters/indexeddb-progress.ts` | `e8787a8e23c048fd0649568584fbfaf8edb0f4e1` | `74e7b3c3ffd7c58d2abea4bab7e5614354e1f1978a111d776e0876e317b21bd5` |
| `artifacts/EXP-01/synthetic-progress.v1.json` | `76eb7b61df44af7a277e8fad1910cf84a6e0a5bb` | `ef8143f4cf2f3ccdb8a1284b5d62cf435e74b808a41512eaff563f56eeb21ca0` |
| `tests/progress-transfer.test.ts` | `8b38dda3bae10a121540b02765ef53fbbe5ddebc` | `25cbd72436affb85e15ba343399a0a847a083c329a6badce554a80039a09ac4b` |
| `tests/browser/progress-transfer.spec.ts` | `b82559e3d948b0e783f51d1b6864bd5f67003b2a` | `e41e59ee0e8abff4c502b7be6239d8f4fd0363ee407d57079c29d4b71d5199dc` |
