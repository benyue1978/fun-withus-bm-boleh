# CNT-17 · Capstone Sparks, editions 29–30

[Issue #152](https://github.com/benyue1978/fun-withus-bm-boleh/issues/152) follows the accepted CNT-16 capstones at main `ba2e4a622c82c051ea251531cb20a377c36bf2cd`. The [manifest](author-manifest.json) pins the relevant graphs, source records, skills, schema and tools.

## Output

The [draft](../../content/drafts/cnt-17-sparks.json) contains two original provisional Sparks, one per synthesis edition. The stories follow a family trip to a hotel and a visit to a clinic followed by a clothing pickup. Each links five existing target IDs from the corresponding capstone. No targets or first-transfer prompts are added.

[Copy](copy.json) supplies the narrative bodies. [Source references](source-references.json) preserve the earlier graph, Lexeme revision, source and rights IDs. The lexical evidence covers structured CC0 facts only. It does not establish contextual naturalness, register or regional suitability. [Authorship](authorship.json) records pending original rights and unreviewed editorial decisions. [Graph report](graph-report.json) records word counts and body checksums.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-17/build.mjs
python3 artifacts/CNT-17/verify-sources.py
node --experimental-strip-types artifacts/CNT-17/verify.mjs --write
node artifacts/CNT-17/make-manifest.mjs
node artifacts/CNT-17/make-manifest.mjs --check
node artifacts/CNT-17/verify-review-record.mjs
shasum -a 256 -c artifacts/CNT-17/SHA256SUMS
```

Source verification requires network access. The manifest can regenerate from existing pins in a source archive. Git history is needed to verify historical revisions. The typed evaluator runs the accepted capstone puzzles in a synthetic surrounding pack. The fragment verification checks actual Spark spans and links; full-pack eligibility remains separate.

The author is `/root/design_merge` in the content-author role. The runtime did not expose a model run ID. The [independent five-lens review](review.json) by `/root/eng04_finish` passed the scoped candidate at `7195f805780a0e38ce84cd5f96f30eb33cf26fbb`. CNT17-R1 is a deferred S3 clothing-fit phrasing and register check for a qualified editor. The unchanged review is verified for schema, identity and hash binding. Qualified Malay review, rights reconciliation and real learner validation remain separate gates. No learner projection or public release is authorized by this packet.
