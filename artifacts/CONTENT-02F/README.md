# CONTENT-02F author handoff

Issue [#254](https://github.com/benyue1978/fun-withus-bm-boleh/issues/254) covers L43–L49. The draft contains 56 targets, 112 transfer prompts and seven original Sparks. The [handoff](author-handoff.json) pins the outputs and accepted dependencies.

Run from the repository root

```sh
pnpm install --frozen-lockfile
node scripts/build-content-02f.mjs
node scripts/check-content-02f.mjs
node --test tests/content-02f.test.mjs
pnpm exec eslint scripts/build-content-02f.mjs scripts/check-content-02f.mjs scripts/verify-content-02f-source.mjs tests/content-02f.test.mjs
node scripts/verify-content-02f-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The corpus is pinned at [TALPCo](https://github.com/matbahasa/TALPCo/tree/eb4746249830e2c0a8b192a464a74616da3e0453). Source records include pinned Wikidata Malay lexeme senses or concept labels under CC0, CC BY article locators and corpus occurrences. Their exact revisions or document hashes are recorded in [sources](../../content/public-drafts/content-02f/sources.json). Lexeme senses support the base word only. The Aye source describes Singapore Bazaar Malay and is limited to cross-variety evidence for repetition.

L47 compares rehat/berehat and perlu/memerlukan. L48 compares barang/barang-barang and banyak/banyak-banyak. The remaining steps practise contextual vocabulary. The draft descriptors bind the exact pack and must be rebound against an assembled pack.

All dialogues, contexts, stories and feedback are original proposals. The source links do not establish the naturalness of each phrase, register, or model. The wellbeing lesson requests everyday assistance and appointments without giving medical advice. The structural checks do not establish language quality, rights clearance or learner validation. Independent review of all five lenses and any fixes remains pending. Qualified Malay review, public rights clearance and learner validation remain separate gates. No public release is authorized.
