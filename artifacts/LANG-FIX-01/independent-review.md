# LANG-FIX-01 independent review

Reviewed a4b232534ccbfb236b88aa2a2a6b40d2d394deb0 (Issue #353), source b33162b16dd668153064e07a633bc6eae4a04240. Independent reviewer of the implementation and evidence.

## Findings

LF-R1, S2, open. The derived projection retains old per-puzzle contentVersionRef checksums after the pack's puzzle versions change. Running the v1.3 standalone audit on temporary applyLangFix outputs returned structural fail, PROJECTION-MISMATCH-001. The unmodified PACK-04 baseline structurally passes. Comparing projectLearnerPack(corrected.pack) to the returned projection identifies eight mismatched puzzle checksums. The pack-level checksum, evaluator and word-challenge checks in the targeted test pass, but miss these references. Fix projection references from the corrected pack and rerun the full audit and independent recheck.

LF-R2, S2, open for public handoff. scripts/public-release.mjs does not invoke applyLangFix; the authorized public-v1 path still applies only reading glosses. README explicitly describes a future manual candidate and new authorization. No evidence of an executable corrected public candidate and authorization path was found. Implement and test the same transformation with fresh candidate-bound authorization and stale-approval rejection before claiming public-v1 parity. Existing authorization must remain invalid for changed assets.

## Verification

node --test tests/lang-fix-01.test.mjs passed 2/2. Playwright lang-fix-01 and source-credits passed 2/2. Targeted stale plan and projection counterexamples passed. Inspected the bounded 88-step plan and unchanged answer variants, source, rights and editorial records. The standalone v1.3 audit additionally reports REVIEW-STATUS-001, also present in the baseline; public review remains outstanding. The generic content-audit CLI selected the legacy auditor and also exited 1; the v1.3 audit was invoked directly for the structural comparison. No qualified Malay review or rights clearance is established.
