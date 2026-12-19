# UX-06 · Learning flow clarity

Issue [#429](https://github.com/benyue1978/fun-withus-bm-boleh/issues/429) addresses feedback from the first-lesson experience.

- Hide verified online cache readiness during normal learning. Offline, incomplete-cache and recovery messages remain available when actionable.
- Move the learning-path exit above the task. It uses the existing checkpoint and is disabled during unconfirmed writes.
- Describe the optional preparation as a similar situation or a review of earlier words. Put unscored conversation practice after the main task and fold source links into a disclosure.
- Replace generic Malay feedback in the interface with task guidance. Show the bound form and English gloss after a correct response when they match. Authored content, scoring and stored attempt evidence remain unchanged.

The [responsive captures](captures/manifest.json) cover 320, 390, 768 and 1440 CSS pixels. Browser tests also exercise keyboard access, saved feedback, resume and offline recovery. The captures show the local candidate and do not authorize a public launch or certify Malay editorial quality.

Run `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build` and `pnpm exec playwright test --workers=4`.
