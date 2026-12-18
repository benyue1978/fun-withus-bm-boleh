# HOST-04 · Bounded learner route hosting

Issue #329. Baseline `a0d719acd63c6ec975725fac0c3eca00a8e661ba` has configuration SHA-256 `53cc01e100e049fc6342fe4fe59222fbccba125a91fb460316fa5c3ad432ec89`. The app recognizes explore, practice and credits, and the study entry is conditional on an approved study plan. Direct requests to these paths have no matching rewrite in the baseline configuration.

Reproduce the baseline failure from the repository root.

```sh
git show a0d719acd63c6ec975725fac0c3eca00a8e661ba:vercel.json > /tmp/bm-host04-baseline.json
node artifacts/HOST-04/verify.mjs --config-only --config=/tmp/bm-host04-baseline.json
```

The verifier exits with an assertion identifying the four missing routes. Run the current checks with

```sh
node artifacts/HOST-04/verify.mjs --config-only
node artifacts/HOST-04/verify.mjs
pnpm exec vitest run tests/host-static.test.ts
```

The full check builds in a temporary directory and checks asset hashes, cache rules and the Production guard. The route model allows only explicit rewrites, preserves files and checks that missing assets and unknown routes remain 404. It does not verify a hosted deployment. Automatic Git deployment remains disabled and Production remains guarded. HOST-01 evidence is preserved as historical evidence.

## Vercel project setup

The empty project `fun-withus-bm-boleh` was created and its settings inspected. The framework is Vite, Node is 24.x, the build command is `pnpm build`, the install command is `pnpm install --frozen-lockfile`, and the output directory is `dist`. The `vercel ls` inspection showed no deployments.

Project setup does not authorize launch. Hosted routing, cache behavior, offline updates and rollback remain unverified until a separately authorized deployment. Production deployment remains disabled in the repository configuration.
