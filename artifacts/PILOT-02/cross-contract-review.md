# Pilot v2 cross-contract review

Reviewer study_consent inspected launcher validation and reconciliation against runtime consent and calendar behavior. The reviewer authored the runtime and browser test, so independent review of those files is still required. No real study approval or participant data was examined.

## Findings

| ID | Severity | Evidence | Disposition |
|---|---|---|---|
| XCON-01 | S2 | Reconciler's activation search uses timestamp >= rather than event sequence. Events sharing a millisecond can be reversed and still establish activation, while runtime requires start, completion, then story in order. It also derives activation from events beyond attested coverage through. | Open. Scan in event order and require activation within attested coverage; test reversed equal-time events and incomplete coverage. |
| XCON-02 | S2 | Runtime uses bundled moment-timezone 2026f, while reconciler uses Intl. On the reviewed Node runtime tz 2026c, America/Havana at 2026-11-15T04:30:00Z is Nov 15 00:30 in moment and Nov 14 23:30 in Intl. Local date and cutoff can disagree. | Open. Use the same pinned timezone rules for local dates and midnight resolution, with a divergent-midnight regression. |
| XCON-03 | S2 | Launcher checks finite Date.parse but accepts normalized invalid UTC dates such as 2027-02-30T00:00:00Z. Reconciler requires an ISO round trip and rejects such a deadline. | Open. Validate exact UTC instant round trip in the launcher and test invalid calendar dates. |

## Contract assessment

The launcher accepts only the two supported consent versions and exact plan fields, binds the candidate hash and projects the approval reference as a digest. V2 runtime exports the optional policy marker only with consent, retains the primary cutoff without confirmed activation, and uses activation local date + 31 at midnight capped by retention after eligible activation. The reconciler validates the policy and derives the corresponding interval. Runtime stores a frozen timezone and monotonic observed time. Actual consent and coverage remain independent operator attestations.

## Verification

`node --test tests/validation-plan.test.mjs tests/pilot-metrics/reconcile.test.mjs` passed 19 tests at the reviewed revision. These tests cover synthetic v2 same/next-day activation, retention, no activation, DST and policy mismatch. They do not establish the three findings are fixed.

## Reviewed SHA-256

```
0d57c74ab80335bf6822006849e79e8e53dfa4d8042e356f9308820f2b83f177  scripts/validation-plan.mjs
19c8a1a73daad3207f277ed751ba75f1418e703dc0d4806ea171ef5d28976b64  vite.validation.config.mts
a560c210547c0d81b4f65478bab3688d80ea8c967d5d9062ca35a5bf45896c1c  tests/validation-plan.test.mjs
68cc8f38c3bec18d1b47ee585e91ce6665b67c5b82341ba8ce961a20369de711  tools/pilot-metrics/reconcile.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
826490eb2351b8340923d7280343a1de4af11973b89e3358b08beedb665482f9  tests/pilot-metrics/reconcile.test.mjs
7fc30f465e53b2cffadd54693844014cf297e852b6db959211feeb6c4ae71b1e  src/adapters/local-research.ts
1a375a3370b8f5d80877d9a28298c685aa1770350f64d24e9fe6716ea3b21c63  src/components/ResearchControls.tsx
48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33  src/domain/calendar.ts
2295d87989ef806217742f3a94fa3a1dbc60edad341bef2b0e85aa54bc7e3d2d  src/learner/research-study.ts
```

## Independent recheck of fixes

XCON-01 is resolved by the ordered firstSequence scan and coverage-through check. XCON-02 is resolved by the pinned 2026f calendar implementation, including the divergent Havana midnight regression. XCON-03 is resolved by strict UTC round-trip validation. The reviewed code and synthetic tests passed 23 Node tests. These dispositions concern the launcher and reconciler only. The runtime author cannot independently certify the runtime fixes.

Current reviewed SHA-256

```
423733c2e4e819c650e9b56cea0716ad1b96c1a244be7303f189a32b7b2be801  scripts/validation-plan.mjs
19c8a1a73daad3207f277ed751ba75f1418e703dc0d4806ea171ef5d28976b64  vite.validation.config.mts
462ec9b944dbcec6a1b727454e8ad1f41e67f7f16e2de46e21d1502043bc4524  tests/validation-plan.test.mjs
42b67b14d5b248c9fd258cf2297464fae245a6ef491936e052c9c1ba23c70cfc  tools/pilot-metrics/reconcile.mjs
427619580f9f06f962bad086851b4dbe1a74d08db6f9f045919ca02139c80acd  tools/pilot-metrics/calendar.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
84aaf871a404648afcb1c74b3880e66241b59c7c3d85026befae4e10f36a6927  tools/pilot-metrics/metrics-v2.mjs
774b4d4625dd0a9b731c930a9d1cf25219fceb07612cd6fb430ff66944f66721  tests/pilot-metrics/reconcile.test.mjs
```
