# CNT-11 · Arc 3 Sparks, editions 18–21

[Issue #146](https://github.com/benyue1978/fun-withus-bm-boleh/issues/146) uses the accepted [CNT-10 graph](../../content/drafts/cnt-10-arc3.json) at main `9906dde0e31459a348e27d3c1d7bd59a34a650d9`. The [author manifest](author-manifest.json) pins the graph, allocation, review, schema, skills and validation tools at exact revisions and hashes.

## Deliverables

The [draft](../../content/drafts/cnt-11-sparks.json) contains four original provisional Sparks and 20 target highlights. [Copy](copy.json) supplies the narrative bodies. Each highlight uses Unicode scalar offsets and the UTF-8 body SHA-256. The [graph report](graph-report.json) records word counts and body checksums. The [provenance overlay](provenance-overlay.json) links each Spark to its lexical sources. [Source pins](source-pins.json) retain accepted Lexeme revisions and the CC0 basis. The [authorship record](authorship.json) keeps original narrative rights pending and editorial decisions unreviewed.

The stories cover a hotel visit, finding a training room, waiting for a community service and contacting an office. Sources support individual lexical senses. They do not establish narrative accuracy, register, naturalness or learner comprehension. No source example sentences are copied.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-11/build.mjs
python3 artifacts/CNT-11/verify-sources.py
node --experimental-strip-types artifacts/CNT-11/verify.mjs --write
node artifacts/CNT-11/make-manifest.mjs
node artifacts/CNT-11/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-11/SHA256SUMS
```

The source check uses the accepted CNT-10 verifier and requires network access. Set `CNT11_WRITE_SOURCE_REPORT=1` to refresh the recorded source report. The verification script checks all scalar spans and source links, then inserts the actual CNT-10 graph and CNT-11 Sparks into an otherwise synthetic complete-pack harness. It exercises the real typed evaluator and structural pack audit. Candidate eligibility remains blocked.

The author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID. The independent [five-lens review](review.json) passed the provisional draft. CNT11-R1 is fixed and verified, and CNT11-R2 is deferred for qualified contextual review. Run `node artifacts/CNT-11/verify-review-record.mjs` to verify the record. Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates. No learner projection or public release is authorized here.
