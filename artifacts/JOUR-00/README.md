# JOUR-00 — Verified edition story openings

Issue [#107](https://github.com/benyue1978/fun-withus-bm-boleh/issues/107) adds the local fact required by the MVP completion rule. A completed edition also requires five distinct correct puzzle steps for the same content version. Opening a story alone never completes an edition.

## Contract and recovery

[EditionOpen](../../src/domain/edition-progress.ts) binds the profile, edition, linked Spark, content version and pack checksum. Its length-prefixed identity separates versions and packs. The first opening is recorded only after [SparkReading](../../src/components/SparkReading.tsx) verifies the linked story, target, highlight span and body checksum and displays the story. The caller must supply a validated learner projection. The development bridge loads the bound synthetic pair and uses the same local repository.

[EditionOpenStore](../../src/learner/edition-open.ts) retains the same action on retry. The [IndexedDB adapter](../../src/adapters/indexeddb-progress.ts) journals writes and resolves competing first opens without duplicating the record. A failed confirmation blocks finishing and exposes retry. Journaled and session-only failures have distinct messages. A journaled action can be recovered on reload. Session-only work may be lost if the tab closes or reloads.

[Progress format 1.3.0](../../src/domain/progress-export.v1.3.schema.json) adds `editionOpens` to the previous progress collections. Validation rejects unknown fields, mismatched identities and duplicate records. Import preview preserves local conflicts and supports idempotent reimport. Readers retain formats 1.0.0–1.2.0. No learner text, editorial status or remote storage is added.

## Verification

[Domain and transfer tests](../../tests/edition-open.test.ts), [Spark tests](../../tests/spark-reading.test.tsx) and [native browser tests](../../tests/browser/edition-open.spec.ts) exercise validation, retries, interrupted commits, portable import and the verified story opening. The browser journey uses synthetic content. Run the following commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke --workers=4
shasum -a 256 -c artifacts/JOUR-00/SHA256SUMS
git diff --check
```

The exact-head independent review and hosted checks are recorded on the linked pull request. The screenshot evidence covers the new unconfirmed-opening and retry state at mobile and desktop widths. Real assistive-technology and learner validation remain separate work.

The live source and backlog checksums in affected packets track this integration. The historical ARC-02B manifest retains its original backlog pin because ARC-03 binds those exact bytes.
