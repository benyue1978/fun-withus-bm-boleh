# FIX-05 test and scheduling follow-up

Two independent bot findings exposed a false-positive offline assertion and stale working-tree overlays. The exact feedback action is now required and the synthetic checkout overlays current tracked and untracked changes before generating its isolated authorization.

The strengthened test exposed a blocking runtime defect. Public targets have two transfer prompts, but the scheduler rejected more than one. It now selects the stable lowest prompt ID among the applicable edition's prompts, rejects duplicate IDs and missing prompts, and retains the chosen prompt in the schedule. This is a primary selection policy. The second context still requires the ongoing practice integration in LONG-01.

Focused review-session tests, typecheck and both offline public challenge browser tests passed. Independent recheck is required before merge.
