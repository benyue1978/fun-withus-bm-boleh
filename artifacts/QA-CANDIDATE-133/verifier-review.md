# QA candidate verifier review

Role: independent verifier reviewer. Runtime revision `05018515e0baa02ed34f9348a42a95ffa6543a90`.
Verifier SHA-256 `c1a7be975148d35eb370325c86ede8b0e6c12a5ae447ddc948debfdd5133fc1c`.

## Findings

- QA-V01 (informational, resolved). The verifier compares tracked runtime inputs to the pinned revision, rejects unexpected untracked files, and explicitly excludes the QA artifact directory and keyboard test. The test hashes are recorded in evidence.
- QA-V02 (informational, resolved). The optional `--build` path executes the local assembled production build before checking output. It clears the alternate build directory and sets the expected build ID. Candidate file hashes, offline file hashes, projection and evaluator bindings, counts and launch authorization are checked.
- QA-V03 (informational, limitation). The build ID is supplied to the build. Existing-dist verification without `--build` cannot establish freshness. Reproduction requires the pinned Git revision locally, pnpm and dependencies. The verifier records test hashes without running browser tests. Browser results require separate evidence.

No blocking verifier findings in static review.

## Final evidence binding

Evidence SHA-256 `8ff0ab53aed0dd14edda6719a64379306c59ac8fcb2dfb4c16ef21d3ae0a65bd`.
Keyboard spec SHA-256 `aaed34b894f40177da9f039ab4a15ebd1d93dff04aa43b531b5eba5fb7ebe80e`.
Matching spec SHA-256 `65d0cef7acc6c662d6f46bcf1a775f9df874478c2ff87fe3b8167b7cd8fe8b74`.
The hashes match the evidence. Re-ran `node artifacts/QA-CANDIDATE-133/verify.mjs` successfully against the generated dist. The author reports generating evidence with `--build --write`. This recheck used existing dist and did not independently execute the browser tests.

## README recheck

README SHA-256 `58f3687ed80ac0b6e2b8766df31c2d45dbf008ee713c6a9559d38bc52168fdb3`.
The README distinguishes the earlier full Chromium run, expanded matching matrix and separate keyboard run. Its candidate counts and authorization statements match the evidence. The verifier does not run browser tests or independently establish their reported results. Real assistive-technology and public-release gates remain open as stated.

## Documentation pointer recheck

Current verifier SHA-256 `0842857b1c5c80f84cbbe57c4d5253bdceea34f7a8bcb92eaa897507db48f275` supersedes the earlier verifier hash. The launch-readiness change updates the local candidate and evidence links to 1.3.3 while preserving the outstanding approval gates. The verifier excludes only this documentation path in addition to the existing QA exclusions. This allows future edits to that document without a runtime diff failure. The runtime source guard remains in place. The existing-dist verifier passed after this change.
