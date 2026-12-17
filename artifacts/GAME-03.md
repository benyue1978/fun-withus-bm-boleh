# GAME-03

The learner route dispatches root/affix and reduplication challenges from an explicit authored sidecar. The production build binds `content/runtime-word-challenges.json` to the gated projection and embeds the validated descriptors alongside the bundle metadata. Each entry identifies its kind, exact pack schema/ID/version/checksum, edition, puzzle, and ordered step/target/form references. The runtime checks the binding again before opening the challenge.

The sidecar is currently empty. Existing legacy content does not declare morphology challenge kinds. CONTENT-01/02 authors must supply independently reviewed descriptors for applicable v1.3 lessons before production morphology selection is available. The synthetic fixtures exercise dispatch without changing or relabeling legacy content.

Synthesis uses the shared multi-step attempt and progress controller. It checks that each target occurs in an earlier daily lesson. Version-pinned progress and offline loading remain shared with ordinary lessons.

Verification includes `pnpm exec vitest run tests/word-challenge-sidecar.test.ts` and `pnpm exec playwright test -c playwright.game03.config.ts`.
