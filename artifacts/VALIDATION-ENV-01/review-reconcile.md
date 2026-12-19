# Independent reconciliation review

Reviewed read-only against the runtime export, metric contract, protocol and operator documents. Findings remain open pending author fixes and independent recheck. No real records were used.

## Findings

| ID | Severity | Evidence | Disposition and required recheck |
|---|---|---|---|
| REC-01 | S2 | `reconcile.mjs` rejects the optional exported `extendedConsent` emitted by `local-research.ts:192`, yet accepts any ledger extension and arbitrary primary end when the export has none. Thus actual extension exports fail while fabricated extension intervals pass. | Open. Accept and validate the exact optional export shape `{ consentedAt, throughDay: 30 }`. Require ledger extension iff exported extension exists, and matching timestamps. Derive primary and extended end-exclusive boundaries from consent date in the consent timezone using the runtime's 14/30-day rule and approved retention cap. Require externally approved retention deadline and reject later coverage/events. Runtime currently captures optional extension at primary consent, so require equal timestamps. Test real-shape exports, missing/forged extension, expiry, DST and boundary instants. |
| REC-02 | S2 | `reconcile.mjs` assigns first session time to first open when ledger coverage matches. Runtime `grantConsent` may record an initial session without `firstOpen` when consent occurs after an earlier learning visit. Initial session alone cannot prove first open. Activation and return denominators can be wrongly inferred. | Open. Require independent first-open anchor evidence and confirmation of consent before first learning open. Mark activation unavailable when absent; do not manufacture a first open from a session-start. Test late consent and prior visit. |
| REC-03 | S2 | Transfer reconciliation emits only terminal events with stage-one evidence, excluding offered-only and unobserved eligible opportunities. `summarizePilot` consequently cannot report all eligible/offered/unobserved counts required by the protocol. Multiple terminal events for one opportunity also cannot be represented without duplicate-ID failure. | Open. Bind a frozen eligible opportunity inventory to candidate and coverage, represent final states including unobserved and offered, and reconcile events to one terminal status per opportunity. Test missing/offered-only, deferred then answered, and duplicate/conflicting events. Keep correctness denominator answered only. |
| REC-04 | S3 | Session guide says mark unobserved tasks missing, while `coreTasks` accepts five booleans or all-null only. Partial observations cannot be expressed. | Open. Explicitly record partial missingness or specify complete-case exclusion for the five-task metric and retain per-task missing counts separately. Test partial observation. |
| REC-05 | S3 | Runbook asks operators to verify continuous coverage and unhinted stage-one evidence, but `stage1Evidence` has no target binding to the review prompt or frozen scoring revision. The helper trusts operator assertions. | Open. Bind opportunity to candidate target, review prompt, stage-one evidence and scoring revision in the restricted ledger, and verify against the frozen candidate. Document manual checks and test mismatched targets. |

## Privacy and process

The guide and runbook correctly prohibit raw answers, recordings, identifying data and public research records. They distinguish consent and approved restricted transfer from automatic collection. The adapter performs no I/O and rejects unknown fields. Export digest and candidate hash are operator attestations, not independent proof of consent, identity, continuous observation or scoring. Never use real records in tests or CI. The existing synthetic test suite passed six tests but does not cover the defects above.

## Reviewed file SHA-256

218c6ec6855a182f445aa23d7d1dbf50e8b94493b351bedaa8f91e33e1ecbac9  tools/pilot-metrics/reconcile.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
8c610b1dae75e4854496c5654b7436babe19427f031d12ff8aae7a0ebcbf4434  tests/pilot-metrics/reconcile.test.mjs
c20b99e4ec8edbdea8ada88e783da8a2340ef65129a92a7f510582cd4e178d55  docs/research/validation-operator-runbook.md
55933f6a5592f9f2d1f18a72b0c3c3574dc0aebe96d722395e04c106db4ba1f3  docs/research/validation-session-guide.md
3f645e6b7f0496e9f91234e99f6e2263117f5a70afcf19910e0c15481f164fc8  src/adapters/local-research.ts
0eaff35a55094a848d364827abf878751f22051849c631a6d435086f826eb30f  src/domain/research-events.ts
a7c40a256053cc9e603e0c2729efe73e4308f3ecd8150086cf5d3b80c2e0e1a6  docs/research/public-pilot-protocol.md
