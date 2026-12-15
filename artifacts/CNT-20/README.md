# CNT-20 · Days 01–07 internal candidate evidence

[Issue #179](https://github.com/benyue1978/fun-withus-bm-boleh/issues/179) records independent agent review of the accepted CNT-01–05 drafts. The [sidecar](sidecar.json) holds 287 subject records covering 35 targets, 70 linguistic examples, 35 steps, 70 answer variants, 35 transfers, 35 highlight spans and seven Sparks. Each record binds its original canonical object hash, file, author, reviewer, specific observation and assessment, source scope and historical references. The [schema](sidecar.schema.json) is reusable for subsequent batches. The [notes](notes.txt) contain the reviewer’s target-specific assessments.

## Source and finding disposition

- The 15 historical PRPM records retain unknown reuse permission. Their text and records remain in the pinned drafts. The sidecar binds independently pinned alternatives for the lexical facts. Wikidata structured Lexeme data is covered by [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing). This use excludes third-party prose and unreviewed contextual claims.
- The spatial *di depan* reference uses [TALPCo](https://github.com/matbahasa/TALPCo/tree/eb4746249830e2c0a8b192a464a74616da3e0453) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribution and the description of changes are recorded with the pinned aligned files. Original project contexts are used. The historical scene-source claims remain in history and are not used as permission for the narratives.
- CNT20-R2–R4 preserve three blocked Day 02 models. The accepted [CNT-27 override](../../content/overrides/cnt-27-transfer-models.json) supplies the corrected action and shop-visit models. Their independent recheck is tied to main `12bc37bf68bfb57fa8c5fb0179c54d785f976242`.
- CNT20-R1 records the original Day 06 transfer mismatch. The accepted [CNT-25 override](../../content/overrides/cnt-25-transport-transfer.json) supplies the effective model. The original remains blocked in history, with a separately hashed effective record and independent recheck tied to main `55146e3887d6c5346a8de6d34018babbf5c35e24`.

The reviewer is `/root/content_ops02`, in the content-review role. Runtime run IDs were unavailable and are recorded as such. All provisional decisions concern internal candidate assembly only. Qualified Malay review, public rights clearance and real learner validation remain pending. This sidecar is internal evidence and is never part of the learner projection. The review of this evidence itself is recorded on the PR.

## Reproduce

From the repository root, using the pinned Node and pnpm versions:

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-20/build.mjs --check
node artifacts/CNT-20/validate.mjs --self-test
pnpm exec eslint artifacts/CNT-20/build.mjs artifacts/CNT-20/validate.mjs
shasum -a 256 -c artifacts/CNT-20/SHA256SUMS
```

The builder checks the byte hashes in [inputs.json](inputs.json), derives exact subject hashes, binds the accepted override and compares the resulting sidecar byte for byte. To regenerate after a reviewed change, use `node artifacts/CNT-20/build.mjs > artifacts/CNT-20/sidecar.json` and refresh the checksums. The validator also tests rejection of self-review, missing sources, unknown rights, missing subjects, changed historical rights, missing findings, stale models, author-owned rechecks and changed correction hashes.

The [verification record](verification.json) lists the local checks and limitations. The [source verification](source-verification.json) records successful public byte, lemma and sense checks. To repeat the network checks, run `python3 artifacts/CNT-20/verify-sources.py`. Set `CNT20_WRITE_SOURCE_REPORT=1` to rewrite the deterministic report. Network verification is optional for offline replay and does not establish legal clearance or contextual fluency.

After staging the intended changes, run `sh artifacts/CNT-20/verify-archive.sh` to replay from a temporary Git archive with Git environment variables removed. The script installs from the local pnpm store in offline mode, checks the sidecar and accepted correction, and verifies checksums. It requires the pinned dependencies to be present in that store.
