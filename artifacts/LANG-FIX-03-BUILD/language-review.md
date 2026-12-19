# #395 language-context review

Reviewer role: independent agent language-context reviewer (read-only implementation review).

Reviewed manifest SHA256 `1e06f232f8532cbde8b4bbd1461eb9b136c553eaeb7c55c2c0e2a34e5e681a63`, candidate pack 1.3.3 and proposal `content/overrides/lang-fix-03.json`. Compared with `artifacts/VERIFY-380/static-review.md`.

## Findings and disposition

The generated contexts implement the proposed English wording. Each task retains its prompt, expressions, target ID and answer pair identities. Both pairs and hints were inspected in each task.

- l32-step-6 pairs “Identify a price reduction” with “potongan harga” and “Ask how long an offer lasts” with “Tawaran harga ini sah hingga bila?” The P and two-word hints fit the target.
- l32-step-7 pairs “Ask how long an offer lasts” with the same question and “Identify a fixed price” with “harga tetap”. The T and first-two-words hints refer to the unchanged question target.
- l46-step-6 pairs “Identify another option” with “pilihan lain” and “Identify the word used to notify guests” with “maklumkan”. The P and two-word hints fit the target.
- l46-step-7 pairs the notify context with “maklumkan” and “State that it has been confirmed” with “sudah disahkan”. The M and one-word hints refer to the unchanged notify target.

The four revised contexts distinguish a noun phrase, a fixed price, another option and a confirmed status from their paired expressions. The swapped answer variants remain incorrect under these readings. The journey retains the target expressions and matching order within steps 6 and 7. This is a static content-path review and does not establish browser behavior.

**L395-01 · S3 · open** — Proposal finding references do not match the originating review. The correct references are V380-05 for l32-step-6, V380-01 for l32-step-7, V380-03 for l46-step-6 and V380-02 for l46-step-7. Correct the proposal, regenerate the candidate and independently recheck the new manifest binding. The wording itself is acceptable for this scoped context review.

## Limits

This review covers English contextual alignment, pair mappings and hints for the four tasks. It provides no qualified Malay-editor approval, rights clearance, source revalidation or learner validation. Internal review status remains required.

## Independent recheck

Reviewed regenerated manifest SHA256 `c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e` and proposal SHA256 `4e5e8ae2949bf63ff6a8a7c8a624ff03f0db80a447c3ef7754ec8d50508741c1`. All manifest file hashes match. The pack hash remains `27fa3c83c82ed5320296fa51d63345282dcaf5117e51fe8e5bdd2138e2f90753`, matching the previously reviewed pack.

**L395-01 · S3 · resolved on recheck** — The corrected proposal maps l32-step-6 to V380-05, l32-step-7 to V380-01, l46-step-6 to V380-03 and l46-step-7 to V380-02, matching the source review. The manifest binds the corrected proposal. The unchanged pack retains the reviewed wording, targets, hints and pair mappings. Scoped language-context review passes with the limits above.
