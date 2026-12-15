# CNT-16 · Synthesis puzzles for editions 29–30

[Issue #151](https://github.com/benyue1978/fun-withus-bm-boleh/issues/151) follows accepted CNT-14 at `fee62bc3d6fafb971ca368a9abd2338bd452d79b`. The [manifest](author-manifest.json) pins the earlier graphs, source records, schema, skills and tools.

## Output

The [draft](../../content/drafts/cnt-16-capstones.json) contains two five-step context-matching puzzles. They combine earlier travel, shopping, work and health vocabulary. The ten primary target IDs resolve to accepted targets. No targets or first-transfer prompts are added. [Allocation](allocation.json) and [source references](source-references.json) resolve each step to its earlier target, lexical sense and rights record. Original synthesis wording remains provisional in [authorship](authorship.json).

The [verification report](verification.json) checks 140 earlier targets and 140 distinct first-transfer prompts, 20 typed routes, ordered hints and word counts. The runtime evaluator and [render check](render-verification.json) use a synthetic surrounding projection. The new prompts have no Spark word-count requirement.

## Whole-pack template allocation

The accepted 28 editions use situation, word-meaning and ordering templates eight times each, and matching four times. Both capstones use matching, bringing the counts to 8/8/8/6. The charter calls for seven or eight editions per template. That balance requires coordinated revision of earlier accepted puzzles and remains open for whole-pack review. This task preserves the earlier artifacts.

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

The author is `/root/content_ops02`. The runtime did not expose a model run ID. Independent five-lens review is pending. Source rights cover structured lexical facts. Original text requires rights reconciliation, qualified Malay review and real learner validation before public release. Candidate inclusion remains blocked.
