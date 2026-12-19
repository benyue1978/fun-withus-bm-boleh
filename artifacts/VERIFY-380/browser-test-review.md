# Independent review of corrected-gloss browser test

Reviewer `blind_a`. Base runtime revision `543739293a2d793edafe3525a82d19c95beef91d`. Reviewed `tests/browser/verify-380-corrected-glosses.spec.ts` SHA256 `4ee700937a6c316556ea2246241a637d933093686aea60ffe470d6cc7ffa4ce3`.

## Findings

- **B380-01 · S3 · open.** After the Pocket revisit, `expect(story).toBeVisible()` establishes that a Spark region opened. It would also pass for a different story. Assert the current l60 title “A journey recap” and select “lebih awal” again to check “earlier”, or verify the saved target’s selected state. This is a coverage improvement for the revisit path.
- **B380-02 · S4 · accepted scope.** The first “minggu depan” is selected when two identical surfaces occur in l57. Both current highlights bind to l20-t08 and “next week”. The test does not distinguish their occurrence IDs.

## Evidence

Compared the test’s 14 surface/gloss expectations to the actual `reviewed-projection.json` bodies, scalar offsets, target IDs and target glosses for l56, l57 and l60. All match. The additional l60 disagreement maps to l56-t07 and “I disagree politely” in the current projection. This verifies the recorded expectation, not the linguistic accuracy of that gloss.

The test uses the local current candidate at port 4188 and the current pack’s accepted step responses. It waits for service worker control before going offline, reloads the l60 story, reopens a gloss, saves its selected target, and opens Pocket offline. The component binds saved targets to the selected highlight and Pocket passes the target ID back to the story. The responsive checks cover 390 and 768 pixels. The test includes keyboard activation of highlights.

## Limits

This was source and data inspection. I did not independently run the browser test or establish broader screen-reader behavior. No code was edited. The test does not cover every one of the 19 revised occurrence decisions, nor does it establish qualified editorial or learner approval.

## Recheck

Reviewed updated test SHA256 `36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43` against the same base runtime revision. **B380-01 resolved.** The revisit now checks the exact l60 story title, the unique “lebih awal” highlight and its “earlier” gloss. The title and gloss match the reviewed projection. The author reports the focused browser test passed. I did not rerun it independently. B380-02 remains an accepted scope limit.

## Commit recheck

Rechecked Git revision `372dc63fa3806143a74c249dead9edbf1d7a16f9`. The committed browser spec matches the rechecked SHA256 `36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`.

## Hosted readiness fix recheck

Reviewed commit `fe8c6b2708e7d7c9d695bb36a92af9cf04f6db32`, test SHA256 `3dca29cfbc600569f0e04f41df2f06d16ad0d498b3ced520950715d924f8aa21`, evidence SHA256 `6e82a249439d5f4758e0ebce76a3670991cc9baf615a9aa715fe6578b1b720e1`. Earlier hashes above identify the prior reviewed revision.

**B380-03 · S3 · resolved in source.** The hosted failure involved keyboard activation while the story controls were locked. The test now waits for the actual highlight’s `aria-disabled="false"` and verifies focus before pressing Enter, including the disagreement, offline and revisit paths. This matches the component’s lock/busy/pending guard and preserves the exact gloss assertions. The change does not bypass the user interaction or alter runtime code. Hosted confirmation remains subject to the new CI run.

## Pointer interaction recheck

Reviewed current test SHA256 `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4` and evidence SHA256 `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d` against base runtime `543739293a2d793edafe3525a82d19c95beef91d`. Previous test and evidence hashes above are historical.

**B380-03 · S3 · resolved in source.** The test retains the wait for `aria-disabled="false"`, clicks the specific visible highlight when it is not already expanded, and checks the expanded state and exact gloss. The same pattern applies after offline reload and Pocket revisit. This avoids the asynchronous focus restoration race and exercises pointer interaction. This test no longer establishes keyboard activation. Other keyboard scenarios remain separate evidence. The new full browser run is pending.

## Final commit confirmation

Commit `b7c35b9a3bfa0e48b6944a942b70b4b2ba2a8ecf` contains the reviewed pointer-based test (SHA256 `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`) and evidence (SHA256 `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d`). The final local full browser log `/tmp/boleh380-browser-final3.log` reports 210/210 passed. The corrected-gloss test establishes pointer interaction and offline/revisit behavior. Keyboard coverage is provided separately.
