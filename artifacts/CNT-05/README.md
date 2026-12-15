# CNT-05 · Puzzles, transfers and Sparks for editions 04–07

[Issue #139](https://github.com/benyue1978/fun-withus-bm-boleh/issues/139) uses the independently reviewed [CNT-04 graph](../../content/drafts/cnt-04-target-graph.json) merged at `b2247033673a8022a6c985692e1c34f0f82736b3`. The [author manifest](author-manifest.json) pins the graph, allocation, source evidence, skills, schemas and evaluator to exact revisions and hashes. Author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID.

## Deliverables

[Draft content](../../content/drafts/cnt-05-puzzles-sparks.json) contains four five-step puzzles using situation choice, word meaning, sentence ordering and context matching. Each step has two typed routes, two ordered hints and feedback. Each of the 20 targets has a separate new-context transfer prompt and provisional answer model. Four original Sparks contain 206, 202, 205 and 214 Unicode word tokens. The 20 highlights use NFC scalar offsets and UTF-8 body checksums.

[Provenance overlay](provenance-overlay.json) links each step, transfer and highlighted Spark form to the accepted CNT-04 lexical source and sense revision. Matching steps also cite their contrast form. The [CNT-04 source pins](../CNT-04/source-pins.json) and [verification](../CNT-04/source-verification.json) cover the structured Wikidata Lexeme facts under CC0. Those facts do not establish contextual naturalness, register or region. No source sentences were copied. [Authorship](authorship.json) records provisional original items with pending rights and unreviewed editorial status. The lexical rights records remain in CNT-04.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-05/build.mjs
node artifacts/CNT-05/verify.mjs
node artifacts/CNT-05/verify-render.mjs
shasum -a 256 -c artifacts/CNT-05/SHA256SUMS
```

The [verification](verification.json) records schema and graph checks, word counts, scalar spans, checksum checks and 40 evaluations using the real typed evaluator with a synthetic complete fixture. [Render verification](render-verification.json) checks the 20 actual component question and scene language tags. To repeat source-byte verification with network access, run `python3 artifacts/CNT-04/verify-sources.py`. To refresh the recorded reports deliberately, use `--write` on the verification scripts, regenerate the author manifest and update checksums.

## Limits and review

The draft remains blocked for candidate inclusion pending independent five-lens content review, rights reconciliation and complete-pack validation. Context, register and Malay suitability remain unverified. The historical CNT-01 PRPM rights remain unknown. Agent review cannot establish qualified Malay approval, legal clearance or learner validation. No public release or learner projection is produced here. The independent reviewer must bind findings and rechecks to the exact draft hash.

## Review finding

CNT05-R1 (S2) from the independent review of `239bb85ad5e990dd21e2844c7ed8c2a41082c5a1` identified repeated transfer propositions in edition 06. The address, ticket and landmark prompts and their models have been revised. The focused regression checks their target forms and models; independent recheck of the new draft remains pending. Spark 05 now uses the second sheet before storing it.
