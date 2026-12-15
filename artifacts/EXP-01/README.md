# EXP-01 progress export and import

Issue [#60](https://github.com/benyue1978/fun-withus-bm-boleh/issues/60) is based on main `00cb11d636e117ea976300ab8070e8bf37c68de3`. The accepted [ARC-02 contract](../../docs/architecture/content-versioning-and-interactions.md) and [ARC-04 port](../../docs/architecture/progress-and-event-ports.md) define version and history boundaries. VS-04 supplies the local journal and receipts.

## Operation

The `bm-boleh-progress-export` version `1.0.0` file contains one profile, committed attempts with immutable snapshots and saved targets. The illustrative 0.1.0 example in the portability map is not a supported import format. The [JSON schema](../../src/domain/progress-export.v1.schema.json) and runtime validator reject unknown fields, unsupported versions, invalid UTC instants, invalid zones, duplicate IDs and mismatched profile references. Content IDs and versions are retained as supplied. Resolving their historical content requires the corresponding pack or the stored snapshot.

Initialize a new guest profile with `initializeProfile` before exporting. `exportProgress` returns a validated file and counts of excluded journaled and memory-only actions. Disclose these counts before the user chooses to export. Use `serializeProgressFile` for JSON. Research consent, research events, receipts and pending actions never enter the file. The initial adapter supports attempts and saves; review events will require a versioned extension when review persistence exists.

`previewImport` accepts JSON text or a parsed file and reports additions, duplicates, conflicts and a possible profile clock update. `applyImport` revalidates the file, checks its preview fingerprint and recomputes the plan in one transaction. A changed plan requires a new preview. Conflicting records are skipped and reported; a conflicting profile identity or timezone blocks the entire import. The later clock high-water mark wins. Existing records are never overwritten. Durable pending, memory-only and in-flight actions reserve their record IDs and saved target identities. Imports report conflicts for those reservations. A local import barrier holds new staging until application finishes. Durable reservations are shared across tabs through IndexedDB. Memory-only actions in another tab are outside the local adapter’s visibility. Repeating the import produces duplicates without extra effects.

The IndexedDB upgrade from version 1 to 2 adds a profile store and preserves existing progress. The [synthetic fixture](synthetic-progress.v1.json) round trips through a clean database with an identical parsed file. No learner data was used.

## Verification

| Command | Result |
| --- | --- |
| `pnpm typecheck` | Pass |
| `pnpm lint` | Pass |
| `pnpm unit` | Pass, including schema and rejection vectors |
| `pnpm content-audit` | Pass |
| `pnpm build` | Pass |
| `pnpm browser-smoke` | Pass, 23 Chromium tests |
| `git diff --cached --check` | Pass |

Browser coverage includes clean and repeated imports, conflicting records, stale and modified previews, pending work, memory and in-flight reservations, cross-tab target reservations, excluded export counts, version 1 upgrade and clock high-water behavior. The browser test compares the exported file with the synthetic input. Independent portability review remains pending.

## Output hashes

| Path | Git blob | SHA-256 |
| --- | --- | --- |
| `src/domain/progress-export.v1.schema.json` | `342d0b472cbfb2a3b5b4085ecd507fd7bad9afae` | `f87db56299d06fb82c575209b200dc447dca44832c7f9d6e4dddb9ce4f85866e` |
| `src/domain/progress-transfer.ts` | `89242fd74a1ff897630da683871590638c7c8959` | `756f4587c074f48c8c1e12beb665779336676cb9c5fd6dfe439ed42996cbae6e` |
| `src/adapters/indexeddb-progress.ts` | `669b23edc9bf76d21ba9330bcde0e4ac1591fc6a` | `e02afd288889467a78894ae9e79a28d2e2808481bd1809abf015b9fb89a9005d` |
| `artifacts/EXP-01/synthetic-progress.v1.json` | `76eb7b61df44af7a277e8fad1910cf84a6e0a5bb` | `ef8143f4cf2f3ccdb8a1284b5d62cf435e74b808a41512eaff563f56eeb21ca0` |
| `tests/progress-transfer.test.ts` | `8b38dda3bae10a121540b02765ef53fbbe5ddebc` | `25cbd72436affb85e15ba343399a0a847a083c329a6badce554a80039a09ac4b` |
| `tests/browser/progress-transfer.spec.ts` | `1c61cb3dd7ec3607e20b66d8f378193127f64b4f` | `02bb95b84119f3ffe44d9231f47c0d0b03e2a11dea84af7ab020a67d49ab79b4` |

## Review dispositions

- EXP01 review finding 1 (S2) — Include memory-only and in-flight actions in the import reservation check. Hold new staging during local import application. Browser regression verifies conflict and successful retry of the original action.
- EXP01 review finding 2 (S2) — Check pending saved target identity across record IDs, including durable actions in other tabs. Browser regression verifies that the original context survives recovery.

Independent recheck remains pending.
