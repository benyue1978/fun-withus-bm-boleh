# CNT-06 · Arc 2 target graph for editions 08–14

[Issue #140](https://github.com/benyue1978/fun-withus-bm-boleh/issues/140) requests 35 new Malay targets, five per edition. The accepted CNT-04 intake is main `b2247033673a8022a6c985692e1c34f0f82736b3`. Exact schema, skill, prior graph and design-fixture revisions and hashes are in the [author manifest](author-manifest.json).

## Deliverables

The [target graph](../../content/drafts/cnt-06-target-graph.json) contains 35 targets, 70 original provisional examples, 105 typed evidence links, 35 sources and 35 rights records. [Allocation](allocation.json) maps each target to an edition, puzzle and first step. The [graph report](graph-report.json) records the fragment schema, relationship, allocation and duplicate checks against the 35 Arc 1 targets. [Copy](copy.json) is the authored input.

Day 08 retains `edition-08`, `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01` and `lex-bm-bungkus-001`. The allocation also reconciles the design fixture's `spark-08`, `spark-08-highlight-bungkus-001`, `review-08-01` and save action to that target. This records identity only. CNT-07 owns puzzle, transfer and Spark copy, answer routes, source/version links and final highlight offsets.

## Sources and rights

[Source pins](source-pins.json) identify 34 Malay Wikidata Lexeme senses and one English Wiktionary Malay-section entry for `bungkus`. [Source verification](source-verification.json) checks the pinned bytes, revision, language, lemma and sense or section. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme facts under CC0.

The `bungkus` lexical reference uses [English Wiktionary contributors, revision 93474215](https://en.wiktionary.org/w/index.php?title=bungkus&oldid=93474215), under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The gloss is paraphrased and the examples are original. Retain attribution, source and license links and indicate modifications. Adaptations of licensed material must be distributed under the same or a compatible license, with no additional restrictions. Downstream compatibility and attribution handling require review before inclusion. The source does not establish that “Bungkus, ya.” is a natural takeaway order.

The [DES-02 fixture](../DES-02/README.md) retains its PRPM source with unknown reuse permission and unverified pragmatic claims. This graph uses a separate lexical reference and does not clear that earlier material. No PRPM text or dictionary examples are copied. All examples, contexts, register and regional suitability remain unreviewed or unspecified. Lexical evidence cannot establish naturalness or learner comprehension.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-06/build.mjs
python3 artifacts/CNT-06/verify-sources.py
node artifacts/CNT-06/make-manifest.mjs
shasum -a 256 -c artifacts/CNT-06/SHA256SUMS
```

The source check requires network access and an explicit User-Agent. Set `CNT06_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded verification report. The builder validates individual v1.2.0 records and reference closure. Full-pack validation and release evaluation require later assembly.

The author is `/root/eng04_finish` in the content-author role. The runtime did not expose a model run ID. A different agent must review the exact candidate using the five required lenses. Candidate inclusion remains blocked pending independent review, rights and license reconciliation, and complete-pack evaluation. Qualified Malay-editor approval and real learner validation remain separate gates. No learner projection or public release is authorized here.
