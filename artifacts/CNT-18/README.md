# CNT-18 · Full internal content audit

[Issue #153](https://github.com/benyue1978/fun-withus-bm-boleh/issues/153) produces the [30-edition internal pack](../../content/packs/bm-boleh-internal-v1.json), [allocation](allocation.json), [subject bindings](subject-bindings.json), [rights scope](rights-scope.json) and [audit](audit.json).

## Assembly and scope

The assembler reads the pinned original drafts, applies the accepted CNT-19 and CNT-25–28 overrides once, and binds each effective subject to its independent CNT-20–24 evidence by canonical hash. Historical drafts, findings, source records and editorial decisions remain in their original files. Derived editorial records describe provisional internal agent review. They carry no qualified-editor approval.

The pack contains 30 puzzles and Sparks, 150 steps, 140 distinct targets and first-transfer prompts, 280 linguistic records and 150 highlights. The four template allocations are 7, 7, 8 and 8. The two synthesis editions reuse existing targets. Source references are rebuilt from the bounded source decisions in the accepted sidecars. Rights additions for CC0 and CC BY sources apply to the recorded lexical or attributed reference scope. Original context and public clearance remain unverified. Historical unknown rights are retained in the original records and excluded from the effective pack.

The fixed 1 December 2026 start supports repeatable local testing in Asia/Kuala_Lumpur. It is an internal calendar choice and carries no launch commitment. The runtime candidate remains unconfigured until PACK-02 completes its release gate.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-18/assemble.mjs --check
node --experimental-strip-types artifacts/CNT-18/verify.mjs --check
pnpm exec vitest run tests/internal-content-journey.test.ts
pnpm exec eslint artifacts/CNT-18/*.mjs
shasum -a 256 -c artifacts/CNT-18/SHA256SUMS
```

Run the assembler without `--check` to regenerate the pack and bindings after an independently reviewed change. Run the verifier with `--write` to refresh the audit, then refresh checksums. The verifier exercises every typed route and checks deliberately damaged source, rights, review, highlight and projection records. It verifies Git revision bytes when Git is available. After staging the intended files, `sh artifacts/CNT-18/verify-archive.sh` replays the checks without Git history using the local offline package store.

The audit verifies recorded structure, hashes, links and decisions. It cannot establish linguistic truth, reviewer identity, legal clearance or learner validation. Qualified Malay review, rights clearance and real learner validation remain public-beta gates.

The rights-scope ledger separates the source licenses from original draft copy. Original copy is limited to local internal draft evaluation, and public release is blocked pending clearance.
