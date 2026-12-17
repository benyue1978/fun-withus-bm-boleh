# CONTENT-02D author handoff

Issue [#252](https://github.com/benyue1978/fun-withus-bm-boleh/issues/252) covers L29–L35. The [scope ledger](scope-ledger.md) records evidence limits. The [handoff](author-handoff.json) pins the draft and accepted dependencies. Independent review is pending.

From the repository root run

```sh
pnpm install --frozen-lockfile
node scripts/build-content-02d.mjs
node scripts/check-content-02d.mjs
node --test tests/content-02d.test.mjs
pnpm exec eslint scripts/build-content-02d.mjs scripts/check-content-02d.mjs scripts/verify-content-02d-source.mjs tests/content-02d.test.mjs
node scripts/verify-content-02d-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The corpus files are pinned at [TALPCo](https://github.com/matbahasa/TALPCo/tree/eb4746249830e2c0a8b192a464a74616da3e0453). The verifier checks their hashes and aligned lexical components. It does not establish the full contextual meaning or fluency.

The bounded schema and graph, projection cleanliness, transfer models and draft challenge bindings pass the checks above. Full-pack release is blocked. A distinct reviewer must assess the exact pack across all five lenses, record findings and recheck fixes. Qualified Malay review, independent rights clearance and learner validation remain separate gates.
