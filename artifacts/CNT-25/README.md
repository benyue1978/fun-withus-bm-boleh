# CNT-25 · Day 06 transport transfer correction

[Issue #184](https://github.com/benyue1978/fun-withus-bm-boleh/issues/184) records the finding from CNT-20. The prompt asks for the transport type printed on a ticket. The original model only mentions having a bus ticket.

The [override](../../content/overrides/cnt-25-transport-transfer.json) changes the model to identify an express bus. [apply.mjs](apply.mjs) verifies the original prompt, editorial record and lexical evidence before applying the replacement. It preserves the target, prompt and edition IDs and keeps the original draft and review in history. The new editorial record remains provisional. The source supports the lexical sense of *bas* only.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-25/build.mjs
node artifacts/CNT-25/verify.mjs --write
shasum -a 256 -c artifacts/CNT-25/SHA256SUMS
```

The [input revisions](input-revisions.json) pin the historical inputs. The [verification](verification.json) checks schema, stable IDs, the intended model and stale-input rejection. The [independent review](review.json) verifies the corrected model. Run `node artifacts/CNT-25/verify-review-record.mjs` to check its recorded evidence. The correction does not establish qualified Malay approval, public rights clearance or learner validation.
