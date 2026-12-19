# Reconciliation independent recheck

Reviewer pilot_audit reviewed the learner_flow_audit revision against review-reconcile.md and the runtime export. Synthetic tests only. No implementation edits.

| Finding | Disposition | Evidence |
|---|---|---|
| REC-01 | Fixed in reviewed revision | Optional extendedConsent is validated against ledger and consent timestamp; local 14/30-day boundaries capped by retention are enforced. Tests cover extension, expiry, exclusive event boundary and DST. |
| REC-02 | Fixed for explicit attestation | Coverage requires firstOpenConfirmed and firstOpen equal to consent and initial session time. Null coverage produces unavailable metrics. This is an operator assertion and cannot prove first open. |
| REC-03 | Fixed for supplied frozen inventory | Bound stage-two opportunities produce offered/unobserved states, repeated offers collapse, conflicting answers reject. Completeness of the supplied inventory remains an operator responsibility. |
| REC-04 | Open S3 | Five booleans or null remain the only accepted core observation shapes. Document complete-case exclusion for partially observed tasks, and keep per-task missingness in the restricted ledger. The guide currently asks for missing tasks without specifying conversion to null. |
| REC-05 | Open S3 | Expected bindings contain targetId and scoringRevision, but stage1Evidence contains only opportunityId, correctAt, timezone and correctWithoutHint. Independent stage-one target/rubric mismatch cannot be detected. Add matching evidence fields or document explicit operator cross-check and limitation. |
| REC-06 | Open S2 | Runbook line 68 calls reconcileResearch with only candidateSha256 and consentVersion. The current function requires retentionDeadline and opportunityBindings as well, so the documented call fails validation. Update the example and explain the binding inventory. |

`node --test tests/pilot-metrics/*.test.mjs` passed 14 tests. Test success does not establish actual consent, coverage, scoring or authorization.

## Reviewed SHA-256

```
22de08c7f1cb4be4ea3fa701127ee129ceef30f15b68bff67b50e896aeb177eb  tools/pilot-metrics/reconcile.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
e6cae0415e72012e19c6465695c12797cf412ab5be3262447ff4f79e03ac6cd3  tests/pilot-metrics/reconcile.test.mjs
b3c34483c89feedf14e8e084a2f3b2fcef92ae0ee7c5239c9a31617f224c8567  src/adapters/local-research.ts
0eaff35a55094a848d364827abf878751f22051849c631a6d435086f826eb30f  src/domain/research-events.ts
a7c40a256053cc9e603e0c2729efe73e4308f3ecd8150086cf5d3b80c2e0e1a6  docs/research/public-pilot-protocol.md
6ca4fa544a4c119945026b2dc0cdcfe07a6e0e272bee3d13228a233d748222c2  docs/research/validation-operator-runbook.md
ce673b1214024088245a111cb76397ea9cc6f1decd437d44baa6c6da3764dc17  docs/research/validation-session-guide.md
```
