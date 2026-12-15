# CNT-27 · First-transfer model corrections

[Issue #190](https://github.com/benyue1978/fun-withus-bm-boleh/issues/190) records four model problems found during the internal candidate review.

The [override](../../content/overrides/cnt-27-transfer-models.json) supplies models using *makan*, *minum*, *kedai* and *jururawat*. The first three demonstrate the target in the requested context. The fourth requests help from a nurse. [apply.mjs](apply.mjs) checks the original prompt, target, source evidence, rights and editorial records before applying replacements. The original drafts remain unchanged and the replacement editorial records remain provisional.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-27/build.mjs
node artifacts/CNT-27/verify.mjs --write
shasum -a 256 -c artifacts/CNT-27/SHA256SUMS
```

[Input revisions](input-revisions.json) pin the source files. [Verification](verification.json) checks the four target relationships and stale-input rejection. The [independent review](review.json) records the corrected shop model. Run `node artifacts/CNT-27/verify-review-record.mjs` to check the review. No qualified Malay approval, public rights clearance or learner validation is implied.
