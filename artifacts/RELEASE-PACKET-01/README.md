# Release handoff · #439

The [manifest](manifest.json) records the current blocked handoff. Content pack 1.3.6 is an opt-in local candidate. The default build remains 1.3.4 and hosted candidate builds are rejected. No public deployment or launch authorization has occurred.

## Reproduce

Run `node scripts/build-release-reviewed-01.mjs --check`, `node scripts/verify-release-packet-01.mjs --check`, then `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build` and `pnpm browser-smoke`. The smoke command covers the default application and the local successor journey. Use `BM_PACK_MODE=release-successor-01 pnpm build` for the local candidate build. These checks establish reproducibility and behavior within their test coverage. They do not establish public rights.

## Remaining release work

1. Resolve the source-specific holds in [rights decisions](../RELEASE-RIGHTS-DECISIONS-01/README.md). Match the actual learner fields to the cited passages, record provenance and permissions for original and third-party expression, and replace material whose rights cannot be established. Record asset and font grants and distribution notices. A source URL or absence of text overlap does not establish permission.
2. Build and independently review the final credits and rights records against the exact shipped projection. Rebind editorial evidence for every changed learner-facing field and sidecar to the final subject and revisions. Keep internal review status out of the learner application.
3. Run the public release checks against the final subject, including privacy, offline behavior, accessibility and rollback. Record the resulting hashes and independent review. Agent editorial review is not legal permission or real learner validation.
4. Once blockers are resolved, request the owner's explicit launch authorization. Only then enable the production deployment path and verify the hosted site, routing, headers and offline recovery. No preview is required.

The [rights inventory](../RELEASE-RIGHTS-01/README.md) and [source checks](../RELEASE-EXPRESSION-CHECK-01/README.md) retain limitations and supporting evidence. This handoff is not a public release approval.
