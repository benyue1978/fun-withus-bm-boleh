# #380 journey and temporal review

Reviewer: blind_b. Reviewed source revision `543739293a2d793edafe3525a82d19c95beef91d`. Issue #380 requires current local candidate journey, corrected tasks and story glosses, offline recovery, keyboard/responsive, and current export/import with unsupported-format rejection. #393 is the dependency.

## Findings and disposition

- V380-J01 (S3, resolved): existing candidate journeys exercise story titles and the first story gloss, but do not directly assert the corrected l56/l57/l60 contextual glosses. Added `tests/browser/verify-380-corrected-glosses.spec.ts` (SHA256 `36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`) using current archive lessons, keyboard activation of authored highlights and exact visible glosses, including the newly accepted l60 span that was uncertain in historical FB-02, offline reload and Pocket revisit. Independent review and recheck in [browser-test-review.md](browser-test-review.md) resolved B380-01 at the recorded test hash. B380-02 remains an accepted S4 limit: the first identical l57 surface is selected.
- First use and progress: `assembled-candidate.spec.ts` covers the 60-lesson archive, initial hint and offline reload/resume, rejected and accepted answers, four templates, later lesson 60, story save/revisit and due review. `production-journey.spec.ts` covers current export/import into a clean offline context and rejects an unsupported file before apply.
- Temporal: `persisted-review.spec.ts` tests the 04:59:59/05:00 MYT boundary, defer, reload, clock rollback and later offline answer. `puzzle-recovery.spec.ts` tests interrupted scheduling across midnight and rollback; unit tests exercise high-water and invalid clocks. Personal lesson availability across calendar changes is tested separately.
- Offline and accessibility: `offline-recovery.spec.ts` tests failed updates, cache eviction/repair and pending writes; `assembled-candidate.spec.ts` checks keyboard traversal, reduced motion and overflow at 320/390/768/1440 px, plus DOM and accessibility snapshots. Focus assertions cover feedback and navigation. No real screen-reader session was performed.

The static review’s S3 wording findings V380-01, V380-02, V380-03 and V380-05 remain tracked in #395 for content correction and independent recheck. They do not change the observed journey mechanics.

## Verification

`pnpm exec vitest run tests/daily-journey.test.ts tests/review-scheduling.test.ts tests/review-progress.test.ts tests/puzzle-progress.test.ts tests/edition-open.test.ts` passed 5 files / 37 tests. The final full browser run in `/tmp/boleh380-browser-final.log` passed 210 tests, including the corrected-gloss test at SHA256 `36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`. Targeted ESLint, TypeScript and diff checks passed for the new test.

Scope is synthetic Chromium interaction with the local candidate. It does not establish qualified Malay-editor approval, legal rights clearance, real learner validation or assistive-technology conformance.

## Exact revision recheck

At `372dc63fa3806143a74c249dead9edbf1d7a16f9`, the committed
`tests/browser/verify-380-corrected-glosses.spec.ts` has SHA256
`36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`.
This matches the independent browser-test recheck and the test in the
final full browser run, which passed 210 tests. V380-J01 remains resolved.

## Readiness recheck

Hosted job 155753652821 failed the new gloss test because the initial
highlight was still `aria-disabled` when the keyboard activation was sent.
The subsequent local focus-based run also failed on an asynchronous focus
relocation. The revised test waits for the enabled state and uses a direct
click when the gloss is not already expanded. Keyboard and responsive
coverage remains in the separate journey tests.

The revised test SHA256 is
`f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`.
The final local full run in `/tmp/boleh380-browser-final3.log` passed
210/210 tests. The earlier result above refers to the preceding test revision.
The pointer-based gloss test retains the exact story and gloss assertions,
offline reload and Pocket revisit.

## Final committed readiness recheck

At `b7c35b9a3bfa0e48b6944a942b70b4b2ba2a8ecf`, the committed browser
spec SHA256 is `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`.
It matches `browserSpecSha256` in the committed evidence file, whose SHA256
is `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d`.
The final local browser run passed 210/210 tests. The revised interaction
uses pointer activation for gloss assertions and retains separate keyboard
coverage in the journey tests.
