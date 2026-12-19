# LANG-FIX-01 · Internal candidate

[Issue #353](https://github.com/benyue1978/fun-withus-bm-boleh/issues/353) follows the provisional findings in #352. [Evidence](evidence.json) binds the historical PACK-04 source, schema, author skill, and correction files. The source remains unchanged.

## Scope

Reviewed the ordering hint patterns across 14 lessons. The 88 target-expression steps now identify the target expression in the hints. The 48 sentence-start steps already identify the sentence and remain unchanged. Target-expression prompts using the “sentence about” pattern now identify the target expression explicitly. The final segment of l38-step-7 ends with a question mark. Answer IDs and routes remain unchanged.

The local-only candidate derives version `1.3.1` from the pinned source. The correction plan binds each changed source step by canonical checksum. The projected content, evaluator and word-challenge descriptors share the derived checksum. Existing practice and source-credit bindings are reused only for this exact text-only revision. The original PACK-04 artifacts and public release gates remain intact.

## Verification and limits

Run `node --test tests/lang-fix-01.test.mjs` and `pnpm exec playwright test tests/browser/lang-fix-01.spec.ts tests/browser/source-credits.spec.ts`. The unit suite also invokes the targeted contract checks. Run the standard lint, typecheck, unit, content audit and build checks.

This is a provisional copy correction. The source records and rights scope are unchanged. Qualified Malay editorial review, rights clearance and learner validation remain separate public-release gates under #230. An independent reviewer must check the exact revision and record findings before acceptance. The automated checks cannot establish naturalness or legal rights.

## Public candidate handoff

The public-v1 release path still reads its separately authorized candidate. This change does not alter an authorized public artifact or its approval. To propose the correction for public release, a release operator must run `applyLangFix` from `scripts/lang-fix-01.mjs` against the pinned PACK-04 pack, projection and word challenges with the checked-in plan, then generate a new public candidate manifest and bind the returned pack, projection, evaluator and challenge hashes. The conversion rejects a different source checksum and preserves source/rights records and answer routes. The resulting version and content checksum are recorded above and tested by `tests/lang-fix-01.test.mjs`.

The new candidate needs a qualified editorial review, rights recheck for the intended use, independent review of the changed text, and a newly authorized release report and launch bindings under the public gate. Existing approval hashes cannot authorize this revision. No public signing or deployment was performed.

## Reissue procedure

Run `node scripts/export-lang-fix-01.mjs /absolute/path/new-draft` to export a
structurally checked draft. The destination must not exist. The draft retains
the editorial blocker. An independent qualified editor must review the exact
text and record actual editorial decisions. Rights clearance remains a separate
decision. Supply the resulting reviewed pack as the third argument to
`node scripts/export-lang-fix-01.mjs /absolute/path/new-reviewed /path/reviewed-pack.json`.
The finalizer permits editorial records and references to change, requires the
original rights records to remain unchanged, rejects other content changes,
recomputes version checksums and regenerates all bound outputs. It refuses
unresolved audit blockers. Further text changes require a new reviewed source
and adaptation plan.

The finalizer also requires a fourth argument containing the rights review
record. It accepts bounded source metadata and rights updates while keeping
source and rights IDs, subject links and other content fixed. The review binds
before/after hashes for every source and rights record, the intended
`public-distribution` use, reviewer identity and qualification, and a
repository-local redacted evidence file and hash for each record. The
`rights-history.json` output retains the original and revised records and
binds them to the finalized pack. The code verifies recorded evidence and
hashes. A qualified rights reviewer must establish the actual permissions.

Run `node scripts/export-lang-fix-01.mjs /path/new-reviewed /path/reviewed-pack.json /path/rights-review.json`.
The reviewed pack must retain the draft version identities. The tool rebuilds
checksums and refuses unresolved audit blockers. Changed rights require
separate public credits prepared and reviewed against the revised sources and
grants. Install those credits at `src/assets/credits/public-credits.json`,
including source IDs on each entry, and bind them in the rights approval.
The exporter does not reuse the old credits alias for a rights revision.

Install the finalized word challenges and practice files at their corresponding
`content/` paths, and the gloss coverage and two decision files at their
`artifacts/FB-02/` paths. These changes and the credits must precede the build
fingerprint. Place the finalized pack at a new candidate path. Obtain a fresh
observed review report and bindings for that exact file, then a new public
authorization with evidence bound to its subject, installed sidecars,
rights history and credits. `public-v1` verifies those records before building.
The exporter never creates approval or launch records. Synthetic tests exercise
a freshly authorized reissue through the public build and reject replacement
of an old authorized pack. No real public rights or launch are established.
