# CONTENT-02E author handoff

Issue [#253](https://github.com/benyue1978/fun-withus-bm-boleh/issues/253) covers L36–L42. This draft contains 56 proposed targets, 112 transfer prompts and seven original Sparks.

## Evidence and scope

The [curriculum](../../docs/curriculum/blueprint.md) supplies work, study, scheduling, future planning, reasoning, coordination and handover outcomes. Scheduling uses descriptive *waktu bertugas* phrases. The weekly example uses *sekali seminggu*. These narrower choices require review against the intended outcomes.

The [source registry](../../content/public-drafts/content-02e/source-registry.json) binds CC0 Wikidata revisions and CC BY 4.0 article hashes. Corpus evidence is pinned separately. Some expressions are original compositions or derived forms supported by their components only. Article occurrences and dictionary senses cannot establish the naturalness of original sentences. L40 compares adjective and nominal forms. L41 includes an individual-responsibility contrast. Other steps remain contextual lexical practice.

## Reproduction

```sh
pnpm install --frozen-lockfile
node scripts/build-content-02e.mjs
node scripts/check-content-02e.mjs
node --test tests/content-02e.test.mjs
pnpm exec eslint scripts/*content-02e*.mjs tests/content-02e.test.mjs
node scripts/verify-content-02e-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The pinned [Malay](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and [English](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt) corpus files are not vendored. The verifier checks corpus occurrences and external source bindings. External source bytes, licenses and semantic fit require independent review.

A distinct agent must review the exact pack across the five required lenses and record findings and rechecks. Qualified Malay review, rights clearance and real learner validation remain separate public gates. No public release is authorized.
