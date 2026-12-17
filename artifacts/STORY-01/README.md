# STORY-01 evidence

Issue #220. Stories expose each declared, verified highlight and an accessible word list. Selection uses the existing version-bound Pocket save and recovery flow.

## Review

- Independent reviewer `/root/story_review`, model `gpt-6-luna`, reviewed staged code tree `eccbc41870c0ff04a64477327ad2c763bc2b15a8`.
- The initial S2 concerning undeclared references was resolved by filtering to the story's declared references. The reviewer checked the regression test and pending-save controls.
- No open S1/S2 findings. The reviewer inspected source and tests without executing them. The later staged tree adds screenshots only.

## Verification

- `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit` and `pnpm build` passed.
- `CI=1 pnpm browser-smoke --workers=2` passed 151 tests.
- [Captures](captures/) show the word list and selected gloss at 390 and 1440 pixels using synthetic story data.
- The build retains the existing large-chunk warning.

See [review.md](review.md) for individual findings and rechecks.
