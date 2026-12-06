# ADR-008: Frontend toolchain

- **Status:** Accepted for the MVP scaffold
- **Date:** 2026-12-06
- **Decision owners:** Architecture + client
- **Context:** The MVP is a portable, local-first static PWA. Repository source, local checks, pull-request review and GitHub Actions `ci` are the delivery path. Vercel is the intended eventual static host, but this task creates no Vercel project or deployment.

## Decision

| Concern | Decision |
|---|---|
| UI framework | React with TypeScript, using Vite's `react-ts` template. Keep domain rules framework-independent. |
| Runtime | Node.js `24.21.0` for local/CI build tooling; pin exact version in `.nvmrc` and `engines.node`. Node is build-time only. Browsers run the output; there is no Node runtime server. |
| Package manager | pnpm `12.9.1`, available in the implementation environment. Pin with `packageManager: "pnpm@12.9.1"` and commit `pnpm-lock.yaml`; use Corepack or an equivalent version-aware installer. |
| Build | `pnpm build` emits static HTML, CSS, JavaScript and assets to `dist/`. Host that directory on any static host that serves the app's base path and SPA fallback. |
| Navigation | Use React Router only if the implemented user journeys need multiple URLs. Prefer browser-history URLs with a static-host fallback; use hash routing only if the selected host cannot provide rewrites. Deep links must be verified against the deployed static configuration before launch. |
| PWA/cache | Add a standards-based service worker in REPO-02/OFF-01, independent of Vercel APIs. Cache shell assets by content-hashed build URL and content packs by immutable pack version plus manifest SHA-256. Validate a complete new pack before switching the active pointer; keep the last known-good cache on fetch, integrity or quota failure. |
| Tests | REPO-02 establishes stable `lint`, `typecheck`, `unit`, `content-audit`, `build`, and `browser-smoke` commands with Vitest for unit tests and Playwright/Chromium for browser smoke. `ci` is the always-running aggregate and fails on any failed or skipped child. These names are planned until the workflow is implemented and verified. |
| Host | Vercel is the eventual static host. There is no Preview project/deployment and no Vercel Preview status gate. Production stays disabled until a separate explicit launch decision. Merging to `main` does not authorize launch. |

## Portability and consequences

React/Vite is a common static build shape with no server-side rendering requirement. Build output is ordinary browser assets; content is canonical versioned JSON and domain logic does not import React, Vite, IndexedDB, or hosting APIs. This keeps alternate static hosting and future clients feasible. Vite's development server is local tooling, not a production server.

The trade-off is a client-rendered application: search indexing and server rendering are not MVP requirements. Static deep links need host fallback configuration. Service-worker update and cache recovery remain explicit implementation and acceptance work; this ADR does not claim those behaviors have been implemented or proven by the initial build spike.

## Reproducible clean static-build spike

The acceptance spike was run in a newly created temporary directory, separate from the repository. Exact environment and commands/output are recorded in [STACK-01 evidence](../../artifacts/STACK-01/README.md). It proves that the selected toolchain can create and build a static React/TypeScript app in this environment. It does not prove the future repository scaffold, offline behavior, content integrity, test suite, or deployment configuration.

## Sources

- [Vite guide](https://vite.dev/guide/): supported React TypeScript template and Node requirements.
- [Vite static deployment guide](https://vite.dev/guide/static-deploy): build-step and static-host deployment model.
- [Node.js releases](https://nodejs.org/en/about/previous-releases): Node 24 LTS line; local pin is recorded exactly as observed for this spike.
- [pnpm installation/Corepack guidance](https://pnpm.io/installation): `packageManager` field pins a package-manager version for Corepack-aware environments.
- [React documentation](https://react.dev/): React component framework documentation.
