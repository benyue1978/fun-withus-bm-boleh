# Independent browser and QA review

Reviewed revision `9938ec56a4782def3454efadc87b7dd23e784e26` in the remove-migration worktree. Reviewer role `blind_a`, independent of the root-authored changes reviewed here. Scope covers the learner-pocket, spark-reading and vertical-slice browser specs and QA-01 hash updates.

## Findings and disposition

- **BR393-01 · S4 · focus coverage narrowed.** In vertical-slice, the former focused-heading assertions now check visibility or the available action. Accept for the current journey flow, while recognizing that this test no longer establishes heading focus. Keyboard coverage remains in separate route and reading tests. Restore explicit focus assertions if heading focus becomes a required behavior.
- **BR393-02 · S4 · feedback detail coverage narrowed.** The Pocket and vertical-slice loops now wait for Continue after selecting the current candidate's accepted responses. Accept for navigation and persistence coverage; this does not independently verify each feedback message. The rejected-response path and dedicated evaluator tests provide separate checks.
- **BR393-03 · S4 · QA pins refreshed.** The report changes are limited to hashes of package.json and the three edited architecture documents. The checksum list updates the package and resulting report hashes. The audit derives dependency pins from file bytes. Accept as a current deterministic baseline, without treating refreshed hashes as evidence of new semantic review.

## Verification and limits

- Inspected current edition-to-spark lookup, eight-step selection, IndexedDB name/version and the pendingActions deletion fault used for offline journal recovery.
- `node --test tests/content-audit-qa01.test.mjs tests/content-schema/arc03-contract.test.mjs` passed 30 tests.
- `shasum -a 256 -c artifacts/QA-01/SHA256SUMS` passed all seven entries.
- Browser findings above come from source inspection. This review did not independently rerun these three browser specs. No blocking finding identified within the reviewed scope. Browser automation and deterministic hashes do not establish qualified Malay review or learner validation.

## Ordering race recheck

Reviewed fix revision `16aef554adff98f25c3fbf564242a2a7e130348f` against the prior revision above.

**BR393-04 · S3 · resolved.** The ordering helper previously focused a positional button and sent Enter, allowing a focus change during the asynchronous reorder to redirect the key. The fix clicks the exact accessible name for the intended segment’s up control, waits for it to be enabled and retains the assertion that the segment moved one position. The name matches the runtime’s `aria-label`. A read-only scan of all 120 candidate ordering steps found no duplicate segment text within a step, so the name is unique for this candidate. This helper now exercises pointer movement. Keyboard behavior remains covered by separate keyboard scenarios. No code was changed by this reviewer, and the full browser suite was not rerun as part of this recheck.
