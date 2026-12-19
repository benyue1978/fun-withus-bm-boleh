# FB-02 reading gloss coverage

Issue [#338](https://github.com/benyue1978/fun-withus-bm-boleh/issues/338) covers the local assembled internal candidate. `coverage.json` records all 60 Sparks, original mark counts, added spans, exact surface and English target gloss, source/evidence/rights references, and unmatched lesson targets. It binds to the candidate pack checksum and each story body checksum. Existing curriculum targets from the story's own puzzle are matched verbatim at word boundaries, with longer phrases preferred. Nonoverlapping occurrences are added in target priority order. Repeated occurrences can be explored separately. The manifest contains 476 added spans and 123 unmatched lesson-target entries across the 60 stories. Unmatched targets and optional vocabulary remain for editorial work.

The manifest uses existing proposed target glosses. Matching forms cannot establish that a particular sense fits every occurrence. Each added span explicitly requires language and context review. Reviewers must check the sentence, sense, register and source locator, and confirm rights and attribution for the specific intended use. A changed body, target gloss, evidence, rights, or candidate revision requires regenerating and independently reviewing the manifest. Eligible source records are internal gate inputs and do not establish legal clearance. Unknown or revoked rights block projection. No qualified Malay approval or public release is claimed.

The local assembled build verifies the manifest against the validated candidate before adding learner highlight references. Existing Pocket and reading interactions consume those references; review metadata remains in the repository. This overlay is internal only. The projection asset has its own byte hash and offline cache key. Existing highlight IDs remain unchanged.

## Verification

- `node scripts/build-reading-gloss-manifest.mjs` regenerates the manifest from the pinned PACK-04 candidate.
- `node --test tests/reading-glosses.test.mjs tests/assembled-internal-pack.test.mjs` checks coverage, overlap, evidence, stale manifests and revoked rights.
- `pnpm exec vitest run tests/spark-reading.test.tsx tests/learner-pocket.test.ts` checks existing reading and Pocket behavior.
- `pnpm exec playwright test tests/browser/story-pocket.spec.ts` exercises keyboard-accessible controls and offline Pocket revisit on the existing browser fixture.

Independent review remains required for static integrity, temporal/version behavior, the learner journey, process and portability, and language/source evidence. Browser fixture coverage does not prove all 60 stories' semantic accuracy or complete real-device accessibility.
