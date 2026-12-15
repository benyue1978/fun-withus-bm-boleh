# FIX-02 progress portability compatibility

Issue [#126](https://github.com/benyue1978/fun-withus-bm-boleh/issues/126). Based on main `f4d10aea41ae4c10953ad60216f2dc7e8264a52e`. The accepted [EXP-01](../EXP-01/README.md) revision is `fbc168b11825ace9c2def6b200d8bd0d54e70e62`. This report exercises the current adapter and its versioned portable contract against synthetic historical and current inputs.

## Matrix

| Input | Pack reference | Export after import |
| --- | --- | --- |
| [EXP-01 original](fixtures/exp-01-original.json) | Original opaque `synthetic-content-v1` | 1.0 |
| [Historical 1.0](fixtures/historical-pack-v1.1-progress-v1.0.json) | Synthetic 1.1 pack | 1.0 |
| [Historical 1.1](fixtures/historical-pack-v1.1-progress-v1.1.json) | Synthetic 1.1 pack, review record | 1.1 |
| [Current 1.2](fixtures/current-pack-v1.2-progress-v1.2.json) | Synthetic 1.2 projection and evaluator, historical attempt and pinned session | 1.2 |
| [Current 1.3](fixtures/current-pack-v1.2-progress-v1.3.json) | Synthetic 1.2 projection, pinned session and edition open | 1.3 |

Each case uses a fresh native Chromium IndexedDB database, imports the fixture, exports it, repeats the import, and imports the exported file into a second clean database. The test compares the resulting records and version references, previews and applies a conflicting historical attempt without overwriting it, and verifies that an unknown format is rejected without altering storage. The additional interrupted edition-open test injects a transaction failure, checks the excluded journal count, recovers and retries, then imports the confirmed export into a clean database.

The [outputs](outputs/) contain actual exported files and per-case result summaries. [SHA256SUMS](SHA256SUMS) pins the input, output, test and relevant source files. Fixtures are synthetic and generated from the accepted EXP-01 example, the repository's 1.1 conformance pack, and the 1.2 offline projection and evaluator manifest. No private learner data is used.

## Reproduce

From the repository root, install the pinned toolchain and Chromium as documented in the repository, then run

```sh
pnpm exec vitest run tests/fix02-compatibility.test.ts
FIX02_BASE_URL=http://127.0.0.1:4197 pnpm exec playwright test --config playwright.fix02.config.ts --workers=1
shasum -a 256 -c artifacts/FIX-02/SHA256SUMS
```

The normal browser-smoke suite runs these tests against the repository's development server on port 4174. The isolated config starts port 4197. To regenerate the checked-in fixture and export bytes deliberately, add `FIX02_WRITE_INPUTS=1` to the Vitest command and `FIX02_WRITE_EVIDENCE=1` to the isolated Playwright command, then review the diff and regenerate the checksum list.

## Boundaries and findings

The portable contract preserves opaque historical content references and snapshots. A 1.0 file cannot establish a missing pack checksum or reconstruct unavailable historical content. The 1.1 case verifies transfer of a historical review record; it does not open an old learner pack in the current runtime. Current sessions and edition opens retain their pinned references. The export version follows the collections present, so an empty newer collection does not force a newer export version. Pending actions and local receipts stay outside the file. Profile identity conflicts and malformed or unsupported files remain subject to the existing import policy.

No compatibility defect was observed in these cases. This is a bounded synthetic browser test, not evidence of cross-device synchronization, every possible historical file, or recovery of unavailable content. Independent portability review of this candidate remains pending.

## Verification

`pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, and `pnpm build` passed on the candidate based on `f4d10ae`. The isolated browser run passed 6/6 and the full `pnpm browser-smoke` rerun passed 112/112. The first full run had one unrelated persisted-review route-fetch response-disposal failure (111/112); its focused test passed 8/8 on repetition. The build reports the existing large-chunk warning. The focused test files also pass ESLint, and `git diff --cached --check` passes.
