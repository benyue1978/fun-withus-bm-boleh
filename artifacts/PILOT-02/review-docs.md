# Independent #401 documentation review

Scope covers the proposed option, operator runbook, session guide and decision. This reviewer authored launcher validation support and did not author these documents. No actual study approval or participant evidence was assessed.

## Findings and disposition

| ID | Severity | Evidence and disposition |
|---|---|---|
| DOC-401-01 | S1–S4 | No blocking documentation findings. The option and decision distinguish v1 consent-date cutoff from v2 activation-date + 30, complete-day end-exclusive cutoff, 24-hour activation, fixed timezone and retention cap. They prohibit retroactive extension and require separate approval. |
| DOC-401-02 | S3 | Resolved by explicit initial-only opt-in in the runbook and session guide. The guidance preserves learning without consent, withdrawal, deletion ownership, restricted export and missing/censored coverage. |
| DOC-401-03 | S3 | Portability requirements are documented with same origin/profile, offline testing and no automatic upload. The runbook acknowledges that offline devices cannot automatically delete at deadline. Actual deletion and real-device validation remain operator responsibilities. |

## Implementation dependencies

The runtime must display the version-specific wording and maximum cutoff, preserve consent timezone and activation anchor, and enforce expiry and withdrawal at writes. The reconciler must independently derive the same exclusive window and require verified continuous coverage. The documents describe these requirements and do not establish that implementations or real participants satisfy them. The launcher accepts only v1 and v2 and projects the restricted reference to a digest. The operator must use an opaque high-entropy reference and non-sensitive client-visible fields.

No participant study, privacy approval, public launch or qualified language/rights approval is implied by the proposed decision.

## Reviewed SHA-256

```
bca6681d93fdba07035c65577334e40a8924ac10175aad3424f8506c94686e80  docs/research/day30-consent-option.md
119c70c5da3b140bdaa5530e88096e60b116e9071f5165cc32c5a40dca70f836  artifacts/VALIDATION-ENV-01/day30-decision.md
85d8982c1578cebfd28abafc2f368805e61f053d3c38d603cc7def05c184e99d  docs/research/validation-operator-runbook.md
036f0e21d720dcc507ebeb676df7c34b0b6a06c488331647c5d02c7240822747  docs/research/validation-session-guide.md
a397cf10aee635ce08a41e26e960c40bb290b44b2dfb33d519cec2509a57b3d8  src/adapters/local-research.ts
cac09798be7cf2dda9bb763a1171300cb310714eda9321e60132593638ed28a7  src/components/ResearchControls.tsx
0d57c74ab80335bf6822006849e79e8e53dfa4d8042e356f9308820f2b83f177  scripts/validation-plan.mjs
68cc8f38c3bec18d1b47ee585e91ce6665b67c5b82341ba8ce961a20369de711  tools/pilot-metrics/reconcile.mjs

```
