# QA-04 · Actual candidate content audit

[Issue #156](https://github.com/benyue1978/fun-withus-bm-boleh/issues/156) verifies the exact [PACK-02 candidate](../PACK-02/README.md) accepted at main revision `785acae5f021d127a136401ac0e66f9f2bd01211`. The [report](report.json) pins the pack, schema, audit implementation, review evidence and runtime configuration. The pack SHA256 is `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22`.

The audit validates the recorded schema, graph references, provenance, rights and editorial fields, projection boundaries, word counts and typed evaluation routes. It verifies 30 editions, 150 steps, 140 targets and first transfers, 280 linguistic records, 150 highlights and 313 typed routes. The four template allocations are 7, 7, 8 and 8. No structural errors or recorded candidate blockers remain.

The full CNT-18 reconstruction and negative audit were rerun against these identical pack bytes. The portable QA-04 audit independently repeats the schema, graph, counts, word-count and typed-route checks and compares the accepted report. The unit suite runs it without requiring Git history.

## Reproduce

```sh
node --experimental-strip-types artifacts/QA-04/audit.mjs
node --experimental-strip-types artifacts/QA-04/audit.mjs --git
node --experimental-strip-types artifacts/CNT-18/verify.mjs --check
pnpm exec vitest run tests/qa-04.test.ts
pnpm exec eslint artifacts/QA-04/audit.mjs
shasum -a 256 -c artifacts/QA-04/SHA256SUMS
```

The Git checks require the pinned history. Use the first command and the unit test for portable verification without history. A report can be regenerated with `--write` only after reviewing changed inputs. The internal audit cannot establish Malay fluency, reviewer qualifications, legal clearance or learner outcomes. Qualified Malay review, original-copy public rights and real learner validation remain pending. No public deployment is authorized.

## Review

Independent content review and findings are recorded on the linked pull request.
