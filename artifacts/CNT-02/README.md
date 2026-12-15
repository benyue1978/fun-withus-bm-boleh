# CNT-02 — Original Sparks for editions 01–03

Issue [#129](https://github.com/benyue1978/fun-withus-bm-boleh/issues/129) adds three original draft narratives, 15 target highlights, source evidence and per-Spark unreviewed editorial records. The [draft graph](../../content/drafts/cnt-02-sparks.json) references the accepted [CNT-01 allocation](../CNT-01/allocation.json). The [author manifest](author-manifest.json) records source pins, word counts, author identity and blockers.

## Evidence and limits

Wikidata Lexeme structured data supplies only the indicated lexical senses. Each source pins its entity revision and records [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data. The scene references use TUFS Asian Language Parallel Corpus, Nomoto, Okano, Moeljadi and Sawada (2018), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [pinned corpus license and citation](https://github.com/matbahasa/TALPCo/blob/eb4746249830e2c0a8b192a464a74616da3e0453/readme.md) accompany Malay and English sentence IDs 1720, 1818 and 1249. The three narratives are original, with no corpus sentences copied. Corpus reference and lexical evidence do not establish naturalness, regional suitability or qualified approval. Historical CNT-01 PRPM permissions remain unknown.

The builder validates individual schema definitions, word counts under unicode-word-token-v1, NFC scalar highlight offsets and body checksums generated from the text. Full-pack audit and eligibility evaluation require the subsequent puzzle and transfer content. Candidate use remains blocked and no learner projection is generated. Independent review and any fixes/rechecks must bind the exact output hash. Qualified Malay review, rights clearance and real learner validation remain separate public-beta gates.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-02/build.mjs
git diff --check
```

Author /root/eng04_finish. Model run ID was not exposed by the runtime.
