# OFF-01 · Offline cache and recovery

[Issue #61](https://github.com/benyue1978/fun-withus-bm-boleh/issues/61) implements versioned offline caching on the static PWA. The accepted VS-04 progress adapter is on main at `00cb11d636e117ea976300ab8070e8bf37c68de3`. The branch also incorporates EXP-01 at `fbc168b11825ace9c2def6b200d8bd0d54e70e62` for the clean-profile transfer test.

## Cache behavior

The Vite build writes a manifest of the static files and their SHA-256 values. It pins the manifest hash, build ID and pack version into the worker. Pack files have versioned paths. The original smoke fixture path remains available for existing clients. The build writes the manifest after copying the pack.

The worker verifies the manifest and each asset before marking the cache complete. A failed fetch, checksum, pack version or storage write leaves the previous cache available. After a successful activation it retains the previous bundle for open tabs requesting older assets. Cached responses are checked before use. Missing entries can be repaired online only against the pinned hashes. An incomplete cache returns a recovery message when repair is unavailable.

The shell reports failed updates and retains the stale notice across reload where local storage is available. The notice clears when a different verified build becomes active. Cache storage is separate from the progress database. The worker never deletes or rewrites progress.

[Example build manifest](offline-manifest.example.json) was generated with `BUILD_ID=off01proof pnpm build`. Its SHA-256 is `b9f5b9fe84f9b1891fa041ceeef2ac6d32ccca0ca80e01936d541bd83f5a0efc`. A normal build uses its Git or CI build ID. The [offline example](../../public/content/offline-example-v1.json) is the learner projection of the pinned v1.2.0 synthetic complete-pack fixture. The browser test checks it against the accepted projector. The private evaluation manifest is supplied by the test runner only and is absent from the production build. The neutral shell does not implement learner screens or a released content pack.

## Interruption report

[Browser scenarios](../../tests/browser/offline-recovery.spec.ts) run against the production build in Chromium. A local test server injects corrupt responses, version mismatch and a quota exception during installation.

| Interruption | Observed result |
| --- | --- |
| Corrupt asset or wrong pack version | Update becomes redundant, old cache remains, stale notice survives reload and confirmed progress is readable offline. |
| Quota during install | Candidate cache is removed, old cache remains usable and confirmed progress is readable. |
| Successful update | New bundle activates, previous cache remains available and confirmed progress survives offline reload. |
| Evicted pack entry | Offline request returns 503 with a visible recovery notice. Reconnection repairs the verified entry and progress remains readable. |
| Disabled IndexedDB | The shell remains available and the progress adapter returns a memory-only outcome with a reload loss warning. A neutral test status presents the warning visibly. |
| Journaled action followed by offline reload | The pending action is recovered and retried to persisted. An unjournaled memory-only action is absent after reload. |
| Clean profile | After deleting the content caches and taking the browser offline, the EXP-01 export is validated, previewed and applied to a clean progress store. Both stores export the original file without loss, and repeat import reports duplicates. |
| Offline reading and choice | After an offline reload, a test-only browser harness reads the cached learner projection, submits valid and invalid selections to the accepted portable evaluator, and resolves the feedback copy. The projection has no answer routes or answer ID. The evaluator manifest is injected only for the test. |

The tests use synthetic records. Storage eviction and quota are simulated by deleting a cache entry and throwing a quota exception. The disabled IndexedDB case simulates the browser restriction. These checks cover Chromium and cannot establish storage durability after device failure or browser eviction.

## Reproduce

From the repository root with the pinned toolchain and Chromium installed

```sh
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
pnpm browser-smoke
git diff --check
```

The local run passed all six commands. The browser suite passed 31 tests. To run the focused interruption scenarios, use `pnpm exec playwright test tests/browser/offline-recovery.spec.ts --workers=2`.

## Review fixes

The independent review identified OFF-R1 (S2, selection and evaluation), OFF-R2 (S2, offline transfer ordering), and OFF-R3 (S3, visible warning evidence). The browser scenarios now exercise the portable evaluator and feedback through a test-only harness, perform transfer after eviction while offline, and show the memory-only warning in a neutral status element. Independent recheck remains pending.
