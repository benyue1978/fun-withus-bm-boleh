# Operations review

Reviewer study_consent reviewed the launcher, plan validator, operator runbook, session guide and integration coverage. This reviewer authored the compiled integration test and consent implementation, so the coverage assessment below is self-review for those files. An independent reviewer must recheck those artifacts. No real participant, approval, or deployed environment was verified.

## Findings and disposition

| ID | Severity | Evidence | Disposition and recheck |
|---|---|---|---|
| OPS-01 | S2 | Earlier runbook and guide offered extension at follow-up, while ResearchControls only grants extension at enrollment. | Documentation fix observed in current runbook and guide: offer at enrollment and disclose that later extension is unavailable. Recheck both passages against the exact hashes below. |
| OPS-02 | S2 | Earlier client projection embedded the restricted approval reference. | Launcher fix observed in clientStudyPlan and Vite define: SHA-256 digest replaces the reference. The runbook now requires high-entropy opaque reference and client-safe remaining fields. Digest is guessable for low-entropy values and does not prove approval. Independent recheck of built output remains desirable. |
| OPS-03 | S3 | Launcher prints “approved study plan” for any structurally valid declaration. Validation cannot establish authority. | Open for wording fix. Say “operator-supplied study plan” in startup output, consistent with runbook. Owner must verify approvals outside the app. |
| OPS-04 | S3 | Compiled integration checks consent, extension, lesson start, event export and local withdrawal with a synthetic external plan. It does not check actual shared-copy deletion, real accessibility, offline launch or retention expiry. | Coverage limitation. Targeted research tests cover offline and calendar boundaries; actual assisted testing and owner deletion verification remain operational gates. Do not claim real-person evidence. |
| OPS-05 | S3 | Launcher validates the external plan before spawning Vite and Vite rereads it. Operator could change the file between reads. | Open operational hardening. Freeze restricted plan during launch and verify displayed values and candidate before sessions. Consider passing a single validated snapshot privately to the build process. |

## Security and usability

Loopback binding, Host allowlist, GET/HEAD restriction, path containment and temporary output cleanup limit local exposure. The plan is a declaration. Other plan fields are intentionally client-visible. The guide preserves voluntary participation, distinguishes local and shared deletion, and prohibits raw answers and identifying records. Isolate browser profiles and retain the same origin across visits. Real study approval and assistive-technology validation remain outstanding.

## Verification

`node --test tests/validation-plan.test.mjs` passed 4 tests. The compiled Playwright integration passed 1 test using a synthetic temporary external plan. The test was authored by this reviewer and is not independent evidence of review. No real records were used.

## Reviewed SHA-256

```
e9af0dded63fdf04829a03cee9fc228782834b7fdfdf10301e567a55234819d6  scripts/serve-validation.mjs
e205508569fa32db996d1a68b99dccae8223f8497becb8055a98e0c10ace302a  scripts/validation-plan.mjs
6f7a9442acea8eea36e743f59b63d416e71f9a0364ab3a4d97235582551e34b4  vite.validation.config.mts
6ca4fa544a4c119945026b2dc0cdcfe07a6e0e272bee3d13228a233d748222c2  docs/research/validation-operator-runbook.md
ce673b1214024088245a111cb76397ea9cc6f1decd437d44baa6c6da3764dc17  docs/research/validation-session-guide.md
ad0fb92fe612ce9f4beb9bafc3772b06d05965ce2197c7b878f44ae622c24f5c  tests/browser/validation-environment.spec.ts
ca1f17386c28cfdd2457d6a12187648d5f5a4fde147f2919978c1a1229edab88  tests/validation-plan.test.mjs
e6832999a87dd5eb74d639f166e3eeaa1056fedd2e22f40eac10b69ba988c80a  src/components/ResearchControls.tsx
b3c34483c89feedf14e8e084a2f3b2fcef92ae0ee7c5239c9a31617f224c8567  src/adapters/local-research.ts
```
