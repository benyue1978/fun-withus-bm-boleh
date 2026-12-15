# CNT-03 — Puzzle and transfer draft

[Issue #130](https://github.com/benyue1978/fun-withus-bm-boleh/issues/130) covers the first three editions and the 15 targets allocated by [CNT-01](../CNT-01/README.md). The accepted intake revision is `b8ed880ae24581c0324f94ffbbf796337896f6e7`. The author is `/root/design_merge`, role `content-author`. The runtime did not expose a model run ID.

## Deliverables

- [Puzzle and transfer records](../../content/drafts/cnt-03-puzzles-transfer.json) contain three five-step puzzles, 15 transfer prompts, 30 typed answer variants, ordered hints and feedback, and unreviewed editorial records.
- [Provenance overlay](provenance-overlay.json) records 15 target, 15 step and 15 transfer references to 14 pinned Wikidata senses and one aligned TALPCo sentence. [Source pins](source-pins.json) and [verification](source-verification.json) record exact public source bytes and bounded checks.
- [Author manifest](author-manifest.json) pins dependencies and output hashes. [Checksums](SHA256SUMS) cover the portable handoff files.

Edition 01 selects an utterance for an explicitly described purpose. Edition 02 matches a form to its meaning in context. Edition 03 orders segments into the requested direction or location. Each rejected route is specific to its prompt. The transfer prompts change the setting or task and provide a provisional answer model. No route claims that other Malay expressions are universally wrong.

## Sources and limits

Wikidata Lexeme structured data is CC0 under [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing). Each reference is limited to its named sense and revision. The [TALPCo Malay file](https://github.com/matbahasa/TALPCo/blob/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and [English file](https://github.com/matbahasa/TALPCo/blob/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt) at the same commit support spatial `di depan` in aligned sentence 1249. Attribution is Nomoto, Okano, Moeljadi and Sawada (2018), TUFS Asian Language Parallel Corpus, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The tasks use original contexts and do not reproduce the corpus sentences.

The sources do not establish naturalness, register, regional suitability, or learner comprehension. The historical CNT-01 PRPM records retain unknown reuse rights. The separate overlay supplies alternative lexical evidence for future assembly; it does not alter those records or clear the original examples. Assembly must preserve the historical evidence, deliberately link the replacement evidence and resolve rights for every included asset. No complete pack or learner projection is produced here.

All editorial decisions remain `not-reviewed`. Candidate inclusion remains blocked pending independent review, source/rights reconciliation, complete pack audit and the separate qualified Malay-editor and learner-validation gates. A merge would not authorize public release.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-03/build.mjs
python3 artifacts/CNT-03/verify-sources.py
node artifacts/CNT-03/verify-render.mjs
shasum -a 256 -c artifacts/CNT-03/SHA256SUMS
```

The source check requires network access and sends an explicit User-Agent. Its byte and sense checks do not establish contextual accuracy. Set `CNT03_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded source report. The builder validates individual v1.2.0 records, target allocation, typed response identities and membership, feedback links and hint levels. Full-pack validation and word counts await the complete pack and Spark assembly.

The standard repository checks and their results are recorded in the PR. Independent five-lens language/game review of the exact candidate remains pending. The author cannot close review findings.

## Review findings

The independent review of `ee039df77c0712366ae5eaec99d133e9b91813bd` identified two S2 findings. Both fixes await an independent recheck.

- CNT03-R1: Set the authored puzzle locale to `ms-MY`. The [render verification](render-verification.json) checks the real components' scene and question language tags for all 15 steps using a synthetic binding. It does not test a screen reader.
- CNT03-R2: Replace the ambiguous taking-food/drink meanings and models with consumption wording. The hints and feedback now distinguish preparing food or drink from consuming it. The typed routes and the two accepted meanings are checked again. Qualified Malay assessment remains open.
