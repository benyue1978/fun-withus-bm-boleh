# Launcher and consent review

Scope is the local validation launcher and research consent implementation. Review by pilot_audit, independent of launcher/consent authorship. Static review only. No real participants or approval verified.

## Findings

| ID | Severity | Evidence | Disposition |
|---|---|---|---|
| LC-01 | S2 | `src/adapters/local-research.ts` exports an optional `extendedConsent` field, while `reconcileResearch` currently rejects unknown fields. A real extended-consent export cannot be reconciled. | Open. Update the adapter to validate the extension field and match it against independently verified ledger consent. Add a runtime-shaped synthetic test. |
| LC-02 | S2 | `ResearchControls.tsx` only offers the extension checkbox for empty/revoked state. Active and quarantined logs have no way to give later extension consent. The runbook and session guide tell operators to offer it during follow-up. | Open. Either support explicit later extension consent with persisted original anchor and expiry safeguards, or freeze the protocol to initial optional consent and update instructions. Never silently extend on reauthorization. |
| LC-03 | S2 | The operator runbook calls the approval reference restricted, but `vite.validation.config.mts` defines the entire plan into client JS and `local-research.ts` persists the reference within studyBinding. The reference is available to anyone with access to the local client/profile. | Open. Keep restricted approval references server-side or use an explicitly non-sensitive opaque public-safe binding identifier in the client. Ensure the plan contains no confidential information. |
| LC-04 | S3 | `markLearningOpened` skips the opened flag when no approved plan exists. If the same browser origin/profile switches from uninstrumented to instrumented mode, the next /study consent can claim a first-open anchor despite earlier learning. | Open. Persist a non-research opened marker in uninstrumented mode too or explicitly enforce fresh isolated profiles when switching modes and treat anchor as unavailable otherwise. |
| LC-05 | S3 | `status()` reports active by epoch even after plan changes or expiry. UI offers export until the operation rejects it; expired /study still presents consent until grant fails. | Open. Expose expired/changed state with clear learning and deletion options, and test expiry and changed-plan paths. |

## Review evidence

The launcher binds loopback and checks Host, restricts methods and resolves served paths inside the temporary output. Vite config rejects ordinary direct builds and Vercel environment variables. These checks are local operational safeguards and cannot prove study authorization. Plan validation checks required fields, candidate pin and deadline. Runtime enforces collection window and retention cutoff, with separate opt-in at initial consent. Manual assistive-technology and real-device validation remain outstanding.

The browser test covers initial extension selection, download and local deletion. It does not cover later extension, switching from uninstrumented mode, changed plan or expiry. This review does not establish actual consent or approval. No findings closed by the author.

## Reviewed file SHA-256

```
e9af0dded63fdf04829a03cee9fc228834b7fdfdf10301e567a55234819d6  scripts/serve-validation.mjs
8512c4e88de0fc59d729c177502aa2fedc4a2efa1a493201fa1c4888b3016670  scripts/validation-plan.mjs
3d9576dba203fd7b0b93fc4f3b96a7cc9156560799c6acb5984bf19ba48b61e5  vite.validation.config.mts
3f645e6b7f0496e9f91234e99f6e2263117f5a70afcf19910e0c15481f164fc8  src/adapters/local-research.ts
2ff60556dda48891f743240fd5090fd6c5b2d433f77fe00bd6c1f8271ab221da  src/components/ResearchControls.tsx
beada8d48dd24c35c8f6314fe152a595df4beeefe14d13de1aa415ed7ced7b27  src/learner/research-study.ts
fabdbbb3f6e80532788eb96b430eb04ebfe87a8568e58ca0ec1b76e402f8db21  tests/validation-plan.test.mjs
ad0fb92fe612ce9f4beb9bafc3772b06d05965ce2197c7b878f44ae622c24f5c  tests/browser/validation-environment.spec.ts
5e76ee92243cf6bdae9c4d1bb0fe0c458ed69786515b125974edcc5426d9dad7  tests/browser/research-local.spec.ts
20ac10177ea41770d52a50173767202428598da33413374ec625e4c87e95af18  tests/research-clock.test.ts
c20b99e4ec8edbdea8ada88e783da8a2340ef65129a92a7f510582cd4e178d55  docs/research/validation-operator-runbook.md
55933f6a5592f9f2d1f18a72b0c3c3574dc0aebe96d722395e04c106db4ba1f3  docs/research/validation-session-guide.md
```

## LC-03 fix reference

The launcher now hashes the restricted approval reference before defining the client plan. The client receives the digest as its binding value. Other plan fields remain client-visible and must contain only participant-facing or otherwise non-sensitive values. The digest does not verify approval and low-entropy references may be guessable. Independent recheck remains open.

Updated file SHA-256

```
e205508569fa32db996d1a68b99dccae8223f8497becb8055a98e0c10ace302a  scripts/validation-plan.mjs
6f7a9442acea8eea36e743f59b63d416e71f9a0364ab3a4d97235582551e34b4  vite.validation.config.mts
ca1f17386c28cfdd2457d6a12187648d5f5a4fde147f2919978c1a1229edab88  tests/validation-plan.test.mjs
```

`node --test tests/validation-plan.test.mjs` passed four tests including the client projection test. This test checks the projection function, not a scanned production bundle.
