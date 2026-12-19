# #393 independent review of service worker and review vectors

Reviewer role `blind_b`. Scope covers `public/sw.js`,
`scripts/rev01-vectors.mjs`, deleted `src/domain/review-prompt-policy.ts`,
`tests/rev01-vectors.test.ts` and `artifacts/REV-01/`. Base
`04a514498791d32183980c8d4b56a73a41fb4b08`. Other agents' changes were
present in the shared worktree. This is a review of the scoped working-tree
diff, not a review of a committed revision.

## Initial findings

- **RM393-B01 / S2 / open**: `node scripts/rev01-vectors.mjs --check`
  fails. R25 and R26 return `[30,1,false]` in place of
  `[30,17,false]` and `[30,null,true]`. The runner uses the old
  five-step offline example while the current journey accepts the 1.3.0
  schema with 7–9 steps. Use the current candidate projection with a
  bounded 30-edition synthetic calendar and regenerate the report.
- **RM393-B02 / S2 / open**: `tests/browser/offline-recovery.spec.ts`
  successful-update case still expects two caches. Activation now deletes
  previous caches. Update the assertion to one current cache and verify the
  old cache is absent.
- **RM393-B03 / S3 / open**: Explicit ESLint on the vector runner reports
  six `no-undef` errors for `process` and `structuredClone`. Import
  `process` and use `globalThis.structuredClone`; run the targeted lint.
- **RM393-B04 / S4 / open**: The last sentence of
  `artifacts/REV-01/README.md` still refers to plan shapes after removal
  of the prompt planner. Describe the remaining scheduler and attempt
  vectors instead.

## Static assessment

The active worker validates the current manifest and each current asset
with SHA-256. Missing or corrupt current assets trigger a verified online
repair or a 503 when repair is unavailable. An install failure rejects
before activation and leaves the active cache intact. Activation removes
other caches, and requests outside the current manifest go to the network.
This deliberately removes offline fallback for old tabs. It does not
remove current-build offline recovery. The deleted planner was a pure
proposal, and the remaining vector runner no longer imports or emits
migration or withdrawal plans.

The existing offline browser suite covers corrupt/version/quota failed
updates and current-cache eviction/repair. Run it again after the cache
count assertion is corrected. The remaining snapshot vectors exercise
refusal of mismatched or missing snapshots.

## Initial fingerprint

Scoped diff SHA-256
`d33df001445bdec752d1bfef9bfdeaa2a40e742dda9b656dec7122de7cfa5058`.
Reproduce with

```sh
git diff --binary HEAD -- public/sw.js scripts/rev01-vectors.mjs src/domain/review-prompt-policy.ts tests/rev01-vectors.test.ts artifacts/REV-01 | shasum -a 256
```

The fingerprint includes tracked scoped changes only. Recheck against the
final revision after the author addresses findings.

## Recheck

- **RM393-B01 / resolved**: The runner uses the current candidate projection
  and re-dates its first 30 editions. R25/R26 and the remaining vectors pass
  `node scripts/rev01-vectors.mjs --check`. The report checksum passes
  `shasum -a 256 -c artifacts/REV-01/SHA256SUMS`.
- **RM393-B02 / resolved by inspection**: The browser test now checks one
  cache and verifies the previous cache is absent. Full browser execution
  remains a separate CI check.
- **RM393-B03 / resolved**: Targeted ESLint passes for the runner and test.
  The runner imports `process` and uses `globalThis.structuredClone`.
  The CI lint job now includes both files. The focused Vitest test passed.
- **RM393-B04 / resolved**: The README now describes scheduler and pinned
  attempt behavior.

Recheck scoped diff SHA-256
`4ca59fb0be44cdda1aaeb525f63bbf383bf0f2fe51a95da74e8ddbd295d67d42`.
Reproduce with

```sh
git diff --binary HEAD -- public/sw.js scripts/rev01-vectors.mjs src/domain/review-prompt-policy.ts tests/rev01-vectors.test.ts artifacts/REV-01 tests/browser/offline-recovery.spec.ts | shasum -a 256
```

The fingerprint excludes this review artifact and unrelated shared edits.
