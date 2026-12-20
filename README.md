# BM Boleh

BM Boleh is a Malay-learning game for English-reading adults. The local 60-lesson candidate combines contextual puzzles, original stories, saved words and spaced review.

## Current status

The React/Vite PWA runs locally with a pinned, independently reviewed internal candidate of 60 lessons, 448 targets and four puzzle templates. Progress begins with the learner's first lesson and advances at their own pace. The illustrated entry and responsive evidence are in [VIS-01](artifacts/VIS-01/review.md), and the reproducible content and reviews are in [PACK-04](artifacts/PACK-04/README.md).

Public beta remains blocked pending public-use rights clearance, hosted verification and explicit launch authorization. Malay editorial decisions are agent-operated; optional agent usability sessions provide advisory feedback. The public repository exposes candidate files. Internal review does not establish public-use rights. No deployment is authorized. See [launch readiness](docs/planning/launch-readiness.md), the [release gates](docs/planning/04-quality-release-and-risks.md) and [task backlog](docs/planning/03-task-backlog.md).

## MVP runtime

- Static client-side PWA hosted on Vercel.
- Versioned JSON content is shipped with the static site and cached for offline use.
- Guest progress stays in browser IndexedDB and can be exported/imported as versioned JSON.
- No Railway service, database, application API, account, or cloud progress sync in the MVP.
- GitHub Issues drive work; local checks and GitHub Actions `ci` gate pull requests. Vercel is the eventual static host; no Preview is created or required, and Production remains disabled until a separate explicit launch decision.

## Local development

Use Node.js `24.21.0` and pnpm `12.9.1` as pinned in `.nvmrc` and `package.json`:

```sh
corepack enable
corepack prepare pnpm@12.9.1 --activate
pnpm install --frozen-lockfile
pnpm dev
```

The quality checks are `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build`, and `pnpm browser-smoke`. The default local development and build commands select the pinned 60-lesson internal candidate. To verify the production-mode PWA and offline behavior, run `pnpm build` followed by `pnpm preview` and open `/learn`. Hosted builds reject the internal candidate. Browser smoke builds and serves the static bundle; install Chromium first with `pnpm exec playwright install chromium`.

## Start here

- [Documentation index](docs/README.md)
- [Product brief](PRODUCT.md)
- [MVP charter](docs/planning/00-mvp-charter.md)
- [Runtime architecture](ARCHITECTURE.md)
- [Agent workflow](AGENTS.md)
- [Optional agent usability sessions](docs/research/agent-usability.md)
- [Design system](DESIGN.md)
- [12-week roadmap](docs/planning/02-12-week-roadmap.md)
- [Verifiable task backlog](docs/planning/03-task-backlog.md)
- [Quality and release gates](docs/planning/04-quality-release-and-risks.md)

## License and source material

No repository-wide software/content license has been selected. Public visibility does not grant general reuse rights. Third-party sources and user-provided research excerpts retain their own rights and attribution; see the source records and research notes before reusing them.
