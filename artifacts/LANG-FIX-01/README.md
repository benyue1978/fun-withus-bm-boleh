# LANG-FIX-01 · Internal candidate

[Issue #353](https://github.com/benyue1978/fun-withus-bm-boleh/issues/353) follows the provisional findings in #352. [Evidence](evidence.json) binds the historical PACK-04 source, schema, author skill, and correction files. The source remains unchanged.

## Scope

Reviewed the ordering hint patterns across 14 lessons. The 88 target-expression steps now identify the target expression in the hints. The 48 sentence-start steps already identify the sentence and remain unchanged. Target-expression prompts using the “sentence about” pattern now identify the target expression explicitly. The final segment of l38-step-7 ends with a question mark. Answer IDs and routes remain unchanged.

The local-only candidate derives version `1.3.1` from the pinned source. The correction plan binds each changed source step by canonical checksum. The projected content, evaluator and word-challenge descriptors share the derived checksum. Existing practice and source-credit bindings are reused only for this exact text-only revision. The original PACK-04 artifacts and public release gates remain intact.

## Verification and limits

Run `node --test tests/lang-fix-01.test.mjs` and `pnpm exec playwright test tests/browser/lang-fix-01.spec.ts tests/browser/source-credits.spec.ts`. The unit suite also invokes the targeted contract checks. Run the standard lint, typecheck, unit, content audit and build checks.

This is a provisional copy correction. The source records and rights scope are unchanged. Qualified Malay editorial review, rights clearance and learner validation remain separate public-release gates under #230. An independent reviewer must check the exact revision and record findings before acceptance. The automated checks cannot establish naturalness or legal rights.
