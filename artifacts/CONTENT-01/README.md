# CONTENT-01 author handoff

Issue [#226](https://github.com/benyue1978/fun-withus-bm-boleh/issues/226) covers L01–L07. This internal draft contains seven original Malay stories, 56 proposed targets and 112 transfer prompts. The [handoff](author-handoff.json) pins the output and dependency bytes. The [independent review](review.md) and [bounded receipt](review-receipt.json) apply to the internal draft only.

## Reproduce

From the repository root, using the pinned toolchain, run

```sh
pnpm install --frozen-lockfile
node scripts/build-content-01.mjs
node scripts/check-content-01.mjs
node --test tests/content-01.test.mjs
pnpm exec eslint scripts/*content-01*.mjs tests/content-01.test.mjs
```

The builder consumes the lesson, story, transfer-model and locator files. It writes the pack and two explicitly authored, draft-only word-challenge descriptors. The descriptors bind to this pack's checksum and ordered step/target IDs. Rebind and validate them against the assembled pack before any integration. Do not copy them into the production registry as an approval step.

For the pinned corpus checks, download [Malay](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and [English](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt), then run

```sh
node scripts/verify-content-01-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The check verifies the pinned files, lexical occurrences and selected English keywords. It cannot establish semantic fit or naturalness. Constructed repeated nouns use corpus evidence for the base and the separate grammar source for the productive pattern. Five entries use external article locators, which require manual review. The [historical DBP lookup](../../content/public-drafts/content-01/dbp-lookup.json) has unknown reuse rights and is excluded from the pack.

## Source scope

- TALPCo is CC BY 4.0 for Malay text. Audio and external assets are excluded.
- Abdullah, Ahmad and Abdullah (2025), [JISED](https://doi.org/10.55573/JISED.107109), pp. 100–104, is CC BY 4.0. It attests *memahami* and *mengulang* in educational contexts. The negative phrase and conversational examples are original compositions.
- Abu Hasan et al. (2022), [Al-i’lam](https://doi.org/10.33102/jcicom.vol2no1.45), is CC BY 4.0. The title attests the welcome greeting. It does not establish all club contexts.
- Ab Rahman (2018 online), [Journal of Fatwa Management and Research](https://doi.org/10.33102/jfatwa.vol2no1.115), is CC BY 4.0. Its Malay abstract uses *sudah tentu* for certainty. The standalone affirmative response is an original contextual inference.
- Nomoto (2022), [p. 45](https://doi.org/10.15026/117156), is CC BY 4.0. It describes Malay voice prefixes. The precise derivation and contextual contrasts require review.
- Franco and Lorusso (2026), [§4.1](https://doi.org/10.3390/languages11030038), is CC BY 4.0. Count-noun reduplication can mark plurality and is optional. The authored examples are not copied from the article.

## Review and limits

The independent [sense assessment](sense-review-cae0aa3.json) covers all 56 targets. The [coordinator disposition](coordinator-sense-disposition.json) binds the reviewer’s bounded findings to the exact pack and review. Run

```sh
node scripts/check-content-01-senses.mjs
node tools/content-operations/validate-bounded-batch.mjs artifacts/CONTENT-01/batch.v1.1.json
node --test tests/content-01.test.mjs
```

The [observed batch](batch.v1.1.json) records distinct actor identities and unavailable run IDs. Its [receipt](review-receipt.json) permits internal handoff only. Original dialogue and constructed forms retain contextual uncertainty. L05 and L06 combine supported form contrasts with lexical practice. The production registry remains unchanged.

Structural checks do not prove language quality or legal clearance. This draft cannot pass the full 60-lesson release gate. Qualified Malay-editor review, independent rights clearance and real learner validation remain separate public-beta gates. No public release is authorized.
