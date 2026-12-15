# CNT-15 · Arc 4 Sparks, editions 25–28

[Issue #150](https://github.com/benyue1978/fun-withus-bm-boleh/issues/150) uses the accepted [CNT-14 graph](../../content/drafts/cnt-14-arc4.json) at main `fee62bc3d6fafb971ca368a9abd2338bd452d79b`. The [author manifest](author-manifest.json) pins the graph, allocation, review, schema, skills and validation tools at exact revisions and hashes.

## Deliverables

The [draft](../../content/drafts/cnt-15-sparks.json) contains four original provisional Sparks and 20 target highlights. [Copy](copy.json) supplies the narrative bodies. Each highlight uses Unicode scalar offsets and the UTF-8 body SHA-256. The [graph report](graph-report.json) records word counts and body checksums. The [provenance overlay](provenance-overlay.json) links each Spark to its lexical sources. [Source pins](source-pins.json) retain accepted Lexeme revisions and the CC0 basis. The [authorship record](authorship.json) keeps original narrative rights pending and editorial decisions unreviewed.

The stories cover buying class supplies, packing clothes, accompanying a friend to a health centre and a scheduled examination. Sources support individual lexical senses. They do not establish narrative accuracy, register, naturalness or learner comprehension. No source example sentences are copied.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-15/build.mjs
python3 artifacts/CNT-15/verify-sources.py
node --experimental-strip-types artifacts/CNT-15/verify.mjs --write
node artifacts/CNT-15/make-manifest.mjs
node artifacts/CNT-15/make-manifest.mjs --check
node artifacts/CNT-15/verify-review-record.mjs
shasum -a 256 -c artifacts/CNT-15/SHA256SUMS
```

The source check uses the accepted CNT-14 verifier and requires network access. Set `CNT15_WRITE_SOURCE_REPORT=1` to refresh the recorded source report. The verification script checks all scalar spans and source links, then inserts the actual CNT-14 graph and CNT-15 Sparks into an otherwise synthetic complete-pack harness. It exercises the real typed evaluator and structural pack audit. Candidate eligibility remains blocked.

The author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID. The [independent five-lens review](review.json) by `/root/eng04_finish` passed the scoped candidate at `1a8295fc4a0ca5d04734d5aee467f45ef416b966`. CNT15-R1 is a deferred S3 contextual phrasing and register check for a qualified editor. The review record is included unchanged, and its verifier checks identity, schema, findings, content and dependency hashes. Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates. No learner projection or public release is authorized here.
