# PR 237 follow-up

## S2 — Earlier-edition saves

Code revision c0d98e5dbc39b453d63aa2f90b94df77975eb2da resolves the saved target through the declared spark highlight, matching edition, puzzle and pinned content version and checksum. Current puzzle step membership is no longer required. The story reader verifies the highlight body checksum and declared reference before rendering.

Targeted Pocket tests cover earlier-target resolution, undeclared references and mismatched editions. Typecheck and lint passed. Independent code recheck of c0d98e5dbc39b453d63aa2f90b94df77975eb2da found the declared reference, edition, puzzle, version and checksum checks intact. Offline browser verification remains pending.

## S3 — Focus

The existing focus effect waits for an unlocked story before focusing the active highlight after selection. No change was made to focus behavior. Independent code recheck confirms the effect waits for the unlocked state and focuses the active highlight. Independent browser recheck remains pending.

## Offline browser regression

`pnpm exec playwright test tests/browser/story-pocket.spec.ts --workers=1` passed using a synthetic story with an earlier highlight outside the current puzzle steps. The test saves, switches the browser offline, opens Pocket and revisits the story. This harness exercises offline navigation within the loaded page, using an in-memory synthetic bundle. It does not verify a production service-worker offline reload.

## Disposition

S2 independently rechecked and covered by the loaded-page offline browser test at d2a8cf909d79b4341604c24a96130572a5079f42. Production offline reload remains a separate validation.

S3 remains open as UX-03 #248. Independent inspection found that disabling a focused native save or highlight button during an asynchronous write can move focus to the document body. The initial heading normally retains focus. A later accessibility task will verify restored focus with delayed and failed writes.

## Repeated target and CI follow-up

CI run 50046100488 failed the highlight exploration test because it clicked a highlight while save completion was still unlocking the controls. The test now waits for the control to be enabled. Full `pnpm unit` passed locally.

The existing IndexedDB unique profile/target index and commit logic preserve one saved context per target. The reader now explains when a different context or version is saved and disables saving until that record is managed in Pocket. A regression checks switching between two highlights for the same target and returning to the saved context. Supporting multiple saved contexts would require a storage and transfer contract change. Independent recheck remains pending.

## Independent final recheck

Reviewed revision 48bf0e1dc5a3db132bab9c9aa2aa3a849d76ef60. Reviewer role: independent story final recheck.

The highlight test now waits for enabled controls after the asynchronous save. The repeated-target regression checks the other context is explained and cannot be saved, then returns to the original saved context. The IndexedDB profileTarget index is unique and the commit path preserves the original context. Pocket resolution checks the saved version and checksum, declared highlight, linked edition and puzzle, and body checksum without requiring current puzzle-step membership.

CodeRabbit thread PRRT_kwDOWIviuM7FimxD is nonblocking within the existing one-save-per-profile/target contract. Multiple contexts would require a storage and transfer contract change. Existing S3 focus work remains tracked as UX-03 #248. Full pnpm unit passed locally. Hosted checks remain subject to current PR status.
