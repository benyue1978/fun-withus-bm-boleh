# REL-05 · 60-lesson release readiness

[Issue #296](https://github.com/benyue1978/fun-withus-bm-boleh/issues/296) records the accepted local candidate and the outstanding public gates. The [ledger](eligibility.json) is the machine-readable decision. **Public beta remains blocked.** No launch, deployment or public distribution is authorized.

## Accepted inputs

The ledger pins the merged PR heads, merge commits and evidence bytes for PACK-06, VIS-01, TEST-01, WARM-01, USE-01 and the PACK-04 content assembly. The candidate is the 60-lesson local pack, with 448 targets, 896 linked language records and 896 transfer prompts. The runtime reassembles the pinned inputs and emits the projection and evaluator with the hashes in the ledger. The 30-lesson REL-03/04 decisions remain historical and cannot approve this candidate. WARM-01 and USE-01 add optional prerequisite preparation and writing self-assessment to each lesson. Four interaction templates remain; the blueprint maps seven learning task categories onto the four shared interaction templates.

The repository is public. Candidate files are externally accessible and their internal-use status does not establish permission for public use. Agent review and deterministic checks establish the recorded structural and review evidence only. Qualified Malay editing and public rights clearance remain outstanding.

## Build and safeguards

[Build file record](build-files.json) lists all 33 output files, byte lengths and SHA-256 hashes. Two local builds at the pinned baseline with `BUILD_ID=4bd6c64073d9` produced identical files. The tree hash uses UTF-8 JSON of the sorted file records. This is a local toolchain observation, not a guarantee that other platforms emit identical bundles.

The local assembled mode rejects `VERCEL`, `VERCEL_ENV` and `VERCEL_TARGET_ENV`. A real `VERCEL=1 pnpm exec vite build` was rejected with the expected authorization error. No hosted deployment was created. The separate hosted configuration and its local checks are recorded in [HOST-01](../HOST-01/README.md).

## Verification

```sh
node scripts/verify-rel-05.mjs --guard
# With the pinned baseline available in the local Git object store
node scripts/verify-rel-05.mjs --git --guard
# Reproduce the recorded local build on the same toolchain
BUILD_ID=4bd6c64073d9 pnpm build
node scripts/verify-rel-05.mjs --dist
pnpm exec eslint scripts/verify-rel-05.mjs
git diff --check
```

The full local lint, typecheck, unit, content-audit, build and browser-smoke suite passed. Vitest passed 169 cases across 44 files, and Chromium passed 192 tests. The content audit retains its recorded structural blockers for public release.

CI checks the working-tree pins, blueprint task mapping, candidate scope, runtime hashes and hosted guards. Git history and exact build-tree checks are optional because shallow checkouts and platform-specific build output differ. [SHA256SUMS](SHA256SUMS) binds the ledger and build record.

## Decision boundary

The [launch-readiness entry](../../docs/planning/launch-readiness.md) lists the charter's W1, W2, W8 and W10–11 research gates, accessibility and privacy requirements, and the separate hosted and launch decisions. No real participant outcomes or qualified editorial approval have been recorded for this candidate. Thresholds are hypotheses and metrics are unavailable. The 14-day beta does not require 30 days of observation.

The earlier [REL-05 scope review](independent-review.md) and [scope recheck](recheck-0818efc.md) apply to the pre-WARM/USE baseline. The final independent recheck must cover the updated baseline, build and ledger.

Historical findings in [REL-04](../REL-04/README.md) remain scoped to the earlier candidate. Current client findings P06-F1 and P06-F2 are verified in [PACK-06](../PACK-06/independent-review.md). The semantic adaptation recheck is in [PACK-04](../PACK-04/independent-semantic-review.md). Neither constitutes public editorial approval. The local build guard remains in place until a separately reviewed release candidate and explicit authorization exist.
