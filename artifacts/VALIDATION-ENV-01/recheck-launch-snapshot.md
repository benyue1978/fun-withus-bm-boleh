# Independent launcher snapshot recheck

## OPS-05 · S3 · Resolved

`serve-validation.mjs` reads and validates the external plan once, removes inherited snapshot/path environment values, and passes the validated snapshot to the Vite child. `vite.validation.config.mts` validates that snapshot against the candidate hash and projects it through `clientStudyPlan`. It does not reread the external file. This prevents the reported between-read discrepancy. The child environment is local process data and can be inspected by a suitably privileged local process. Approval authenticity still requires operator verification.

## Verification

- `node --test tests/validation-plan.test.mjs` passed 4 tests.
- `pnpm exec vitest run tests/research-clock.test.ts` passed 5 tests including local calendar boundaries and DST.
- Built and served a synthetic plan through the actual launcher in a temporary directory. Scanned all 37 output files for the unique raw synthetic approval reference and its SHA-256 digest. Raw reference absent, digest present, `/study` returned 200. Stopped server and removed the temporary plan and build.
- Prior targeted browser expiry/change test passed as recorded in [the consent recheck](recheck-launch-consent.md). This scan does not validate real approval, reference entropy or real participant privacy.
- LC-03 raw-reference scan now passes. A low-entropy reference remains guessable from the digest. Use a high-entropy opaque reference, and keep all other plan fields safe for local client visibility.

## Reviewed SHA-256

```
257925e66198a9da5b12f3c7685931affb46e16b4a3064a63348130fa8d1ffe6  scripts/serve-validation.mjs
e205508569fa32db996d1a68b99dccae8223f8497becb8055a98e0c10ace302a  scripts/validation-plan.mjs
19c8a1a73daad3207f277ed751ba75f1418e703dc0d4806ea171ef5d28976b64  vite.validation.config.mts
b3c34483c89feedf14e8e084a2f3b2fcef92ae0ee7c5239c9a31617f224c8567  src/adapters/local-research.ts
e6832999a87dd5eb74d639f166e3eeaa1056fedd2e22f40eac10b69ba988c80a  src/components/ResearchControls.tsx
a2f00ed45020c31590c3ae7f3379b722e6f3234c28be134cbd4d2b70f4dc1d89  src/learner/research-study.ts
ca1f17386c28cfdd2457d6a12187648d5f5a4fde147f2919978c1a1229edab88  tests/validation-plan.test.mjs
20ac10177ea41770d52a50173767202428598da33413374ec625e4c87e95af18  tests/research-clock.test.ts
cca914e507089a1ad0f9753d3da2cf7f20cea8ec616569252466935dc80ce940  tests/browser/research-local.spec.ts
c4672d1c4b7e7061ebc9260defeeca9b9fab102fd1f3355667bffa49f0ce538c  tests/browser/validation-environment.spec.ts
```
