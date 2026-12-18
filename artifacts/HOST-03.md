# HOST-03 · Separate production launch decision

[Issue #316](https://github.com/benyue1978/fun-withus-bm-boleh/issues/316) adds a build-time gate for an explicitly authorized Vercel Production project. No project, deployment or approval is created. Both checked-in release and launch configurations remain disabled. Automatic Git deployments remain disabled.

## Contract

A local `BM_PACK_MODE=public-v1` build requires the existing public authorization and all its evidence. When Vercel system variables identify a hosted build, only the production environment is accepted. The build additionally reads `content/production-launch.json`, whose authorization path is null by default.

A separately approved launch record has formatVersion 1, decision approved, a nonempty authority, environment production, the exact Vercel projectId, the public releaseId, buildSha256 and publicAuthorizationSha256. The last two bind the source fingerprint and exact public authorization bytes. The build requires a matching `VERCEL_PROJECT_ID`. Public authorization and its content, evidence and fingerprint are still verified.

Enable automatic exposure of Vercel system environment variables for the project. [Vercel documents these variables](https://vercel.com/docs/environment-variables/system-environment-variables). A build with no system variables is treated as local, so the host configuration must be independently checked. The record is an assertion and cannot authenticate its author. Release owners must independently verify authority, evidence and project settings before committing a decision. Never put credentials in the record.

## Verification

The synthetic build test exercises a complete local production-mode build with a matching synthetic decision, missing approval, wrong project, preview, stale source and stale evidence. It also verifies offline asset hashes. This does not establish actual hosted behavior or authorize deployment. Hosted routes, caching, offline updates and rollback still require separately authorized verification.

Run `node --test tests/public-release-build.test.mjs tests/public-release.test.mjs` and the repository CI checks. Synthetic approvals remain confined to temporary test checkouts.

## Learner bundle parity

The public path now carries the same topic titles and bound morphology descriptors as the local candidate. The checked-in registry is generated from the pinned PACK-04 assembly and checked against all 15 authored descriptors. A different content version must supply its own reviewed, matching registry and obtain fresh authorization. No editorial fields enter the learner metadata.
