# Native accessibility evidence review

Role: independent agent reviewer. Reviewed runner SHA256 `cdb0ab87d7445663ecdae16f41d34a4f2c5e0dba555e89acaf4038dc8211a2ab`, Swift helper `829350af8475e8760a62350f59b0a92b2bfdc44f70918848669ec73f721fe6f1`, evidence `352f0c623a492bf0d740b23c349caa9a94c8f16080e10de8c5d87869f90ea8d7` and evidence test `89e3211f809fbba4c7bbf2e74f834f913749b13a9a0344f9296b8c2ca565fa5b`.

## Findings

- AX-R01 · informational · accepted. The runner builds in a fresh temporary directory, checks the candidate manifest and built projection binding, serves only on loopback with strict port selection and launches Chrome with a separate temporary profile. The helper targets the launched PID and requires existing AX trust. It presses Start lesson, the named radio and Check answer, checks focused feedback and observes Continue. It does not press Continue. The helper bounds traversal depth and node count, and the runner times out the helper.
- AX-R02 · S3 · accepted limitation. Cleanup terminates the detached preview and Chrome process groups and removes the temporary directory on ordinary completion and SIGINT/SIGTERM. Build and Swift use execFile outside that child list, so interruption during either can leave work running until its timeout. Abrupt termination can also bypass cleanup. A port allocation race may cause preview startup failure. The delayed process-group kill has a small PID reuse risk. These limits apply to the local runner.
- AX-R03 · informational · accepted. The evidence test checks tool hashes, candidate binding and recorded checks. CI runs this static test and lint; it does not run native AX on hosted Linux. The recorded evidence is a local macOS observation. A matching hash does not independently attest execution or the machine state.

## Verification and limits

`node --test tests/native-ax-evidence.test.mjs` passed. Compared the evidence and file hashes directly. Native AX interaction covers one selected lesson path in headed Chrome. No VoiceOver speech, human screen-reader session, full journey, qualified Malay approval or learner validation is established. Reproduction requires macOS, Chrome, Swift and accessibility permission for the invoking process.

## Final independent recheck

The hashes above describe the initial review. Final runner SHA256 is `8521b3f0a0468191ef1fdb08db7d016740b33dfa690d978ef8f0168d22682528` and evidence SHA256 is `d02c73c9bc054895a2eae58baaed904bf32d0ad81a0e25835ee81cbce524c26a`. Swift and evidence-test hashes remain as recorded above.

**AX-R02 · resolved for tracked live subprocesses.** Build and Swift now use the same tracked detached process launcher as preview and Chrome. Timeouts and bounded output terminate the tracked group. Cleanup is idempotent, signals live tracked children and handles SIGINT/SIGTERM. Process exit removes the child from tracking, reducing the delayed PID reuse risk. Abrupt termination can still bypass cleanup, and the port allocation race remains a possible startup failure. Descendants that outlive an exited group leader are outside the live-child tracking guarantee.

**AX-R01 / AX-R03 · accepted.** Rechecked the code, evidence bindings and final file hashes. The recorded native checks remain scoped to the same selected path. `node --test tests/native-ax-evidence.test.mjs` passed against the final evidence.

## README and CI recheck

README SHA256 `5775cd0540e99b8e600551b282fc417c2982c081ad6e1e2f48c470d766cf72fd`. Its reproduction prerequisites, temporary profile, loopback preview, native action scope and VoiceOver limitations match the implementation. Cleanup describes normal completion, subject to AX-R02 limits above. The CI lint job runs ESLint on the runner and evidence test, and the unit job runs the static evidence test. Both commands passed locally. CI does not execute macOS native AX.

## Evidence binding test recheck

Final test SHA256 `34f8a51783f55bd15144631bf454dcb1a751a6a7fefb29f40414c5313d13f47f`. The test now binds the historical 1.3.3 manifest directly. It still verifies the recorded manifest hash, version, checksum, tool hashes and check results. Future changes to the active candidate do not require repeating this historical native run. The focused Node test passed.
