# PWA-UPDATE-01

Issue [#405](https://github.com/benyue1978/fun-withus-bm-boleh/issues/405) fixes a reproduced offline failure when a new service worker activates while an older tab still needs lazy chunks.

The worker retains up to three complete builds, verifies the retained manifest identity and asset bytes, and only serves immutable asset names from retained caches. Cleanup keeps one prior build when no app windows remain. A fourth update is deferred until older windows close. A restored back/forward-cache page checks its exact cached build before allowing navigation. If unavailable, it offers a verified current-shell reload with confirmation or a reconnect/retry path. Saved progress remains local. An unfinished reply may be lost on an explicitly confirmed reload.

## Verification

- `tests/browser/offline-update-clients.spec.ts` covers multiple builds, offline lazy assets, integrity, bounded retention and rollback with the patched worker.
- `tests/browser/offline-bfcache.spec.ts` covers restored-session verification, cache repair and inert navigation. Chromium may evict BFCache under memory pressure; the test records when it uses a simulated persisted event.
- `tests/browser/offline-recovery.spec.ts` covers existing recovery paths.
- [320px synthetic restore notice](restore-320.png) uses the neutral smoke shell. Width checks cover 320, 768 and 1440px.

A rollback must retain the patched worker logic while restoring the prior app/content. Deploying a pre-fix worker can still delete newer caches. Previously shipped legacy pages cannot be retroactively given the restored-session handler. Real hosted rollback, device storage eviction and mobile browser behavior still require validation before launch.
