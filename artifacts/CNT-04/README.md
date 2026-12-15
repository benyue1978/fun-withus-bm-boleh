# CNT-04 · Arc 1 target graph for editions 04–07

[Issue #135](https://github.com/benyue1978/fun-withus-bm-boleh/issues/135) requests 20 new targets, five per edition, with linguistic records, typed evidence, rights status and cumulative allocation. The accepted intake is main `d34b49f602178400be08dfca00a0fd5bb335fcc9`, containing CNT-01 `b8ed880`, CNT-02 `3f2d201` and CNT-03 `d34b49f`. Exact file revisions and hashes are in the [author manifest](author-manifest.json).

## Deliverables

The [target graph](../../content/drafts/cnt-04-target-graph.json) contains 20 targets, 40 original provisional examples, 60 evidence links, 20 source records and 20 rights records. [Allocation](allocation.json) links each target to its edition and first-step ID, and reconciles the prior 15 targets with the new 20. Each of seven editions has five targets. [Copy](copy.json) is the author input. CNT-05 owns the puzzle, transfer and Spark records.

## Source and language limits

The [pinned Wikidata Lexeme data](source-pins.json) identifies each Malay-language lexeme, sense, revision, byte hash and source gloss. [Verification](source-verification.json) checks those bytes, language, lemma and sense. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) places structured Lexeme data under CC0. The eligible rights records cover these structured lexical facts only. No wiki page prose or dictionary examples are reproduced. Attribution is retained for traceability.

The examples are original agent-authored drafts. The lexical senses do not establish contextual naturalness, register, regional suitability, frequency or learner comprehension. Those fields remain unreviewed or unspecified. Historical CNT-01 PRPM reuse remains unknown and is not cleared by this batch. The author is `/root/eng04_finish` in the content-author role. A model run ID was not exposed by the runtime.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-04/build.mjs
python3 artifacts/CNT-04/verify-sources.py
node artifacts/CNT-04/make-manifest.mjs
shasum -a 256 -c artifacts/CNT-04/SHA256SUMS
```

The source check requires network access and an explicit User-Agent. Set `CNT04_WRITE_SOURCE_REPORT=1` to deliberately refresh the recorded verification report. The builder checks individual v1.2.0 schema records, unique IDs and normalized forms, evidence and rights links, two to three examples per target, and cumulative allocation. Full-pack validation and release gating require later assembly.

Independent content graph review must inspect the exact output hash using static, temporal, journey, process/handoff and language/source lenses. Candidate inclusion remains blocked pending that review, source/rights reconciliation and complete-pack evaluation. Qualified Malay-editor approval and real learner validation remain separate gates. No learner projection or public release is authorized here.
