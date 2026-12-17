# CONTENT-02A author handoff

Issue [#249](https://github.com/benyue1978/fun-withus-bm-boleh/issues/249) covers L08–L14. The draft contains seven original Sparks, 56 proposed targets and 112 transfer prompts. The [scope ledger](blueprint-scope.json) records the proposed mapping to the blueprint and missing senses. The independent reviewer must decide whether the substitutions meet the curriculum. The author revised L12–L14 after the independent S2 findings. The ledger identifies remaining contextual inferences.

## Evidence and limits

TALPCo Malay text provides lexical component evidence under CC BY 4.0. English alignments can be noisy. Audio and third-party assets are excluded. Nomoto p. 45 describes voice prefixes and optional nominal reduplication. The L12 active and negative forms and L13 repeated nouns are original teaching analyses requiring contextual review. Neither source establishes the naturalness of the original dialogues, specific constructions, register or regional preference. Additional CC BY 4.0 articles are recorded in additional-sources.json and bound into the pack with attribution and rights records. Their locators support lexical components only. The source catalog records attribution and scope. No source prose or examples are copied into the stories or models.

The two draft descriptors bind L12 and L13 to the exact pack. Their dedicated comparisons cover two steps in each lesson. Other steps are lexical practice. The production registry remains unchanged. All answer decisions and feedback are provisional. The learner projection excludes author and review metadata.

## Reproduction

From the repository root:

```sh
pnpm install --frozen-lockfile
node scripts/build-content-02a.mjs
node scripts/check-content-02a.mjs
node --test tests/content-02a.test.mjs
pnpm exec eslint scripts/*content-02a*.mjs tests/content-02a.test.mjs
node scripts/verify-content-02a-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The corpus files are [Malay](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and [English](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt). The verifier checks pinned corpus bytes, component occurrence and aligned sentence availability. For external articles it checks source bindings only. Article occurrences and license statements were inspected manually. It cannot establish semantic fit. Source evidence and rights require independent assessment.

The [author handoff](author-handoff.json) records the output hashes and dependency revisions. A distinct content-review agent must inspect all five lenses, record findings and recheck fixes against the exact pack hash. The author has not performed that review. Qualified Malay-editor approval, independent rights clearance and real learner validation remain separate public gates. No learner release is authorized.
