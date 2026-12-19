# Public compatibility independent recheck

Reviewer `val_independent_review` checked #353 at `4329b02ab9e561de82445b1ab9ec18ecb7ce35c0`, including implementation `b551b7c`, browser spec `aa7bdeb` and test configuration. I did not author these changes.

## Evidence

The browser spec clones the repository into a temporary directory, writes explicitly synthetic authorization, builds with Vite in public-v1 mode and serves the resulting output on a free local port. It imports a synthetic historical file through the visible file input and confirmation controls. It checks partial lesson resume at step 2, a completed eight-step lesson in the archive, and review feedback for an old due prompt. This exercises the public build path with synthetic authorization, not a real rights or editorial decision.

The public derivation runs after the authorization gate, compares the exact transformed content and evaluator routes, checks version checksums and binds the generated registry to source and target identities. The runtime rejects mismatched references and defaults to no mapping when unconfigured. Vitest explicitly injects the pinned internal mapping for its tests; this does not supply public authorization. The Node test covers changed content, forged checksums, relabeled versions and an unconfigured Vite runtime, plus wrong historical checksums and missing source sessions. The browser spec exercises the successful path; wrong-version rejection is covered at the unit boundary.

## Independent run

Cloned the committed branch to /tmp/lf-review-wmKs21 and linked the installed dependencies. At the exact revision above, all commands exited 0.

* `node --test tests/lang-fix-01.test.mjs` — 4 passed.
* `pnpm exec vitest run tests/lang-fix-progress.test.ts` — 6 passed.
* `pnpm exec playwright test tests/browser/lang-fix-public.spec.ts --workers=1` — 1 passed.

Logs are /tmp/lf-exact-unit.log, /tmp/lf-exact-vitest.log and /tmp/lf-exact-browser.log. No new blocking finding in these paths. Coverage is one synthetic public browser journey and targeted unit cases. No real authorization, qualified language assessment or launch decision is established.
