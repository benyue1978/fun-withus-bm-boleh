# Candidate engineering QA · Issue #229

[Issue #229](https://github.com/benyue1978/fun-withus-bm-boleh/issues/229) requests production build, offline recovery, migration, responsive paths, keyboard and assistive technology evidence.

## Subject and scope

Source revision `b0ea085b1ccc1ffb70a4d0417aab3483feb7a9af` (origin/main at intake). This evidence commit adds documentation only. Node 24.21.0, pnpm 12.9.1, local macOS, Playwright Chromium. Dependencies are the content batches through [CONTENT-02H](../CONTENT-02H/README.md), [LONG-01](../LONG-01/README.md) and [UX-02](../UX-02/README.md). [LONG-02](../LONG-02/README.md) is also present. No deployment or launch authorization is implied.

## Executed checks

| Command | Result |
| --- | --- |
| `pnpm lint` | Exit 0 |
| `pnpm typecheck` | Exit 0 |
| `pnpm unit` | Exit 0; Vitest 52 files / 196 tests, Node tests 48 passed |
| `pnpm content-audit` | Exit 0; 3/3 structural schema versions, 3 synthetic candidates blocked, 90 Spark word-count findings, 25 ARC-03 cases. Does not establish release eligibility. |
| `pnpm build` | Exit 0; default mode selects the local assembled internal candidate, with a large-chunk warning. The browser smoke suite separately uses explicit unconfigured and synthetic modes. |
| `pnpm browser-smoke` | Exit 0; 214 passed, Chromium, four workers. |
| `BM_PACK_MODE=public-v1 BM_BUILD_DIR=node_modules/.cache/candidate-qa-public pnpm build` | Exit 1, “Public release disabled”. No public authorization configured. |
| `node --test tests/public-release-build.test.mjs` | Exit 0; 2 passed. Builds a temporary clone with synthetic authorization, verifies manifest hashes and service-worker binding, and tests rejection of stale subjects and unauthorized deployment. No actual authorization was created. |

## Journey and accessibility coverage

The browser suite includes the following existing tests. Test fixtures and modes vary, so results cannot establish an authorized public release.

- `offline-recovery.spec.ts` tests corrupt, version and quota update failures retaining the prior cache and progress. `production-journey.spec.ts` exercises the gated production journey and offline reload.
- `fix02-compatibility.spec.ts` tests historical files, round trips, duplicate imports, conflicts, unknown versions and interrupted writes. `progress-file-transfer.spec.ts` covers confirmation, cancellation and invalid files.
- `assembled-candidate.spec.ts` exercises entry at 320, 390, 768 and 1440 px and keyboard interaction with the assembled internal candidate. `story-discovery.spec.ts` and `topic-practice.spec.ts` cover responsive discovery and practice. `progress-file-transfer.spec.ts` covers narrow layouts.
- Browser tests use role/name locators, keyboard Space/Enter, focus assertions, status/alert checks and ARIA snapshots where implemented. These are automated semantic checks. Real screen-reader speech, navigation and device behavior remain unverified.

## Limits and review

The browser suite includes synthetic and internally gated content. Public build acceptance requires separate authorization and evidence. No real-device, hosted cache/rollback, qualified Malay review, rights clearance or learner study was performed here. No independent review is claimed by this author. Independent reviewer must assess static, temporal, journey, process and portability lenses against this exact source and evidence revision, record findings and recheck fixes. S1/S2 findings remain blocking until independently resolved.
