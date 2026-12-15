# CNT-07 · Arc 2 puzzles, transfers and Sparks

[Issue #142](https://github.com/benyue1978/fun-withus-bm-boleh/issues/142) builds on the accepted [CNT-06 graph](../../content/drafts/cnt-06-target-graph.json) at `255ff86bff1a39e97e975d7de44505ee0c84c01c`. The [author manifest](author-manifest.json) pins schema, skills, evaluator, design fixture, graph and review revisions. The author is `/root/content_ops02` in the content-author role. The runtime did not expose a model run ID.

## Draft scope

The [draft](../../content/drafts/cnt-07-puzzles-sparks.json) contains seven five-step puzzles, 35 new-context transfer prompts and seven original Sparks. The four interaction families include typed answer variants, ordered hints, routed feedback and provisional rationale. The Day 08 identities match the design fixture, including the first target, step, Spark highlight and review prompt. The provisional “Bungkus, ya.” response retains the fixture's intended identity and wording. Its modern conversational naturalness remains unverified.

The [copy input](copy.json), [transfer rationales](transfer-rationales.json), [rationale sidecar](rationales.json), [authorship record](authorship.json) and [provenance overlay](provenance-overlay.json) retain item-level evidence and pending editorial and rights states. Lexical sources and their permitted-use records remain in CNT-06. The historical Crawfurd source supports the bounded lexical sense. The DES-02 PRPM source remains unknown for reuse. Original copy is provisional and no dictionary examples are reproduced.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-07/build.mjs
node artifacts/CNT-07/verify.mjs
node artifacts/CNT-07/verify-render.mjs
node artifacts/CNT-07/make-manifest.mjs --check
node artifacts/CNT-07/verify-review-record.mjs
shasum -a 256 -c artifacts/CNT-07/SHA256SUMS
```

The [verification](verification.json) checks fragment schemas, graph references, typed evaluation using a synthetic fixture, word counts and NFC scalar highlight spans and checksums. The [render verification](render-verification.json) checks the real components' Malay language tags in server rendering. The surrounding synthetic fixture does not establish a complete releasable pack. To deliberately refresh the recorded evidence after a change, run the verification scripts with `--write`, regenerate the manifest and update the checksum file.

## Review and limits

The [independent review](review.json) by `/root/eng04_finish` covers the exact corrected draft hash across all five lenses. CNT07-R1 was fixed and independently verified. CNT07-R2 remains deferred for qualified language review. The earlier design review is recorded on the linked PR. Original text rights remain pending and editorial decisions remain not reviewed. The source evidence does not establish conversational naturalness, register, regional use or learner comprehension. Candidate inclusion is blocked pending independent review, rights reconciliation and complete-pack evaluation. Qualified Malay-editor review and real learner validation remain separate public-beta gates. No learner projection or release is authorized here.
