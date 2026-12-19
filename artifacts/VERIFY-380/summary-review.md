# Final summary recheck

Reviewer `blind_a`. Base runtime `543739293a2d793edafe3525a82d19c95beef91d`. Evidence SHA256 `143a667ebfcd1f8d08ff718bf4c6000f18dc3d953d85543d61fd69cfa9d67097`.

## Disposition

- **SR380-01 · S4 · accepted.** README accurately reports the local 1.3.2 scope, 60 lessons, 480 steps and 522 highlights. The evidence file and current test hashes match the recorded values. `node artifacts/VERIFY-380/verify.mjs` passed against the local fixed-ID build.
- **SR380-02 · S3 · open follow-up.** #395 is open and explicitly lists V380-01, V380-02, V380-03 and V380-05. These match the four non-target pair wording findings in the static review. README correctly describes them as tracked refinements. #395 requires bounded correction, a distinct recheck and rebuilt bindings; no fix or approval is claimed here.
- **SR380-03 · S4 · accepted.** The final browser log reports 210 passed, including the corrected-gloss test. Its current SHA256 is `36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`. The journey review records the remaining duplicate-occurrence limit and the separate test recheck.
- **SR380-04 · S4 · accepted with limit.** README keeps local verification separate from public release, rights clearance, qualified language review, learner validation and assistive-technology certification. The static S4 historical-clock caveat remains open. Prior involvement in the #388/#375 inputs is disclosed in the static review.

## Evidence limits

Checked the README against the static and journey reviews, the open GitHub #395 body, the final local browser log and the verifier output. Browser results are taken from the recorded run. I did not rerun the full browser suite for this summary. The deterministic verifier checks the pinned bytes and build artifacts, not the truth of linguistic or legal judgments.

## Commit recheck

Rechecked Git revision `372dc63fa3806143a74c249dead9edbf1d7a16f9`. The committed evidence SHA256 is `143a667ebfcd1f8d08ff718bf4c6000f18dc3d953d85543d61fd69cfa9d67097`. The committed candidate files, manifest, configuration and browser spec match its pins.

## Hosted readiness fix recheck

Rechecked commit `fe8c6b2708e7d7c9d695bb36a92af9cf04f6db32` with evidence SHA256 `6e82a249439d5f4758e0ebce76a3670991cc9baf615a9aa715fe6578b1b720e1` and test SHA256 `3dca29cfbc600569f0e04f41df2f06d16ad0d498b3ced520950715d924f8aa21`. Earlier hashes and the 210-pass local run refer to the prior test revision. The focused fix waits for unlocked highlights and asserts focus before keyboard activation. The hosted failure remains subject to the new CI run. Static content findings and #395 disposition are unchanged.

## Pointer interaction recheck

Current test SHA256 `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`, evidence SHA256 `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d`. The corrected-gloss test waits for unlocked controls and uses direct clicks with exact expanded-state and gloss checks. Its keyboard coverage claim is superseded by pointer coverage. The prior 210-pass run and readiness-fix hashes above are historical. The new full browser run is pending. No runtime or static-content finding changed.

## Final commit confirmation

Commit `b7c35b9a3bfa0e48b6944a942b70b4b2ba2a8ecf` contains the reviewed pointer-based test (SHA256 `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`) and evidence (SHA256 `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d`). The final local full browser log `/tmp/boleh380-browser-final3.log` reports 210/210 passed. The corrected-gloss test establishes pointer interaction and offline/revisit behavior. Keyboard coverage is provided separately.
