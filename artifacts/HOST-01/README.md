# HOST-01 · Static hosting handoff

[Issue #203](https://github.com/benyue1978/fun-withus-bm-boleh/issues/203) adds [Vercel configuration](../../vercel.json) for the Vite static build. The source baseline is `836ff98e42c531f09261ec68aaecbc3204ec52b9`. The [verification record](verification.json) pins the configuration bytes. The linked PR records the exact revision.

## Routing and caching

The build runs `pnpm build` and publishes `dist`. Existing static files retain their normal filesystem responses. Explicit rewrites serve the app shell for `/learn`, its archive, puzzle, feedback, spark, review, pocket and progress routes, and `/smoke`. The root is the static index. Unknown routes and missing content or asset paths have no shell rewrite and should return 404. Query strings remain on the requested learner URL.

The shell, service worker, offline manifest and web manifest request revalidation. Only Vite's hash-named JavaScript and CSS and the SHA-256-named learner projection and evaluator receive immutable caching. The offline worker still verifies the manifest and every asset. The local build check compares the emitted bytes against those hashes.

## Official references

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) describes the Vite preset and SPA rewrites. This configuration uses bounded routes instead of the example catch-all.
- [Static configuration](https://vercel.com/docs/project-configuration/vercel-json) documents build/output settings, rewrite precedence and response headers.
- [Git configuration](https://vercel.com/docs/project-configuration/git-configuration) documents that automatic Git deployments default to enabled and that `git.deploymentEnabled: false` disables them for all branches.
- [Vercel JSON schema](https://openapi.vercel.sh/vercel.json) was downloaded and validated with a Draft 4 validator on 2026-12-16. Its SHA-256 at validation was `689d72a84b28ee5d488ce4ff8d0c206709de3bc95ff5ab0de99515f95bee77bb`.

## Local verification

From the repository root with the pinned Node and pnpm toolchain installed

```sh
node artifacts/HOST-01/verify.mjs --config-only
node artifacts/HOST-01/verify.mjs
pnpm exec vitest run tests/host-static.test.ts
pnpm build
git diff --check
```

The verifier models only the exact source patterns used here. It exercises missing paths and header rules, builds an isolated production bundle, checks all offline asset hashes and checks the Vercel Production guard. It does not establish hosted routing or CDN behavior. For an independent official-schema check, download the schema above and validate `vercel.json` with a Draft 4 JSON Schema validator.

## Launch boundary

No Vercel project, Preview, Production deployment or domain is created by this task. Automatic Git deployments are disabled for all branches in `vercel.json`. Manual or CLI deployments require separate authorization and are outside this setting. The internal candidate rejects `VERCEL_ENV=production`. A later separately authorized launch must establish the public content, qualified editorial, rights and learner-validation gates, review hosted routing and headers, and explicitly authorize a project and deployment. Merge alone grants no launch authorization.

## Review

Independent review recorded on linked PR. No hosted checks have been performed.

## Findings and disposition

- HOST01-R2 · S2 · fix implemented. The default Git configuration could trigger automatic deployments if the project were connected. `git.deploymentEnabled: false` disables automatic deployments for every branch, with a local regression assertion. Independent recheck is recorded on the linked PR.

- HOST01-R1 · S3 · deferred. Hosted routing and CDN header behavior have not been observed because no Vercel project or deployment is authorized. The release reviewer should verify these during the separately authorized launch handoff. Local rule simulation and schema validation provide bounded evidence only.
- No additional S1 or S2 findings were identified in the local checks. The linked PR records the independent static-host review and any recheck.
