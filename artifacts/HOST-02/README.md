# HOST-02 · Existing Vercel project, read-only check

[Issue #356](https://github.com/benyue1978/fun-withus-bm-boleh/issues/356). Observation at 2026-12-19 04:07 UTC against repository revision `b33162b16dd668153064e07a633bc6eae4a04240`. No project, deployment, domain, environment variable or setting was created or changed.

## Observed project

Authenticated Vercel CLI 62.2.0 found `fun-withus-bm-boleh` in `benyue1978s-projects`. Project inspection reported Vite, Node 24.x, `pnpm build`, `pnpm install --frozen-lockfile`, output `dist`, and the default root directory. The project API reported `autoAssignCustomDomains: true` and no deployment targets. The deployment listing returned no deployments. Git repository linkage and environment variable values were not verified. No credentials were recorded.

These settings match the static build shape in [vercel.json](../../vercel.json). Its SHA-256 at the source revision is `d92eef1b0be5e89c1ca4f0f8e548c0c302fa030f98a9ecf058a51294dd58964f`. Automatic Git deployments are disabled in the repository configuration. This observation does not prove the settings will remain unchanged or that hosted routing, headers, cache updates or rollback work.

## Local production guard

With Node 24.21.0 and pnpm 12.9.1, a local build using `VERCEL=1 VERCEL_ENV=production` and the default pack mode exited 1 with `Internal candidate is not authorized for Vercel Production`. A second local build with `BM_PACK_MODE=public-v1` and the observed project ID exited 1 with `Public release disabled`. These failures are expected. The current project build command alone cannot publish the internal candidate. The synthetic public-build test passed 2/2 and exercises project-bound approval and stale evidence rejection. Synthetic approval has no launch authority.

## Recheck and launch boundary

Read-only commands, from an authenticated CLI session:

```sh
vercel project inspect fun-withus-bm-boleh --scope benyue1978s-projects
vercel ls fun-withus-bm-boleh --scope benyue1978s-projects
node --test tests/public-release-build.test.mjs
```

Before any deployment, obtain the separate candidate-bound public and launch decisions described in [public release](../../scripts/public-release.mjs) and [launch readiness](../../docs/planning/launch-readiness.md). Recheck the project, deployment settings, domain assignment and exact authorized build command. Only then perform separately authorized hosted route, cache, offline recovery and rollback checks. No Preview or Production deployment was made here. The public readiness decision remains open in #232.
