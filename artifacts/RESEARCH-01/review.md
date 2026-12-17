# RESEARCH-01 independent review

Reviewer: /root/research_event_review. Reviewed commit `d89c600631bdde25097a6d9572b96d07ea239929` for Issue #243. Scope includes consent, persistence, export, withdrawal, event timing and learner integration. Findings remain open pending author fixes and independent recheck.

| ID | Severity | Evidence and disposition |
| --- | --- | --- |
| R01-E1 | S2 | Open. `src/App.tsx:248,312–314` emits Spark-open on navigation before `JourneyEditionSpark` loads or `SparkReading` resolves its view. A failed load can produce activation. Move the event to a confirmed Spark opening and test unavailable content. |
| R01-E2 | S2 | Open. `src/App.tsx:240` emits edition-start at selection before content loads, while direct or resumed puzzle navigation bypasses selection. `local-research.ts` then cannot establish firstEdition on a valid direct journey, so activation is lost. Record confirmed entry and completion, with direct-link, resume and failed-load tests. |
| R01-E3 | S2 | Open. `local-research.ts:grantConsent` only creates the initial session when firstOpen is true; late consent and cold reauthorization do not start or update a session. `research-instrumentation.ts:observeResearchInteractions` only listens for pointer/key events. The first app open after consent and subsequent open after 30 minutes can be missed or timed at a later interaction, affecting D7. Record the authorized open at the appropriate boundary and test idle reload, reauthorization and 30-minute boundaries. |

Verified source behavior: separate IndexedDB, allowlisted event fields and local date validation, explicit local export, no research network destination, epoch checks in read/write transactions, durable revocation before cleanup, and quarantine on cold start. The approved study plan is unset, so production collection is disabled. Existing browser tests exercise the adapter directly and do not establish the configured learner journey or assistive-technology behavior. No actual study approval is inferred.

Checks independently run using the existing matching dependency installation: `vitest run tests/research-events.test.ts` passed (2 tests), `tsc -b --pretty false` passed. Browser checks were not independently run to avoid shared ports. Recheck findings against the exact fix revision before acceptance.

## Independent recheck of fixes

Reviewer: /root/game_synthesis_author. Reviewed revision `22c877dd996eb6f68a6269debe4cadcc7554dd31`.

| ID | Severity | Recheck and disposition |
| --- | --- | --- |
| R01-E1 | S2 | Resolved. SparkReading calls onOpened only with a resolved view; the callback records after store.open succeeds. The transition test checks failure produces no event. |
| R01-E2 | S2 | Resolved. Edition entry follows bundle and progress loading, including resumed sessions. Final continuation records completion. The entry tests cover failed, direct and resumed loads. |
| R01-E3 | S2 | Resolved. Mount checks the authorized interaction boundary and consent/reauthorization calls interaction after grant. The browser test checks initial and subsequent sessions across an idle interval. First-open anchoring remains separately restricted. |

Independently ran the two new Vitest files (2 tests), TypeScript, and both research browser tests with an isolated temporary Vite configuration on port 4294. All passed. The configured study journey and manual assistive-technology review remain outstanding. No study approval is inferred.
