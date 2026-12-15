# CNT-13 · Arc 4 Sparks, editions 22–24

[Issue #148](https://github.com/benyue1978/fun-withus-bm-boleh/issues/148) uses the accepted [CNT-12 graph](../../content/drafts/cnt-12-arc4.json) at main `611742b86159142ecccec85dc938a315a747b1fa`. The [author manifest](author-manifest.json) pins the graph, allocation, review, schema, skills and validation tools at exact revisions and hashes.

## Deliverables

The [draft](../../content/drafts/cnt-13-sparks.json) contains three original provisional Sparks and 15 target highlights. [Copy](copy.json) supplies the narrative bodies. Each highlight uses Unicode scalar offsets and the UTF-8 body SHA-256. The [graph report](graph-report.json) records word counts and body checksums. The [provenance overlay](provenance-overlay.json) links each Spark to its lexical sources. [Source pins](source-pins.json) retain accepted Lexeme revisions and the CC0 basis. The [authorship record](authorship.json) keeps original narrative rights pending and editorial decisions unreviewed.

The stories cover buying shoes at a market, preparing a clothing stall and accompanying a family member to a clinic. Sources support individual lexical senses. They do not establish narrative accuracy, register, naturalness or learner comprehension. No source example sentences are copied.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-13/build.mjs
python3 artifacts/CNT-13/verify-sources.py
node --experimental-strip-types artifacts/CNT-13/verify.mjs --write
node artifacts/CNT-13/make-manifest.mjs
node artifacts/CNT-13/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-13/SHA256SUMS
```

The source check uses the accepted CNT-12 verifier and requires network access. Set `CNT13_WRITE_SOURCE_REPORT=1` to refresh the recorded source report. The verification script checks all scalar spans and source links, then inserts the actual CNT-12 graph and CNT-13 Sparks into an otherwise synthetic complete-pack harness. It exercises the real typed evaluator and structural pack audit. Candidate eligibility remains blocked.

The author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID. The independent [five-lens review](review.json) passed the provisional draft. CNT13-R1 is fixed and verified, and CNT13-R2 is deferred for qualified contextual review. Run `node artifacts/CNT-13/verify-review-record.mjs` to verify the record. Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates. No learner projection or public release is authorized here.
