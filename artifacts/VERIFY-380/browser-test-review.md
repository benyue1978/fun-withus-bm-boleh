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
