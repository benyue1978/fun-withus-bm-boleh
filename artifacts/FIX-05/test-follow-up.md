# FIX-05 test and scheduling follow-up

Two independent bot findings exposed a false-positive offline assertion and stale working-tree overlays. The exact feedback action is now required and the synthetic checkout overlays current tracked and untracked changes before generating its isolated authorization.

The strengthened test exposed a blocking runtime defect. Public targets have two transfer prompts, but the scheduler rejected more than one. It now selects the stable lowest prompt ID among the applicable edition's prompts, rejects duplicate IDs and missing prompts, and retains the chosen prompt in the schedule. This is a primary selection policy. The second context still requires the ongoing practice integration in LONG-01.

Focused review-session tests, typecheck and both offline public challenge browser tests passed. Independent recheck is required before merge.

## Independent recheck

/root/story_discovery_author reviewed `364a9eb853ef5f62e4025f0ca1a41a779c1a6041`. No blocking finding remains in the scoped changes.

- The feedback assertion anchors the complete Continue or Retry button name. The offline test exercises the authored route and answer transition after reload.
- The synthetic checkout overlays tracked changes, deletions and untracked files before generating authorization. This preserves the working inputs being tested.
- Scheduling prefers current-edition prompts, selects the lowest stable ID, rejects duplicate or missing IDs, and retains the existing pending-write retry path. Tests cover reordered prompts, duplicates, absence and retry. Selecting a primary leaves the second context for LONG-01.

`pnpm typecheck`, the seven review-session tests and both focused Chromium offline tests passed. Tests ran after merge `9811d7e`; the four reviewed implementation/test files are byte-identical to the reviewed commit. `git diff --check 364a9eb^ 364a9eb` passed. No source files were edited during review.
