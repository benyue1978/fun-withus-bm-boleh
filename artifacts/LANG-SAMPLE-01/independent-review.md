# LANG-SAMPLE-01 independent recheck

Reviewer role `val_independent_review` reviewed `5ea3a8629b41ac95fd4ca4e5299f176edea26a56` against base `0be526a47b03b2b0df5cfebcafaf3eb620d8f96e`. This is an internal source-level plausibility review. I am not a qualified Malay editor.

## Frozen scope

Only scope.md, review.md and evidence.json changed from base. SHA-256 of pack.json and REVIEW-QA-01/README.md matched scope.md. Independently checked all 12 lesson IDs, template IDs, step and target lists against the pack. All 36 puzzle, story and target hashes matched using compact UTF-8 JSON in source property order, with targets in the listed order. Scope covers eight arcs plus four synthesis lessons and 96 steps. This purposive sample cannot establish a pack-wide error rate.

## Findings recheck

* LANG-01, provisional S3, retain for editorial review. l57-step-2 explicitly asks for familiar direct address and accepts awak, with boleh for permission. The general hints ask the learner to match meanings. The answer fits familiarity, but the visitor's age and relationship are unspecified. The story does not use awak. DBP describes close relationships and peers as relevant to usage. Specify a close peer in the prompt or add register guidance. [DBP guidance](https://prpm.dbp.gov.my/Cari1?d=175768&keyword=ganti+nama+diri).
* LANG-02, S3 confirmed as hint ambiguity. l10-step-4 asks for a sentence, and accepts Saya mahu lebih sayur. The L and one-word hints fit lebih alone. The sentence is plausible in a food context. Clarify that both hints refer to the target expression or provide sentence-order hints. The same mismatch occurs in l24-step-1 and l38-step-1.
* LANG-03, S3 confirmed at source level. l24-step-7 orders Rambutnya / pendek / . and hints R and one word, consistent with the target but potentially confusing for the sentence task. The accepted order is sensible. UI spacing was not tested. l38-step-7 accepts Berapakah tempoh syif ini. with a full stop despite the question wording, and hints T and one word refer to tempoh. Change the stop to a question mark and clarify hint scope. Verify rendered punctuation before closing.
* LANG-04, retain as contextual coverage suggestion, S3 provisional. l46-step-1 and step-8 match postponement to menangguhkan. The story moves the event indoors after rain, with no postponement. The general matching hints in step 1 do not assert a story event. Step 8 hints S and two words for sudah disahkan, while the other pair is menangguhkan. The lexical match appears plausible. Add a hypothetical postponement example if story grounding is intended. No wrong answer established.

## Unflagged controls

* l01-step-1 asks for a greeting on a video call. Helo is accepted over jumpa lagi. H and one-word hints fit helo. The story uses a greeting on meeting a neighbour and jumpa lagi on departure, supporting the distinction.
* l18-step-1 pairs route identification with laluan and next stop with perhentian seterusnya. The L and one-word hints fit laluan. The story describes a route and the next stop, with both expressions present. These are labels appropriate to the matching task.
* l32-step-1 pairs one hundred and one thousand ringgit with seratus and seribu. The S and one-word hints fit the first target seratus but could refer to either option without target context. The story uses seratus for a budget and seribu in a hypothetical quantity, so the numbers fit while the exact price-confirmation context is not reproduced. Consider clarifying which pair the hints address.

No clear meaning reversal found in these controls. The hints' target specificity deserves broader review. These judgments remain provisional, especially register, naturalness and regional usage. No qualified editorial approval, learner validation or rights clearance is implied. Findings remain open until the author addresses them and a distinct reviewer checks the changes.

## Disposition recheck

Reviewed `c9861f9d6d0f6ce2afda70796732e31b8e4e431e`. The S3 deferral accurately maps LANG-02/03 to open #353, whose deliverable covers ordering hints, question punctuation and rendered checks. Open #230 covers qualified editorial and rights decisions, so LANG-01/04 are appropriately referred for consideration. These referrals do not establish completed fixes or editorial approval. No S1/S2 was established in this sample.
