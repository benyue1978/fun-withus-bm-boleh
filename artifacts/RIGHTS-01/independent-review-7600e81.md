# RIGHTS-01 independent review

Reviewed `7600e81c642c65b664f2f45f66a4cfdc089b2ddf` by the independent client/content reviewer. Disposition passed for the bounded source-scope clarification.

I fetched the full HTML of the recorded Pawa sample on 2026-12-18. Its FAQ explicitly licenses the paper questions, answer key and images under CC BY 4.0, requires attribution to Pawa (pawa.world), and excludes its name, logo, pet and characters. The recorded lookup points to question 14 and answer 14, which use the money-change expression. The three linked records refer to that same source and locator. The ledger preserves the scope and does not grant public clearance. The Wikikamus page identifies revision 336297 and the money-change sense, with CC BY-SA attribution shown on the page. It serves as corroboration only.

The exact ledger SHA-256 is `e0b88bb4d697532c159bd89ac13a191ad7dfec969c75ff4a38fae4155fd34dbf`. The historical pack file SHA-256 is `2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e`. The verifier checks the source, rights record and complete set of source evidence IDs against the pinned pack. It does not authenticate the grant or establish legal clearance.

`node scripts/verify-rights-01.mjs` and `node --test tests/rights-01.test.mjs` passed, including stale-byte rejection. The CI workflow invokes both commands. Qualified rights review of intended use and the remaining sources stays open.
