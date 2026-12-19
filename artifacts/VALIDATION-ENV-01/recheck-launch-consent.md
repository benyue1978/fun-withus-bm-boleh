# Launcher and consent independent recheck

Rechecked source and synthetic tests against the current working-tree revisions below. No real study authorization or participant evidence was assessed. Reconciler authorship prevents this reviewer from independently closing LC-01.

| Finding | Severity | Recheck evidence and disposition |
|---|---|---|
| LC-01 | S2 | Independent recheck required from another reviewer. Reconciler now has runtime-shaped extension and forged-consent tests, authored by this reviewer. |
| LC-02 | S2 | Resolved by freezing optional extension to initial enrollment. Checkbox excludes quarantined logs and grant reauthorization returns existing state without extending. Operator runbook and session guide explicitly say later extension is unavailable. Browser test covers initial choice and calendar cutoff. |
| LC-03 | S2 | Raw approval reference replaced by SHA-256 in `clientStudyPlan` before Vite define; client binding uses the projected value. Projection test passed. Conditional resolution requires a high-entropy opaque reference or public-safe binding value. An easily guessed reference is vulnerable to offline guessing. Other plan fields remain client-visible and must be non-sensitive. No bundle scan performed. |
| LC-04 | S3 | Resolved by unconditional local opened marker in `markLearningOpened`; storage failure disables anchoring. `mayAnchorFirstOpen` rejects prior marker and storage failures. This is a non-research local marker. Clearing browser storage can remove the marker, so operators still need isolated profiles and observation. |
| LC-05 | S3 | Resolved for stored-plan change/expiry. Status compares binding and effective clock, export checks permission, UI suppresses export on changed/expired status and offers deletion and continued learning. Browser expiry/change test passed, including rejected export and deletion. UI does not automatically refresh status at the instant of expiry, but export is checked again on operation. |

## Verification

- `node --test tests/validation-plan.test.mjs` passed 4 tests including client projection and direct config guard.
- Playwright `research-local.spec.ts -g 'expired or changed plans'` passed 1 test with a temporary local Vite config and loopback server. It exercised active, changed, expired, rejected export and deletion.
- Full real-device accessibility, actual consent and authorization remain unverified.

## Reviewed SHA-256

```
257925e66198a9da5b12f3c7685931affb46e16b4a3064a63348130fa8d1ffe6  scripts/serve-validation.mjs
e205508569fa32db996d1a68b99dccae8223f8497becb8055a98e0c10ace302a  scripts/validation-plan.mjs
19c8a1a73daad3207f277ed751ba75f1418e703dc0d4806ea171ef5d28976b64  vite.validation.config.mts
b3c34483c89feedf14e8e084a2f3b2fcef92ae0ee7c5239c9a31617f224c8567  src/adapters/local-research.ts
e6832999a87dd5eb74d639f166e3eeaa1056fedd2e22f40eac10b69ba988c80a  src/components/ResearchControls.tsx
a2f00ed45020c31590c3ae7f3379b722e6f3234c28be134cbd4d2b70f4dc1d89  src/learner/research-study.ts
ca1f17386c28cfdd2457d6a12187648d5f5a4fde147f2919978c1a1229edab88  tests/validation-plan.test.mjs
c4672d1c4b7e7061ebc9260defeeca9b9fab102fd1f3355667bffa49f0ce538c  tests/browser/validation-environment.spec.ts
cca914e507089a1ad0f9753d3da2cf7f20cea8ec616569252466935dc80ce940  tests/browser/research-local.spec.ts
20ac10177ea41770d52a50173767202428598da33413374ec625e4c87e95af18  tests/research-clock.test.ts
c443130e777634e82cb8316288123735bc12b71f2e2960bea58ed4d81ef5a19a  docs/research/validation-operator-runbook.md
ce673b1214024088245a111cb76397ea9cc6f1decd437d44baa6c6da3764dc17  docs/research/validation-session-guide.md

```
