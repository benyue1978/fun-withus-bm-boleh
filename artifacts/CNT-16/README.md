# CNT-16 · Synthesis puzzles for editions 29–30

[Issue #151](https://github.com/benyue1978/fun-withus-bm-boleh/issues/151) follows accepted CNT-14 at `fee62bc3d6fafb971ca368a9abd2338bd452d79b`. The [manifest](author-manifest.json) pins the earlier graphs, source records, schema, skills and tools.

## Output

The [draft](../../content/drafts/cnt-16-capstones.json) contains two five-step context-matching puzzles. They combine earlier travel, shopping, work and health vocabulary. The ten primary target IDs resolve to accepted targets. No targets or first-transfer prompts are added. [Allocation](allocation.json) and [source references](source-references.json) resolve each step to its earlier target, lexical sense and rights record. Original synthesis wording remains provisional in [authorship](authorship.json).

The [verification report](verification.json) checks 140 earlier targets and 140 distinct first-transfer prompts, 20 typed routes, ordered hints and word counts. The runtime evaluator and [render check](render-verification.json) use a synthetic surrounding projection. The new prompts have no Spark word-count requirement.

## Whole-pack template allocation

The original 28 editions used situation, word-meaning and ordering eight times each, and matching four times. The accepted CNT-19 overlay at `fa97d74b75e5c91027405f954f9418349ea1e07b` changes two earlier puzzles. Applying it and the two matching capstones yields 7/7/8/8. [Verification](verification.json) checks the effective graph and [independent evidence](template-balance-recheck.json) binds the overlay and capstone hashes. The original drafts remain unchanged. Full-pack evaluation remains a separate gate.

## Reproduce

```sh
pnpm install --frozen-lockfile
node --experimental-strip-types artifacts/CNT-16/build.mjs
python3 artifacts/CNT-16/verify-sources.py --write
node artifacts/CNT-16/make-authorship.mjs
node --experimental-strip-types artifacts/CNT-16/verify.mjs --write
node --experimental-strip-types artifacts/CNT-16/verify-render.mjs --write
node artifacts/CNT-16/make-manifest.mjs
node artifacts/CNT-16/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-16/SHA256SUMS
```

Source verification requires network access. The manifest verifies historical Git revisions when history is available. In a source archive it verifies file hashes against the existing pins and can regenerate the manifest from those pins.

## Review and limits

The author is `/root/content_ops02`. The runtime did not expose a model run ID. The [independent five-lens report](review.json) records the scoped review and the [template recheck](template-balance-recheck.json). CNT-19 supplies the accepted earlier-puzzle overlay. Qualified language review remains outstanding. Source rights cover structured lexical facts. Original text requires rights reconciliation, qualified Malay review and real learner validation before public release. Candidate inclusion remains blocked.
