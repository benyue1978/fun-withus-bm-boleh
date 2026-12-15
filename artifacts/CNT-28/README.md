# CNT-28 · Answer routes for Days 14, 27 and 30

[Issue #193](https://github.com/benyue1978/fun-withus-bm-boleh/issues/193) records five ordering steps that permit fronted or medial time and place phrases, and a matching step whose color question referred to availability instead of the specific shirt.

The [override](../../content/overrides/cnt-28-answer-routes.json) retains original step, target and answer IDs. It adds equivalent typed ordering routes, keeps the invalid routes, updates hints and feedback, and asks whether the shirt is blue. [The application function](apply.mjs) checks original object, source, rights and editorial hashes and rejects repeated application. Original drafts and editorial history remain available. New editorial records remain provisional.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-28/build.mjs
node --experimental-strip-types artifacts/CNT-28/verify.mjs --write
node artifacts/CNT-28/verify-review-record.mjs
shasum -a 256 -c artifacts/CNT-28/SHA256SUMS
```

[Input revisions](input-revisions.json) pin original files. The verification exercises corrected steps through the actual evaluator in synthetic surrounding packs, checks schema and rejects stale inputs. It does not establish qualified Malay approval or public rights clearance.

After staging the intended files, run `sh artifacts/CNT-28/verify-archive.sh` to replay without Git history using the local offline package store.
