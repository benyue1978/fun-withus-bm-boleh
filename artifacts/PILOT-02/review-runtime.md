# PILOT-02 · Independent runtime review

Reviewer pilot_audit reviewed the study_consent implementation against the v2 policy and reconciler contract. No participant data or approvals were examined.

| ID | Severity | Evidence and disposition |
|---|---|---|
| RT-01 | S2 | Consent preview could become stale across midnight or a profile timezone change before grant. Fixed in local-research.ts: grant checks the preview timezone and latest cutoff before writing; ResearchControls resets opt-in and requests another decision. Browser test covers stale cutoff, changed zone and absent preview. Independent device/AT verification remains outstanding. |
| RT-02 | S2 | status() initially observed expiry without persisting the monotonic clock, permitting clock rollback to reopen access. Fixed in reviewed revision: status persists the observed clock with put(s) before returning expired. The added browser test checks expiry followed by rollback and denied export. Static recheck confirms the fix; browser execution is tracked separately. |
| RT-03 | S2 | Runtime uses pinned IANA rules while original reconciliation used host ICU. Fixed in separate calendar.mjs and metrics-v2.mjs; Havana regression tests verify consent boundaries and day 30. Original metrics.mjs remains byte-pinned for historical evidence. Independent runtime and reconciliation tests do not establish actual participant consent. |

Runtime grants optional extension at enrollment only. It requires the confirmed first-open anchor, matching first edition completion and story within 24 hours, and caps the exclusive local day-30 end by retention. The preview describes the maximum cutoff and consent timezone. A changed plan or expired retention prevents export. Revocation marks the shared database before cleanup, and other tabs check the epoch and revoked status. The browser tests cover interrupted cleanup, cross-tab revocation, no opt-in, late activation, missing anchor, cutoff and changed previews. Real-device accessibility and actual study approval remain separate gates.

Verification performed here

- `vitest run tests/research-clock.test.ts tests/research-transition.test.ts tests/research-foreground.test.ts` passed 8 tests.
- `tsc -b --pretty false` passed.
- `node --test tests/pilot-prep-02.test.mjs tests/pilot-metrics/*.test.mjs` passed 25 tests.
- Browser tests were reviewed statically here. Their execution is tracked separately.

## Reviewed SHA-256

```
7bb77789f41758ed9c3739593ec9fb3f2216c34abcb00e1bf13f5bd4ba63e82f  src/adapters/local-research.ts
afca88f0d745c229be7dcbf1fd3d17d6763d1b8ec44057dcd0daf06d3e0e3f4e  src/components/ResearchControls.tsx
2295d87989ef806217742f3a94fa3a1dbc60edad341bef2b0e85aa54bc7e3d2d  src/learner/research-study.ts
a31b15c8ee5dc35af3f315b5d1c62ac4e0902355f13c90573f2178b49b0654d9  src/learner/research-instrumentation.ts
6f4e393afebb300bcf4f6f277f720f52d3a2f641bebe15c1fa711f38dac6d91e  src/learner/ProductionEntry.tsx
9b60a7462fdf73b41ae8e901489c5b18b3562a81c1efe6e8047a3466a9c5186a  src/App.tsx
2e2f3f6be93dd9dde0671cbbc04c795ef5d06a20f6a1ea8ad3ecc515fae4037f  src/components/JourneyEditionSpark.tsx
0fbfba2b86796159652b5b66beb3d3b1bb5696f80db306a79abec5ac2ef600ed  tests/research-clock.test.ts
ccf95a53595a37856c65f46d1f1292713c3bf939b867787a6d078adda1f46307  tests/browser/research-local.spec.ts
12ba3afcf38bf159470959327443db2cec1101e02d4f188b2dbca0fa685abba3  tests/browser/validation-environment.spec.ts
48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33  src/domain/calendar.ts
427619580f9f06f962bad086851b4dbe1a74d08db6f9f045919ca02139c80acd  tools/pilot-metrics/calendar.mjs
84aaf871a404648afcb1c74b3880e66241b59c7c3d85026befae4e10f36a6927  tools/pilot-metrics/metrics-v2.mjs
42b67b14d5b248c9fd258cf2297464fae245a6ef491936e052c9c1ba23c70cfc  tools/pilot-metrics/reconcile.mjs
774b4d4625dd0a9b731c930a9d1cf25219fceb07612cd6fb430ff66944f66721  tests/pilot-metrics/reconcile.test.mjs
```
