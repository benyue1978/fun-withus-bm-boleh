# LANG-FIX-01 independent review

Reviewed a4b232534ccbfb236b88aa2a2a6b40d2d394deb0 (Issue #353), source b33162b16dd668153064e07a633bc6eae4a04240. Independent reviewer of the implementation and evidence.

## Findings

LF-R1, S2, open. The derived projection retains old per-puzzle contentVersionRef checksums after the pack's puzzle versions change. Running the v1.3 standalone audit on temporary applyLangFix outputs returned structural fail, PROJECTION-MISMATCH-001. The unmodified PACK-04 baseline structurally passes. Comparing projectLearnerPack(corrected.pack) to the returned projection identifies eight mismatched puzzle checksums. The pack-level checksum, evaluator and word-challenge checks in the targeted test pass, but miss these references. Fix projection references from the corrected pack and rerun the full audit and independent recheck.

LF-R2, S2, open for public handoff. scripts/public-release.mjs does not invoke applyLangFix; the authorized public-v1 path still applies only reading glosses. README explicitly describes a future manual candidate and new authorization. No evidence of an executable corrected public candidate and authorization path was found. Implement and test the same transformation with fresh candidate-bound authorization and stale-approval rejection before claiming public-v1 parity. Existing authorization must remain invalid for changed assets.

## Verification

node --test tests/lang-fix-01.test.mjs passed 2/2. Playwright lang-fix-01 and source-credits passed 2/2. Targeted stale plan and projection counterexamples passed. Inspected the bounded 88-step plan and unchanged answer variants, source, rights and editorial records. The standalone v1.3 audit additionally reports REVIEW-STATUS-001, also present in the baseline; public review remains outstanding. The generic content-audit CLI selected the legacy auditor and also exited 1; the v1.3 audit was invoked directly for the structural comparison. No qualified Malay review or rights clearance is established.

## Independent recheck of 89fc0a723c6d6c1626b50bdf2034fa70b393e00d

LF-R1, S2, closed. The v1.3 standalone audit passes structurally; all puzzle references match their pack content versions. The internal draft still has the expected review blocker.

LF-R2, S2, rechecked. The export/finalization flow and normal public authorization path now have a synthetic end-to-end test. The old authorization rejects replaced content as stale, and a fresh synthetic authorization builds successfully with corrected punctuation. This establishes the technical path only. Public release remains blocked by LF-R3.

LF-R3, S2, open. finalizeLangFixDraft excludes only editorial references, editorial records and content versions from its content-only comparison. Changing rightsRecords or sources is rejected as reviewed content differs from draft. All 195 original rights records are eligible with permittedUses containing only learner-projection. The langFixed synthetic fixture retains these records, and the release gate checks learner-projection without establishing public distribution rights. A separate signed rights evidence record does not itself allow updating the underlying provenance or permission terms in this flow. Permit bounded, independently reviewed rights and provenance updates with stable subject links, rebuild bindings, and test rejection of missing public scope and unauthorized content changes. No legal clearance is established here.

Verification: node --test tests/lang-fix-01.test.mjs passed 4/4, including the synthetic Vite public build, stale authorization and altered pack version rejection. Independently attempted changes to rightsRecords and sources through finalization; both were rejected. Synthetic results do not establish actual approval or launch authority.

## Independent recheck of 863eeefc375496c67d3a0b0f8b94230879ce5861

LF-R3, S2, rechecked. The finalizer now allows bounded rights and source metadata edits, requires per-record before/after hashes and evidence pins, and preserves subject identities. Public authorization checks the history and credits hashes and requires public-distribution scope. The synthetic build and stale authorization tests pass. No real rights clearance is established. The following new findings remain open.

LF-R4, S2, open. validatePublicRightsHistory accepts a fabricated historical baseline. I constructed 390 source/rights records with before equal to after, an arbitrary 64-character sourceChecksum, and a single synthetic evidence file. The validator accepted the history for the candidate. It checks the checksum's format and agreement with the review, and rebuilds validation from supplied snapshots, without resolving the historical PACK-04 baseline. Bind the baseline to the pinned source revision and checksum and compare every before record against it. Add the fabricated-history counterexample. A separate public authorization is still required.

LF-R5, S2, open. validatePublicCredits accepted 195 entries with correct source IDs, titles and creators but deliberately incorrect publisher, license, attribution and URLs. The gate pins the credits hash in the rights approval, yet does not check these fields against the reviewed source and rights records. Validate coverage and attribution against the reviewed records, including restrictions and links, and reject mismatched credits in tests. Human review of actual grants remains necessary.

Verification: node --test tests/lang-fix-01.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs tests/content-operations/public-v1.3.test.mjs passed 18/18, including fresh synthetic Vite build and stale authorization rejection. The two direct validator counterexamples above were accepted. No public authorization or deployment was created.

## Independent recheck of 0556c2f40a361aeaca421e3c52b0f0ed80f03f87

LF-R4, S2, closed for the pinned 1.3.1 LANG-FIX-01 identity. The gate now recomputes the baseline checksum and enforces the fixed checksum for that identity. LF-R5, S2, closed for the tested source credits. The validator compares each credit against its reviewed source and rights record and checks complete grant coverage. Wrong publisher, license, attribution, URLs and scope fail in the new tests.

LF-R6, S2, open. The baseline pin is conditional on pack ID and version or the explicit workflow label. I changed the candidate version to 1.3.2, selected the generic rights-revision workflow, supplied the candidate itself as the historical baseline with before equal to after and public permissions, and used a single synthetic evidence file. validatePublicRightsHistory accepted it. A fresh independent authorization is still required, but the generic workflow can evade the named candidate's baseline constraint by changing identity. Bind the intended release lineage and baseline in the authorization policy independently of editable candidate identity, and add this counterexample. The generic workflow can remain available for independently pinned baselines.

Verification: node --test tests/lang-fix-01.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs tests/content-operations/public-v1.3.test.mjs passed 18/18, including fresh synthetic Vite public build and stale approval rejection. No real grant or launch approval was established.

## Independent recheck of 11bc68ada4e289fd20dc71a7a3d0e11b8fb8fdc1

LF-R6, S2, closed for the reviewed registry. The registry fixes workflow, candidate version, source checksum and baseline artifact hash. The gate checks the registered entry and baseline bytes and compares content and version identities. Version/workflow relabeling and changed baseline/content counterexamples are covered by the targeted tests.

LF-R7, S2, open. Existing learner progress does not carry forward from 1.3.0 to 1.3.1. Using the actual PACK-04 projection and evaluator and the corrected draft through Vite SSR, the same saved attempt resumed with the old context and returned unavailable with the new context. A completed lesson 38 with its matching story open changed from complete 8/8 to revised 0/8; an in-progress lesson changed from 1 credited step to revised 0. The stored history remains present, but the learner must redo work. A due prompt from the old version no longer matches the current version, and the available-change policy returns unavailable. The due-review UI also requires the matching version. Provide a reviewed, bounded migration for equivalent steps, sessions and review prompts, with persisted provenance and tests of completed/in-progress/due records. Do not silently credit changed answer semantics.

Verification: node --test tests/lang-fix-01.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs tests/content-operations/public-v1.3.test.mjs passed 18/18, including synthetic fresh Vite build and stale authorization checks. The version transition checks above used actual domain functions and real candidate assets with synthetic local progress records.

## Independent recheck of 010cc27b013fc0d92aab83e12137e079fea489c1

LF-R7, S2, closed for the pinned internal 1.3.1 candidate. The targeted tests recompute pack and puzzle bindings, check unchanged evaluator routes and review prompts, reject conflicting hashes and altered step lists, and retain historical records. Completed and partial routes retain credit. The Chromium test imports a 1.3.0 portable file into IndexedDB, resumes the next step, saves a new checkpoint and records due review and practice events while retaining the original checkpoint and attempt. Review clock and transfer suites passed. The compatibility registry is application-owned and checks exact pack, puzzle and template identities.

LF-R8, S2, open for public release. The compatibility target is the internal checksum only. Public finalization requires changed rights records, which change the pack checksum. Consequently isLangFixTarget will reject the newly authorized public candidate and its progress migration will not apply. This limit is acknowledged in progress-fix.md. Add a separately reviewed public lineage bound to the final authorized content and verify migration against that exact candidate before launch. Keep the authorization gate independent of migration eligibility.

The six 320/1280 captures from 2333ec8 were inspected. Hints, question punctuation and source credits are readable and correspond to the documented local candidate. The capture script navigates the actual preview and uses the checked-in answer routes. The images provide visual evidence only.

Verification: targeted progress and daily journey Vitest 16/16; review scheduling, review session, transfer, due review and progress Vitest 42/42; Chromium progress, language and credits 3/3. No screen-reader speech or real public authorization was tested.

## Independent recheck of b551b7c0ba6ca1f4ecd94a367a6e24ca1cacec65

LF-R8, S2, closed for the synthetic authorized public candidate. The public gate validates authorization before deriving the registry. Derivation compares exact bounded content and answer routes and checks version hashes. Targeted counterexamples reject changed content, version and checksum. The fresh synthetic public Chromium build imports old progress, resumes, displays a completed route and answers a due review. Its regression was committed separately as aa7bdeb.

The synthetic build's 14 JS/JSON/HTML files contained no rightsRecords, licenseOrConsent, reviewerQualification or historical pack path markers. This marker scan is limited and is not a general privacy proof. The registry carries pack/puzzle identities, hashes and step IDs for compatibility.

The initial b551b7c revision failed six targeted Vitest tests because the separate Vitest configuration omitted the compatibility define. The author supplied an uncommitted configuration correction during review. With that correction, targeted Vitest passed 39/39. Its committed revision requires recheck. Node public tests passed 9/9, and the synthetic public browser test passed 1/1. No real authorization or deployment was performed.

## Independent recheck of feb88ae459945319d15e3bc3d2349beb185edb97

The first-lesson scaffold regression is resolved. RuntimeSituationPuzzle reuses the original scaffold only when matchesLangFixRef verifies the complete target pack, puzzle, template and step reference. The fallback uses the historical scaffold checksum. Direct counterexamples with changed pack checksum, puzzle checksum, template version and step ID all returned false.

The public authorization gate still pins scaffold editorial and rights evidence to the exact scaffold source bytes, with qualification and public-distribution scope checks. The public-release negative tests reject changed scaffold bytes and missing rights evidence. A fresh synthetic authorized public Vite build was opened in Chromium and both first-lesson hints were visible. This does not establish real editorial or rights clearance.

Verification: Playwright beginner-scaffolds, lang-fix-public and assembled-candidate passed 10/10, including four viewport widths. Node public-release and lang-fix tests passed 7/7. Vitest beginner-scaffolds and lang-fix-progress passed 8/8. No deployment was performed.
