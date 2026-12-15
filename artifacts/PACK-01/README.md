# PACK-01 — Production learner bundle

Issue [#96](https://github.com/benyue1978/fun-withus-bm-boleh/issues/96). Connect the internally eligible release gate to the static learner journey. This packet uses an explicitly selected synthetic candidate for conformance. The checked-in runtime configuration has no candidate, so the default build remains the neutral smoke shell. QA-04 and REL-01 must verify the actual content separately. No deployment or public release is authorized.

## Build and runtime

`content/runtime-candidate.json` identifies a release report and its bindings. Both are null by default. A configured build resolves the pinned repository artifacts and fails on an invalid or ineligible gate result. The build derives the allowlisted projection and matching evaluator manifest from the same schema 1.2 content. It emits content-addressed JSON assets and embeds only their hashes and learner-safe identity in the client. The learner fetches and verifies both hashes and their binding before starting the journey. A failed load can be retried.

The offline manifest pins the projection, evaluator, shell and other assets. The service worker checks the projection identity and verifies every asset before marking the cache complete. A candidate build omits the neutral smoke pack and development projection. Default builds use the smoke fixture only for the separate diagnostic route. Learner routes without a candidate show an unavailable state and a retry action. No candidate is selected implicitly. The explicit `BM_PACK_MODE=synthetic-test` option is for local and CI conformance only. The fixture contains 30 editions and 150 steps across four templates. Its metadata is recorded in [synthetic-bundle.json](synthetic-bundle.json).

## Verification

Run `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build`, `node --test tests/production-pack.test.mjs` and `git diff --check`. Run `CI=1 pnpm browser-smoke` and `CI=1 pnpm browser-smoke --config playwright.pack01.config.ts --workers=4` for the separate production-build conformance suite. The latter builds to an isolated directory and serves locally. The default browser suite includes the production scenarios and starts their isolated server. The focused configuration runs the same scenarios alone. The default unit suite invokes the Node build-gate checks through a Vitest wrapper. Run `pnpm exec eslint scripts/production-pack.mjs tests/production-pack.test.mjs` to lint the build module and its Node tests.

The production suite exercises Today, hints, incorrect and correct responses, five steps, Spark saving, archive, offline reload and due review. It also opens the four templates, verifies keyboard entry at 320, 390, 768 and 1440 pixels, checks visible text and accessibility snapshots for workflow metadata, and verifies a corrupted projection fails closed. [Captures](captures/) show the synthetic Today and puzzle screens at the four widths plus Spark and review at 390 pixels. Capture with `PACK01_CAPTURE=1` on the focused suite.

Local checks passed on 2026-12-16. Independent review also found that an unconfigured learner entry could reach the development fallback. The production entry now guards learner routes and exposes the diagnostic shell at `/smoke`. A production run exposed a 390-pixel header overflow and a delayed radio selection during checkpoint persistence. The header now wraps at small widths and the word selection is reflected immediately while persistence completes. The radio group keeps keyboard focus during a checkpoint. A production keyboard regression covers the focus behavior. The QA-02 report was regenerated to pin the updated word-form component. The focused suite passed after both fixes. The production build reports a large initial chunk of approximately 1.1 MB uncompressed and 153 KB gzip. This remains a performance improvement candidate. The browser evidence covers Chromium, and synthetic content does not establish linguistic quality or public release eligibility.

## Review

Independent review and any finding dispositions are recorded on the linked pull request. [SHA256SUMS](SHA256SUMS) pins this packet and its implementation.
