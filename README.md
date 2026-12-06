# BM Boleh

BM Boleh is a planned Malay-learning game for English-reading adult learners. Its MVP is a 30-edition, story-rich learning PWA with short puzzles, Sparks, saved phrases, and spaced review.

## Current status

This repository contains product research, design specifications, architecture, and a 12-week implementation plan. The application scaffold has not been built, so there are no app setup or test commands yet. The UI direction is still a proposal: see the open validation and handoff items in [`docs/design/FIGMA_HANDOFF.md`](docs/design/FIGMA_HANDOFF.md).

## MVP runtime

- Static client-side PWA hosted on Vercel.
- Versioned JSON content is shipped with the static site and cached for offline use.
- Guest progress stays in browser IndexedDB and can be exported/imported as versioned JSON.
- No Railway service, database, application API, account, or cloud progress sync in the MVP.
- GitHub Issues drive work; local checks and GitHub Actions `ci` gate pull requests. Vercel is the eventual static host; no Preview is created or required, and Production remains disabled until a separate explicit launch decision.

## Start here

- [Documentation index](docs/README.md)
- [MVP charter](docs/planning/00-mvp-charter.md)
- [Runtime architecture](ARCHITECTURE.md)
- [Agent workflow](AGENTS.md)
- [Design system](DESIGN.md)
- [12-week roadmap](docs/planning/02-12-week-roadmap.md)
- [Verifiable task backlog](docs/planning/03-task-backlog.md)
- [Quality and release gates](docs/planning/04-quality-release-and-risks.md)

## License and source material

No repository-wide software/content license has been selected. Public visibility does not grant general reuse rights. Third-party sources and user-provided research excerpts retain their own rights and attribution; see the source records and research notes before reusing them.
