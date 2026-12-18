# GAME-04 independent review

- Source issue: #315
- Reviewed revision: 268b1ee255025afb2df0ba918d59b7267d534edc
- Reviewer role: independent morphology reviewer, distinct from artifact author
- Outputs: content/morphology-practice.v1.json, src/components/MorphologyPractice.tsx, scripts/validate-morphology-practice.mjs and associated routing/tests

## Findings and disposition

- GAME04-R1 (S2, resolved on 268b1ee): The prior bare reduplication forms lacked context for selecting a meaning. Rechecked all 16 contexts across l06, l13, l20, l27, l34, l41, l48 and l55. Each contains its target form and provides a plausible cue for the selected reading, including the emphatic betul-betul and sequential satu-satu. Context is rendered with lang="ms". Validation rejects absent context and context without the form. Qualified editorial confirmation remains pending.
- GAME04-R2 (S3, accepted limitation): PRPM lookup URLs may return corpus results and the grammar references describe patterns generally. These do not establish sense accuracy or rights clearance. The record preserves internal-review-pending and documents separate qualified editorial and rights gates.

## Additional checks

Inspected all 14 root-affix examples in l05, l12, l19, l26, l33, l40 and l47 for plausible root and affix analysis. No additional blocking issue identified. Native details, fieldsets, radio labels, status announcements and next-heading focus are present. Edition, kind and pack checksum matching guard routing. Practice remains optional and separate from scored progress.

The focused command `npx vitest run tests/word-form-practice.test.tsx` passed four tests. Tests exercise routing mismatch, context validation and retry/advance for both kinds. They do not establish linguistic correctness or full browser accessibility. Public build approval integration is outside this reviewed revision and requires separate verification.
