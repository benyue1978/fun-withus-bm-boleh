# CNT-14 · Arc 4 targets and puzzles for editions 25–28

[Issue #149](https://github.com/benyue1978/fun-withus-bm-boleh/issues/149) follows the accepted CNT-12 graph at main `611742b86159142ecccec85dc938a315a747b1fa`. The [author manifest](author-manifest.json) pins the schema, skills, tools and prior graph revisions.

## Output

The [draft](../../content/drafts/cnt-14-arc4.json) contains 20 new targets, 40 original provisional examples, four five-step puzzles and 20 first-transfer prompts. All four interaction kinds are represented. [Allocation](allocation.json) binds each target to its first step, examples, evidence and transfer. [Arc reconciliation](arc4-reconciliation.json) checks the 35 Arc 4 targets and 105 earlier targets. Spark copy belongs to CNT-13 and CNT-15.

[Source pins](source-pins.json) identify 20 Malay Wikidata Lexeme senses, revisions and byte hashes. [Source verification](source-verification.json) checks language, lemma and sense. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme data under CC0. These references support lexical senses only. Examples, prompts, choices, hints, feedback and transfers are original provisional text. [Authorship](authorship.json) records pending rights and unreviewed editorial decisions for original items.

## Reproduce

```sh
pnpm install --frozen-lockfile
node --experimental-strip-types artifacts/CNT-14/build.mjs
python3 artifacts/CNT-14/verify-sources.py
node artifacts/CNT-14/make-authorship.mjs
node --experimental-strip-types artifacts/CNT-14/verify.mjs --write
node --experimental-strip-types artifacts/CNT-14/verify-render.mjs --write
node artifacts/CNT-14/make-manifest.mjs
node artifacts/CNT-14/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-14/SHA256SUMS
```

Source archives can verify hashes and regenerate the manifest using unchanged pinned dependencies. Git revision verification requires repository history. A changed dependency needs a Git revision before it can be pinned. Source verification requires network access. Set `CNT14_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded source report. Regenerate the manifest and checksums after any output changes. The [verification report](verification.json) checks 40 typed routes against the real evaluator and the authored fragments in an otherwise synthetic complete-pack audit. Surrounding content and Sparks are synthetic. The [render report](render-verification.json) checks real component language tags with synthetic bindings.

## Limits

The author is `/root` in the content-author role. The runtime did not expose a model run ID. A distinct agent must review language/source, static relationships, time, journey and portable handoff against the exact draft. Candidate inclusion remains blocked. Agent review cannot establish qualified Malay-editor approval, legal rights clearance or learner validation. No learner projection or public release is authorized here.
