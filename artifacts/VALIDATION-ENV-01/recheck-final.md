# Final operations and reconciliation recheck

Reviewer study_consent independently inspected the reconciler and operating documents against the prior findings. This reviewer authored the browser integration test and consent implementation, so this recheck does not certify those artifacts. No real study data or approval was examined.

| Finding | Disposition | Evidence |
|---|---|---|
| REC-04 | Rechecked, resolved by complete-case rule | Runbook explicitly requires all five observed tasks for the aggregate and separate handling of partial observations as missing. The guide instructs marking unobserved tasks missing. The adapter accepts five booleans or null. Operators must retain any permitted partial counts separately in restricted storage. |
| REC-05 | Rechecked, resolved within operator-attestation scope | The adapter requires frozen unique prompt/opportunity bindings and rejects mismatched target or scoring revision in stage-one evidence. The runbook specifies the inventory and independent verification. Synthetic tests reject mismatched targets and revisions. The helper cannot verify the underlying correctness or absence of hints. |
| REC-06 | Rechecked, resolved | The documented reconcileResearch call supplies all four required fields, including retentionDeadline and opportunityBindings, and describes the frozen inventory. |
| OPS-03 | Rechecked, resolved | Startup now says operator-supplied study plan. The runbook explains that a declaration is not proof of approval. |
| OPS-05 | Remains an operational caveat | The launcher and Vite read the plan separately. Freeze the restricted file during launch and verify the displayed candidate and plan before each session. No atomic snapshot is established. |
| D30 | Disclosed limitation | The runbook distinguishes the consent-day-30 cutoff from activation plus 30 days. The current consent window cannot establish the full metric window. Leave day-30 return unavailable unless a separately approved revision and implementation are validated. |

## Verification

`node --test tests/pilot-metrics/reconcile.test.mjs tests/validation-plan.test.mjs` passed 13 tests. No browser test was independently certified in this recheck. Real consent, continuous coverage, accessibility, rights, and launch approval remain unverified.

## Reviewed SHA-256

```
1330a8c1b8a59641952382afb6791e0012e6466b49fac2f3e98906889a0a66fb  tools/pilot-metrics/reconcile.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
eebf77fd30411e6012a2fb7daec0a7ef46354040b402917463083bd932f93c18  tests/pilot-metrics/reconcile.test.mjs
d0007bb6e10c0345f750bf7c7405c1e5cf93fc0af08b4eba1137da89e81450c5  docs/research/validation-operator-runbook.md
ce673b1214024088245a111cb76397ea9cc6f1decd437d44baa6c6da3764dc17  docs/research/validation-session-guide.md
257925e66198a9da5b12f3c7685931affb46e16b4a3064a63348130fa8d1ffe6  scripts/serve-validation.mjs
e205508569fa32db996d1a68b99dccae8223f8497becb8055a98e0c10ace302a  scripts/validation-plan.mjs
19c8a1a73daad3207f277ed751ba75f1418e703dc0d4806ea171ef5d28976b64  vite.validation.config.mts
ca1f17386c28cfdd2457d6a12187648d5f5a4fde147f2919978c1a1229edab88  tests/validation-plan.test.mjs
b3c34483c89feedf14e8e084a2f3b2fcef92ae0ee7c5239c9a31617f224c8567  src/adapters/local-research.ts
e6832999a87dd5eb74d639f166e3eeaa1056fedd2e22f40eac10b69ba988c80a  src/components/ResearchControls.tsx
```
