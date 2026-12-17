# PR 237 follow-up

## S2 — Earlier-edition saves

Code revision c0d98e5dbc39b453d63aa2f90b94df77975eb2da resolves the saved target through the declared spark highlight, matching edition, puzzle and pinned content version and checksum. Current puzzle step membership is no longer required. The story reader verifies the highlight body checksum and declared reference before rendering.

Targeted Pocket tests cover earlier-target resolution, undeclared references and mismatched editions. Typecheck and lint passed. Independent code recheck of c0d98e5dbc39b453d63aa2f90b94df77975eb2da found the declared reference, edition, puzzle, version and checksum checks intact. Offline browser verification remains pending.

## S3 — Focus

The existing focus effect waits for an unlocked story before focusing the active highlight after selection. No change was made to focus behavior. Independent code recheck confirms the effect waits for the unlocked state and focuses the active highlight. Independent browser recheck remains pending.

## Offline browser regression

`pnpm exec playwright test tests/browser/story-pocket.spec.ts --workers=1` passed using a synthetic story with an earlier highlight outside the current puzzle steps. The test saves, switches the browser offline, opens Pocket and revisits the story. This harness exercises offline navigation within the loaded page, using an in-memory synthetic bundle. It does not verify a production service-worker offline reload.
