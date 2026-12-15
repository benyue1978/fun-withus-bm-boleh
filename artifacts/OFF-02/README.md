# OFF-02 — Offline cache status ordering

Issue [#87](https://github.com/benyue1978/fun-withus-bm-boleh/issues/87). OFF-01 is accepted on main. Baseline `f41f400f24fd8b6eafd0eec6cb8b508a9a87e6c6`. This change affects status reporting and verification coordination in the neutral shell and service worker. It does not change stored progress or introduce player UI.

## Evidence and behavior

[Run 49514451558, attempt 1](https://github.com/benyue1978/fun-withus-bm-boleh/actions/runs/49514451558/attempts/1) returned 503 for the evicted asset but the incomplete warning was absent at the assertion. A synthetic Chromium reproduction on the previous code showed that an offline event or stale READY message could overwrite the warning. The exact event order in that CI run is unknown.

The client numbers verification requests. A cache invalidation immediately shows the warning and invalidates earlier requests. Only the latest correlated, successful full-cache verification clears it. Online, offline, controller changes and worker cache-change notifications request verification. The worker announces a change after repair, and verifies the complete pinned manifest and assets before reporting readiness. Legacy uncorrelated READY messages cannot clear the warning. A legacy uncorrelated INCOMPLETE can show the warning without causing a request loop. Update failures remain recorded while the incomplete warning takes priority.

[Browser scenarios](../../tests/browser/offline-recovery.spec.ts) cover held and reordered messages, an offline event, an uncorrelated READY, a fresh successful verification, and real eviction followed by online repair with progress retained. The held-message test simulates ordering. The repair test uses the real worker and cache. Neither establishes behavior in every browser or proves the original CI event order.

## Verification and review

Run `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build`, `pnpm browser-smoke` and `git diff --check`. Use `CI=1` for browser tests to start the worktree's own servers. The focused run is `CI=1 pnpm exec playwright test tests/browser/offline-recovery.spec.ts --workers=2`.

Independent reviewer `/root` passed `c54eaacc7d9a252889f9df084cbe024af84d7a19`. The reviewer checked generation invalidation, stale and legacy replies, online/offline ordering, real repair, tests and hashes. No S1 or S2 findings remain. The packet-only commit records the review.

| Finding | Severity | Evidence | Disposition and recheck |
| --- | --- | --- | --- |
| OFF02-R1 | S2 | Prior code allowed offline or stale READY to overwrite the incomplete warning. | Fixed in `c54eaac`; independently rechecked and passed by `/root`. |

Local verification passed on 2026-12-15. Unit tests passed 42 Vitest and 48 Node cases. Browser smoke passed 35 Chromium cases, including the focused offline suite. Content audit retained its synthetic candidate blockers. The first non-CI browser run reused another worktree's server and failed with missing local build output and a refused connection. A clean CI-mode run started its own servers and passed.

[SHA256SUMS](SHA256SUMS) pins the changed implementation, browser test and backlog.

After integrating main through `070b6e0`, the full checks passed again. Integration retained the historical ARC-02B checksum file because ARC-03 pins its exact bytes. Live ENG-01/03 backlog pins were refreshed for the merged backlog. The reviewed OFF-02 implementation and browser test are unchanged.
