# CONTENT-02C author handoff

Issue [#251](https://github.com/benyue1978/fun-withus-bm-boleh/issues/251) covers L22–L28. The bounded draft contains seven original Sparks, 56 targets and 112 transfer prompts. All remain provisional.

## Scope and evidence

The lesson rows follow the home, relationships, respectful description, ownership, routines, ordering and habit comparisons in the [curriculum](../../docs/curriculum/blueprint.md). The informal *punya* example is register-sensitive. Component evidence for composed phrases and *miliknya* is an inference. The *terus membaca* example uses an original continuation sense that needs review.

The Malay TALPCo text is lexical evidence only. English alignments can be noisy. Four CC BY 4.0 articles are listed with pinned PDF hashes in the source registry. Article occurrences establish candidate forms only. They do not certify the meaning or naturalness of the original examples. No article passages or corpus examples are reused as authored dialogue or stories. The grammar comparison cites Nomoto for the general prefix account and Mat Hussin et al. for *mula-mula*. Other steps within the two word-form lessons remain contextual lexical practice.

## Reproduction

```sh
pnpm install --frozen-lockfile
node scripts/build-content-02c.mjs
node scripts/check-content-02c.mjs
node --test tests/content-02c.test.mjs
pnpm exec eslint scripts/*content-02c*.mjs tests/content-02c.test.mjs
node scripts/verify-content-02c-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The pinned [Malay](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and [English](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt) corpus files are not vendored. The verifier checks corpus hashes, component occurrences and external source bindings. Article pages and license statements were inspected separately. Structural checks cannot certify language quality or rights.

A distinct content-review agent must review the exact pack and record all five lenses, findings and rechecks. The author has not performed that independent review. Qualified Malay review, rights clearance and real learner validation remain public gates. No learner release is authorized.

## Author response to C01–C04

C01 binds *datuk* to Wikidata lexeme L475584, revision 2483287993,
sense S1 (grandfather), under CC0. The retrieved JSON hash is recorded in
the source registry. C02 binds temporal *tidak pernah* to Aziz and Makhsin,
p. 79, CC BY 4.0. C03 replaces *terus membaca* with *terus belajar* and binds
the continuation construction to Mat Hussin et al., p. 523, CC BY 4.0.
C04 adds explicit related-form comparisons and meaningful alternatives
for selected steps in L26 and L27. Other steps remain contextual practice.

The previous review applies to its original revision. These fixes await
independent recheck of the new pack and handoff hashes.
