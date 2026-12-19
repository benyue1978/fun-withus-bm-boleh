# Independent #401 metrics review

Scope is the v2 reconciliation changes and tests against the consent option, runtime calendar and v1 compatibility. This reviewer authored the earlier v1 implementation. No implementation changes made during this review.

## Findings

| ID | Severity | Evidence | Disposition |
|---|---|---|---|
| MET-401-01 | S2 | Runtime `src/domain/calendar.ts` requires bundled moment-timezone IANA 2026f. Reconciler `day` and metrics `localDay` use host Intl timezone rules. Here host tzdata is 2026c. At `2027-01-01T04:30:00Z` in `America/Havana`, pinned moment gives Jan 1 00:30 -04:00 while host Intl gives Dec 31 23:30 -05:00. A valid runtime event can fail localDate validation, and cutoff/return days can differ. | Open. Use the same pinned timezone rules and wall-midnight fold/gap behavior as runtime for both reconciler and metrics. Add Havana regression for v1/v2 and host-independent tests. Independently recheck the fix. |
| MET-401-02 | S3 | For v2 extended exports, absent coverage attestation implies primary cutoff and rejects any later event or extended ledger bound. This is conservative when the operator cannot verify the anchor, but valid exports with missing continuous coverage cannot be summarized as missing. | Open for operational decision. Document quarantine/rejection and missing-data handling, or separately validate an authorized bound without treating it as proof of metric coverage. Never infer coverage from events. |

## Other checks

V1 retains the consent-day-30 extension shape. V2 requires the distinct activation-plus-30 policy marker and consent-time choice. Confirmed first-open attestation and matching first-edition completion/story within 24 hours determine the exclusive cutoff. No eligible activation retains the primary bound. Retention caps the window. Tests cover same-day and next-day activation, truncation, missing activation, forged policy, DST and boundary censoring. Runtime emits the corresponding versioned export shapes. These tests do not establish actual continuous coverage or consent.

## Verification

- `node --test tests/pilot-metrics/reconcile.test.mjs` passed 14 tests.
- `node --test tests/pilot-metrics/metrics.test.mjs` passed 6 tests.
- Compared installed moment-timezone data version 2026f with host Intl tzdata 2026c using the concrete Havana instant above.

## Reviewed SHA-256

```
68cc8f38c3bec18d1b47ee585e91ce6665b67c5b82341ba8ce961a20369de711  tools/pilot-metrics/reconcile.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
826490eb2351b8340923d7280343a1de4af11973b89e3358b08beedb665482f9  tests/pilot-metrics/reconcile.test.mjs
5c655a83eaa16477d46f1b176002c4b8840c7322f331ea5968e03f530c859186  tests/pilot-metrics/metrics.test.mjs
48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33  src/domain/calendar.ts
7fc30f465e53b2cffadd54693844014cf297e852b6db959211feeb6c4ae71b1e  src/adapters/local-research.ts
0fbfba2b86796159652b5b66beb3d3b1bb5696f80db306a79abec5ac2ef600ed  tests/research-clock.test.ts
bca6681d93fdba07035c65577334e40a8924ac10175aad3424f8506c94686e80  docs/research/day30-consent-option.md
119c70c5da3b140bdaa5530e88096e60b116e9071f5165cc32c5a40dca70f836  artifacts/VALIDATION-ENV-01/day30-decision.md

```
