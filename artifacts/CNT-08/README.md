# CNT-08 · Arc 3 targets and puzzles for editions 15–17

[Issue #143](https://github.com/benyue1978/fun-withus-bm-boleh/issues/143) uses the accepted CNT-06 merge `255ff86bff1a39e97e975d7de44505ee0c84c01c`. The [author manifest](author-manifest.json) pins the schema, skills, evaluator, audit tooling and prior graphs to exact revisions and hashes. The author is `/root/eng04_finish` in the content-author role. The runtime did not expose a model run ID.

## Deliverables

The [draft](../../content/drafts/cnt-08-arc3.json) contains 15 new targets, 30 original provisional examples, 15 steps in three five-step puzzles and 15 first-transfer prompts. The puzzles use situation choice, word meaning and sentence ordering. Each step has two ordered hints and typed accept/reject routes with feedback. [Allocation](allocation.json) binds each target to its edition, first step, examples, evidence and transfer. [Graph report](graph-report.json) records schema and relationship checks and comparison against the 70 prior targets.

[Source pins](source-pins.json) identify 15 Malay Wikidata Lexeme senses, fixed revisions and entity JSON hashes. [Source verification](source-verification.json) checks those bytes, language, lemma and sense. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme data under CC0. The references support lexical senses only. Examples, prompts, choices, hints, feedback and transfers are original provisional text. [Authorship](authorship.json) records pending rights and unreviewed editorial decisions for the original items.

## Reproduce

```sh
pnpm install --frozen-lockfile
node --experimental-strip-types artifacts/CNT-08/build.mjs
python3 artifacts/CNT-08/verify-sources.py
node --experimental-strip-types artifacts/CNT-08/verify.mjs --write
node --experimental-strip-types artifacts/CNT-08/verify-render.mjs --write
node artifacts/CNT-08/make-manifest.mjs
node artifacts/CNT-08/make-manifest.mjs --check
node artifacts/CNT-08/verify-review-record.mjs
shasum -a 256 -c artifacts/CNT-08/SHA256SUMS
```

Source verification requires network access and an explicit User-Agent. Set `CNT08_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the source report. Refresh the manifest and checksums after any change. The [verification report](verification.json) exercises 30 typed routes against the real evaluator and the pack auditor in a synthetic complete-pack harness with the actual authored graph, puzzles and transfers. Surrounding content and Sparks are synthetic. Its expected rights, editorial and synthetic Spark word-count blockers do not authorize release. [Render verification](render-verification.json) checks the language tags on all 15 actual step components using synthetic bindings. Prompt word counts are informational. Spark word bounds apply to the separate CNT-09 task.

## Limits and review

Candidate inclusion remains blocked. The [independent five-lens report](review.json) by `/root/design_merge` passes the scoped draft at `f49f7e440d151e5ac28a5378dd6f1f9bf90f4ed0`. CNT08-R1 is verified fixed. CNT08-R3 remains deferred for qualified review of contextual phrasing and register. Agent review cannot establish qualified Malay approval, legal clearance or learner validation. No learner projection or public release is produced here. CNT-09 owns Sparks and their highlight spans.

## Review finding

CNT08-R1 (S2) identified edition 17 steps 01–03 using the transfer prompts as second-level hints at `dae906ceab323eea010a5bdcba8ad31fd852e7a7`. The hints now address the current sentence order. The verification checks all hints against the transfer text and the three corrected hints against their expected wording. The independent report verifies the corrected hints at f49f7e4.
