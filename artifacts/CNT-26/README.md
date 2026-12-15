# CNT-26 · Answer integrity for Days 11–15

[Issue #188](https://github.com/benyue1978/fun-withus-bm-boleh/issues/188) records two transfer-model mismatches and a rejected natural ordering found during CNT-21 review.

## Effective changes

The [override](../../content/overrides/cnt-26-answer-integrity.json) changes the Day 11 fruit-price model to ask about all displayed fruit. The Day 15 model greets the taxi driver and asks about the role. The Day 14 ordering step accepts subject–action–time, subject–time–action and time–subject–action. It retains a clearly invalid ordering with specific feedback.

[apply.mjs](apply.mjs) checks the original objects, source evidence and editorial records before replacing them. It preserves stable target, step, edition and transfer IDs. The original draft and review history remain unchanged. Apply the override to the assembled original graph once. The new editorial records remain provisional.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-26/build.mjs
node --experimental-strip-types artifacts/CNT-26/verify.mjs --write
shasum -a 256 -c artifacts/CNT-26/SHA256SUMS
```

[Input revisions](input-revisions.json) pin original files. The verification exercises four typed routes with the actual evaluator in a synthetic surrounding pack, checks schema and rejects stale inputs. It does not establish qualified Malay approval or public rights clearance.
