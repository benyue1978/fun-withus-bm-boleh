# CNT-09 · Arc 3 Sparks, editions 15–17

[Issue #144](https://github.com/benyue1978/fun-withus-bm-boleh/issues/144) uses the accepted [CNT-08 graph](../../content/drafts/cnt-08-arc3.json) at main `7d85009b3dc103c46e1d86c5f5644afdbb021576`. The [author manifest](author-manifest.json) pins the graph, allocation, review, schema, skills and validation tooling at exact revisions and hashes.

## Deliverables

The [draft](../../content/drafts/cnt-09-sparks.json) contains three original provisional Sparks and 15 target highlights. [Copy](copy.json) supplies NFC-normalized bodies through the builder. Each highlight uses Unicode scalar offsets and the UTF-8 body SHA-256. [Graph report](graph-report.json) records word counts and body checksums. The [provenance overlay](provenance-overlay.json) links each Spark to the corresponding lexical source; [source pins](source-pins.json) retain the accepted Lexeme revisions and CC0 basis. The [authorship record](authorship.json) keeps original narrative rights pending and editorial decisions unreviewed.

The first story follows a trip across the water, the second a map exhibition, and the third a library visit. The source references support individual lexical senses. They do not establish narrative accuracy, register, naturalness or learner comprehension. No source example sentences are copied.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-09/build.mjs
python3 artifacts/CNT-09/verify-sources.py
node --experimental-strip-types artifacts/CNT-09/verify.mjs --write
node artifacts/CNT-09/make-manifest.mjs
node artifacts/CNT-09/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-09/SHA256SUMS
```

The source check uses the accepted CNT-08 verifier and requires network access. Set `CNT09_WRITE_SOURCE_REPORT=1` to refresh the recorded source report. The verification script checks all 15 scalar spans and source links, then inserts the actual CNT-08 graph and CNT-09 Sparks into an otherwise synthetic complete-pack harness. It exercises the real typed evaluator and structural pack audit. Candidate eligibility remains blocked.

The author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID. The independent [five-lens review](review.json) passed the provisional draft with CNT09-R1 deferred for qualified contextual review. Run `node artifacts/CNT-09/verify-review-record.mjs` to verify the review record. Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates. No learner projection or public release is authorized here.
