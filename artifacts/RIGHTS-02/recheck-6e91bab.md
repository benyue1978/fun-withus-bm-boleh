# RIGHTS-02 audit pin recheck

Reviewed `6e91babefc677e48f91373d7e2d0a8a942df1661`. The change updates only the QA-01 expected report’s package.json dependency hash. The new value `51ca5869a23d06d0a71bab88fc6c0f21e4315097e7bc6afaee1d6ded15c7a797` matches the SHA-256 of the committed package.json after the lint command update.

`pnpm content-audit`, `pnpm lint`, `node scripts/verify-rights-02.mjs`, `node --test tests/rights-02.test.mjs` and `git diff --check` passed. Independent disposition passed for the pin correction.
