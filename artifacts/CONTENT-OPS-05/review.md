# Independent review

Reviewed revision 4f3f95fe07f531bbbfb324be83fb09e0c085ed74 for Issue #240.

## OPS05-R1 — S2 — Open

In tools/content-operations/public-v1.3.mjs, authorHandoff and languageEvidence are read as free-standing pins after event validation. Neither must appear in dispatch outputs or reviewed inputs. handoff.scope is checked only for nonemptiness and never compared with record.scope. A replacement handoff can claim a different bounded scope without changing the reviewed dispatch record. Bind scope and evidence to the relevant actor handoffs and add a negative test. Independent recheck required after fix.

## Other checks

The event chain binds content bytes, report identity, dispatch identity fields and distinct author/reviewer actors. The gate checks the five lenses, rights and graph audit; actual identity, language and rights remain externally verified. The legacy workflow remains present. The contract pins accepted dependency hashes and revisions. Synthetic tests passed with node --test tests/content-operations/public-v1.3.test.mjs (4 passed). No real review or clearance is established by these tests.

## Independent recheck of 397876addb729bea9b68742507940c57e6efe8fd

### OPS05-R1 — S2 — Open, partial fix

The new handoff and language pins are checked against event inputs/outputs and scopes against the record. The dispatch evidence JSON still binds only actor, dispatch, role and run IDs, leaving scope outside the dispatch evidence. A synthetic substitution changed record scope, handoff scope and its hash, and both event scopes and handoff references while leaving dispatch evidence unchanged. The validator accepted it. The same dispatch can therefore be presented with a different scope. Bind scope to dispatch evidence and verify it against the event and record; add a negative test for coordinated substitution. Independent recheck remains required.

The five public-v1.3 tests passed with `node --test tests/content-operations/public-v1.3.test.mjs`. A temporary synthetic test asserting acceptance of coordinated scope substitution also passed. The temporary test was removed. These checks establish recorded structure only.

## Independent recheck of a3030f193cc6be7fa54f433ad08f05336d27df7d

### OPS05-R1 — S2 — Verified resolved

The validator compares each pinned dispatch evidence scope to the record scope and each event scope to the record scope. The author handoff scope is also checked. The coordinated substitution test changes the record, handoff and event scopes and references while retaining dispatch evidence, and now rejects with DISPATCH-BINDING. Handoff and language evidence remain bound to actor inputs and outputs. Dispatch evidence authenticity and actual actor independence still require coordinator verification; hashes alone cannot authenticate rewritten evidence.

Verification: `node --test tests/content-operations/public-v1.3.test.mjs` passed, 6 tests, 0 failures. This verifies recorded structure, not semantic or rights clearance.
