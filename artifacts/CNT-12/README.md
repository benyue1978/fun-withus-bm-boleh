# CNT-12 · Arc 4 targets and puzzles for editions 22–24

[Issue #147](https://github.com/benyue1978/fun-withus-bm-boleh/issues/147) follows the accepted CNT-10 graph at main `9906dde0e31459a348e27d3c1d7bd59a34a650d9`. The [author manifest](author-manifest.json) pins the schema, skills, tools and prior graph revisions.

## Output

The [draft](../../content/drafts/cnt-12-arc4.json) contains 15 new targets, 30 original provisional examples, three five-step puzzles and 15 first-transfer prompts. Each step has two ordered hints and typed accept/reject routes. [Allocation](allocation.json) binds targets to their first steps, examples, evidence and transfers. [Arc reconciliation](arc4-reconciliation.json) checks the 15 new targets and 105 earlier targets. Sparks and remaining Arc 4 content belong to later issues.

[Source pins](source-pins.json) identify 15 Malay Wikidata Lexeme senses and exact revisions and byte hashes. [Source verification](source-verification.json) checks language, lemma and sense. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme data under CC0. These references support lexical senses only. Examples, prompts, choices, hints, feedback and transfers are original provisional text. [Authorship](authorship.json) records pending rights and unreviewed editorial decisions for original items.

## Reproduce

```sh
pnpm install --frozen-lockfile
node --experimental-strip-types artifacts/CNT-12/build.mjs
python3 artifacts/CNT-12/verify-sources.py
node artifacts/CNT-12/make-authorship.mjs
node artifacts/CNT-12/reconcile.mjs
node --experimental-strip-types artifacts/CNT-12/verify.mjs --write
node --experimental-strip-types artifacts/CNT-12/verify-render.mjs --write
node artifacts/CNT-12/make-manifest.mjs
node artifacts/CNT-12/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-12/SHA256SUMS
```

Source verification requires network access. Set `CNT12_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded source report. Regenerate the manifest and checksums after output changes. [Verification](verification.json) checks 30 typed routes using the real evaluator and the authored fragments in an otherwise synthetic complete-pack audit. Surrounding content and Sparks are synthetic. [Render verification](render-verification.json) checks real component language tags with synthetic bindings.

## Limits

The author is `/root/content_ops02` in the content-author role. The runtime did not expose a model run ID. The [independent review](review.json) covers language/source, static relationships, time, journey and portable handoff against the exact draft. CNT12-R1 identified a transfer too close to its original task. The revised transfer requests help lifting a box, and the reviewer verified the fix. Candidate inclusion remains blocked. Agent review cannot establish qualified Malay-editor approval, legal rights clearance or learner validation. No learner projection or public release is authorized here.
