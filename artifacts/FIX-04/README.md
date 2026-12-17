# FIX-04 browser focus

CI run 50047596546 failed the root-affix feedback focus assertion. The component scheduled focus with requestAnimationFrame before React necessarily committed the feedback heading. The fix records the intended focus and applies it after the phase renders and the pending write finishes. Retry similarly focuses the restored input.

Verification on the isolated task worktree

- pnpm typecheck and pnpm lint passed.
- CI=1 pnpm exec playwright test tests/browser/root-affix.spec.ts --repeat-each=10 --workers=2 passed 20/20.
- The browser test covers hints, rejection, reload, retry, resume, offline submission and feedback focus.

Independent accessibility review is required before merge.

## Independent accessibility recheck

Reviewed b3d4ebdbdbc2abb9cf18a9e4400e194e568ade0a independently of the author. The effect waits for busy to clear and the phase to render before focusing the feedback heading or restored radio input. The heading has tabIndex -1. The focus intent is cleared after focus succeeds. No blocking findings remain for the reported focus race.

I ran `pnpm typecheck`, `pnpm lint`, and `CI=1 pnpm exec playwright test tests/browser/root-affix.spec.ts --repeat-each=10 --workers=2`. All passed, including 20/20 browser cases. The browser journey asserts keyboard selection, feedback focus, retry focus, reload, offline submission and continuation, and checks overflow at 320, 390, 768 and 1440 pixels. Screen-reader behavior was not manually tested. Vite reported a bundle-size warning during the test build.
