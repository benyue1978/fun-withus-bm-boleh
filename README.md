# BM Boleh

BM Boleh is a planned Malay-learning game for English-reading adult learners. Its MVP is a 30-edition, story-rich learning PWA with short puzzles, Sparks, saved phrases, and spaced review.

## Current status

The repository now has a neutral Vite/React smoke shell, a versioned static fixture, basic offline shell caching, and local quality-check scripts. This is infrastructure scaffolding only; it is not the learner game or an approved UI. `main` is protected with pull-request and strict `ci` requirements; evidence is in [`artifacts/REPO-03/`](artifacts/REPO-03/README.md). Public-repository security settings are enabled and recorded in [`artifacts/REPO-01/`](artifacts/REPO-01/README.md). Player-facing implementation remains gated on the Figma handoff and pinned fonts. Agent content authoring, independent review, and internal release eligibility are required MVP capabilities, tracked by GitHub Issues [#5](https://github.com/benyue1978/fun-withus-bm-boleh/issues/5)–[#7](https://github.com/benyue1978/fun-withus-bm-boleh/issues/7), but are not implemented yet. The current `content-audit` only validates the smoke fixture and checks that workflow metadata is excluded; it is not the release gate. See the open items in [`docs/design/FIGMA_HANDOFF.md`](docs/design/FIGMA_HANDOFF.md) and [the task backlog](docs/planning/03-task-backlog.md).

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

The neutral scaffold checks are `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build`, and `pnpm browser-smoke`. Browser smoke builds and serves the static bundle; install Chromium first with `pnpm exec playwright install chromium`.

## Start here

- [Documentation index](docs/README.md)
- [Product brief](PRODUCT.md)
- [MVP charter](docs/planning/00-mvp-charter.md)
- [Runtime architecture](ARCHITECTURE.md)
- [Agent workflow](AGENTS.md)
- [Design system](DESIGN.md)
- [12-week roadmap](docs/planning/02-12-week-roadmap.md)
- [Verifiable task backlog](docs/planning/03-task-backlog.md)
- [Quality and release gates](docs/planning/04-quality-release-and-risks.md)

## License and source material

No repository-wide software/content license has been selected. Public visibility does not grant general reuse rights. Third-party sources and user-provided research excerpts retain their own rights and attribution; see the source records and research notes before reusing them.
