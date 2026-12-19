# FB-02 independent integration review

Issue #338. Reviewer role host_final_review. Reviewed b4cab0c489ad0d10d4c13d4c980a503c2450cb53. I authored the initial l31–60 decisions, so their semantic judgments were excluded from this review.

## Findings

No blocking integration findings. The proposal is regenerated from the pinned candidate and compared in full. Decisions bind both body and span hashes. Only accepted spans enter the projection. Public evidence binds the coverage and both decision files and requires separate editorial qualification and rights scope. Historical REL-05 verification checks its pre-overlay projection; new overlay checks are separate.

## Context sampling of l01–30

- l03-spark-gloss-201 rejects orang in “tiga orang pelajar”: it counts people here.
- l22-spark-gloss-192 rejects rumah in “Tuan rumah membuka pintu”: tuan rumah means host.
- l24-spark-gloss-804 rejects pendek in “rambut pendek”: the hair is short.
- l09-spark-gloss-197 accepts susu in “Sebotol susu disimpan”: milk is appropriate.
- l22-spark-gloss-1250 accepts rumah in “membandingkan rumah ini dengan rumah lain”: house fits.
- l10-spark-gloss-813 remains uncertain for kurang in “apa yang masih kurang”: lacking is more natural than less.

## Verification

- `node --test tests/reading-glosses.test.mjs tests/assembled-internal-pack.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs` passed 10 tests, including stale, duplicate, missing, revoked-rights and synthetic public build cases.
- `node scripts/verify-rel-05.mjs --guard` passed.
- `pnpm exec playwright test tests/browser/reading-glosses.spec.ts` passed at 320px and 1280px, covering keyboard selection, save and offline revisit.

Sampling is not a qualified Malay editorial review or legal clearance. Browser coverage exercises selected paths, and the l31–60 semantic decisions require another independent reviewer. No public launch is authorized.

## Candidate pin ordering recheck

Reviewed f3e6f5584c472e613042c2aa436e71b819525bb2. The local candidate manifest hash is checked before overlay evidence is read. The stale-pin fixture deliberately lacks overlay files and now receives the pin mismatch. Unsafe path and hosted-environment guards remain intact. No blocking findings.

`node --test tests/local-assembled-pack.test.mjs tests/reading-glosses.test.mjs` passed 5 tests. Targeted ESLint passed.
