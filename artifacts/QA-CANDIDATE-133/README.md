# QA-01 · Candidate 1.3.3 engineering evidence

[Issue #229](https://github.com/benyue1978/fun-withus-bm-boleh/issues/229) remains open. This packet verifies the local candidate at runtime revision `05018515e0baa02ed34f9348a42a95ffa6543a90` after [#397](https://github.com/benyue1978/fun-withus-bm-boleh/pull/397). It does not authorize a public release.

## Reproduce

Use Node 24.21.0, pnpm 12.9.1, Chromium for Playwright, and a Git checkout containing the full runtime revision above. The verifier deliberately rejects changes to the reviewed runtime. A shallow checkout may need to fetch that revision first.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm schema:validate
pnpm browser-smoke --workers=4
node artifacts/QA-CANDIDATE-133/verify.mjs --build
```

The last command builds a fresh local-assembled production bundle with a fixed build ID and checks [evidence.json](evidence.json). Without `--build`, the verifier checks the existing `dist` only. The ID is a reproducibility label. The verifier checks file hashes and bindings and does not independently attest build provenance or execute tests. To regenerate the evidence after a deliberate review, use `--build --write` and obtain a new independent review.

## Results

- The required CI on runtime revision `05018515e0baa02ed34f9348a42a95ffa6543a90` passed, including the browser suite. The local full Chromium run passed 212 tests before the expanded matching matrix; the final matching matrix passed 8 tests.
- The [keyboard journey](../../tests/browser/qa-candidate-133-keyboard.spec.ts) passed separately under the standard Playwright configuration. It exercises first-lesson keyboard input, feedback focus, story save, offline reload and hint resume. It checks Chromium accessibility-tree roles and names and completes matching after reconnecting.
- The [matching matrix](../../tests/browser/contextual-matching-corrections.spec.ts) covers 320, 390, 768 and 1440 px and completes the corrected lessons offline. Existing journey tests cover current-format export/import, rejection of unsupported formats, time boundaries and offline recovery.
- The fixed-ID build binds 60 lessons and 480 steps to the candidate manifest. Its existing large-chunk warning remains. Public-release and production-launch authorization remain unset.

## Independent review and limits

[Verifier review](verifier-review.md) and [journey review](journey-review.md) record exact evidence and test hashes. Automated accessibility-tree inspection and keyboard tests do not establish real screen-reader speech or navigation, device usability, Malay accuracy, rights clearance, learner outcomes, or hosting and rollback behavior. Those checks remain outstanding. The issue stays open pending the remaining assistive-technology evidence and acceptance review.
