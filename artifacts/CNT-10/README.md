# CNT-10 · Arc 3 targets and puzzles for editions 18–21

[Issue #145](https://github.com/benyue1978/fun-withus-bm-boleh/issues/145) follows the accepted CNT-08 graph at main `7d85009b3dc103c46e1d86c5f5644afdbb021576`. The [author manifest](author-manifest.json) pins the schema, skills, tools and prior graph revisions.

## Output

The [draft](../../content/drafts/cnt-10-arc3.json) contains 20 new targets, 40 original provisional examples, four five-step puzzles and 20 first-transfer prompts. The puzzles use situation choice, word meaning, sentence ordering and context matching. Each step has two ordered hints and typed accept/reject routes. [Allocation](allocation.json) binds the targets to their first steps, examples, evidence and transfers. [Arc reconciliation](arc3-reconciliation.json) checks all 35 Arc 3 targets and 70 earlier targets. Spark copy belongs to CNT-09 and CNT-11.

[Source pins](source-pins.json) identify 20 Malay Wikidata Lexeme senses and exact revisions and byte hashes. [Source verification](source-verification.json) checks language, lemma and sense. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme data under CC0. These references support lexical senses only. Examples, prompts, choices, hints, feedback and transfers are original provisional text. [Authorship](authorship.json) records pending rights and unreviewed editorial decisions for original items.

## Reproduce

```sh
pnpm install --frozen-lockfile
node --experimental-strip-types artifacts/CNT-10/build.mjs
python3 artifacts/CNT-10/verify-sources.py
node artifacts/CNT-10/make-authorship.mjs
node --experimental-strip-types artifacts/CNT-10/verify.mjs --write
node --experimental-strip-types artifacts/CNT-10/verify-render.mjs --write
node artifacts/CNT-10/make-manifest.mjs
node artifacts/CNT-10/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-10/SHA256SUMS
```

Source verification requires network access. Set `CNT10_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded source report. Regenerate the manifest and checksums after any output changes. The [verification report](verification.json) checks 40 typed routes using the real evaluator and the authored fragments in an otherwise synthetic complete-pack audit. Surrounding content and Sparks are synthetic. The [render report](render-verification.json) checks the real components' language tags with synthetic bindings.

## Limits

The author is `/root` in the content-author role. The runtime did not expose a model run ID. A distinct agent reviewed language/source, static relationships, time, journey and portable handoff against the exact draft. The [review report](review.json) records the bounded conclusions and remaining limits. Candidate inclusion remains blocked. Agent review cannot establish qualified Malay-editor approval, legal rights clearance or learner validation. No learner projection or public release is authorized here.

## Review fixes

The independent review of `22d2946e` found generic feedback and rationale across all steps, two transfers too close to their original tasks, and an address response that omitted the address. The revised copy supplies specific feedback, distinct transfers and a fictional address. The independent [recheck](review.json) verifies the fixes.
