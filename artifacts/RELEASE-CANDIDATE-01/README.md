# RELEASE-CANDIDATE-01 · #437

Historical 1.3.5 integration record. The current local candidate is 1.3.6 in [RELEASE-REVIEWED-01](../RELEASE-REVIEWED-01/candidate/manifest.json). Its selected files and bindings are independently checked by the reviewed builder and runtime tests. This record does not authorize public distribution.

The opt-in local production build `BM_PACK_MODE=agent-edit-01 pnpm build` selects the reviewed 1.3.5 successor. The default remains 1.3.4. Both modes reject hosted Vercel environment markers. This path is for local candidate verification and does not authorize public distribution.

The loader pins the candidate manifest, every manifest file, and the matching lesson support. It recomputes projection, evaluation, reading gloss and practice bindings. Tests cover tampering, hosted rejection, same-version resume, cross-version rejection and current-format portable session roundtrip. Existing progress is retained under its version; no migration is added.

## Independent review

Reviewer `/root/candidate_review` inspected the implementation and tests. Initial S2 finding was that the Node candidate test was absent from the required unit command. The command now includes it, tests cover all three hosted markers, and the portable fixture includes a candidate session. The reviewer independently rechecked the fix. No remaining findings in the reviewed scope.

| File | SHA-256 |
| --- | --- |
| scripts/production-pack.mjs | 67f09a3c703ff7f4536ec434f30a2a5be4fcf1e01f39526f4a10f4bc66f0c7a3 |
| package.json | f886bdc7f0bc9e2a4e9476c4149c6656bee3c3b3e634905a63e0b7868914e899 |
| tests/agent-edit-01-candidate.test.mjs | 7d8d76f440f027de28613af65819c9fc8d25249c51567fb7b1340ed8108d3712 |
| tests/agent-edit-01-progress.test.ts | 3a5f9808f61bf16997346c401529d9e4118ecc5c7e5ac9c8ddd2d1fd637cdf1 |
| candidate manifest | f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334 |
| lesson support | 3a1dc27d42c6d8a0d89c4eec90d1b5735e7ce25cfaac076bc60d75de835c41e3 |

Verification: candidate Node tests 3/3, candidate Vitest 2/2, typecheck, targeted ESLint and opt-in build passed locally. The coordinator also ran lint, typecheck, unit, content-audit and default build. The build remains internal.
