# FIX-04 browser focus

CI run 50047596546 failed the root-affix feedback focus assertion. The component scheduled focus with requestAnimationFrame before React necessarily committed the feedback heading. The fix records the intended focus and applies it after the phase renders and the pending write finishes. Retry similarly focuses the restored input.

Verification on the isolated task worktree

- pnpm typecheck and pnpm lint passed.
- CI=1 pnpm exec playwright test tests/browser/root-affix.spec.ts --repeat-each=10 --workers=2 passed 20/20.
- The browser test covers hints, rejection, reload, retry, resume, offline submission and feedback focus.

Independent accessibility review is required before merge.
