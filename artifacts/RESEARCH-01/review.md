# RESEARCH-01 independent review

Reviewer: /root/research_event_review. Reviewed commit `d89c600631bdde25097a6d9572b96d07ea239929` for Issue #243. Scope includes consent, persistence, export, withdrawal, event timing and learner integration. Findings remain open pending author fixes and independent recheck.

| ID | Severity | Evidence and disposition |
| --- | --- | --- |
| R01-E1 | S2 | Open. `src/App.tsx:248,312–314` emits Spark-open on navigation before `JourneyEditionSpark` loads or `SparkReading` resolves its view. A failed load can produce activation. Move the event to a confirmed Spark opening and test unavailable content. |
| R01-E2 | S2 | Open. `src/App.tsx:240` emits edition-start at selection before content loads, while direct or resumed puzzle navigation bypasses selection. `local-research.ts` then cannot establish firstEdition on a valid direct journey, so activation is lost. Record confirmed entry and completion, with direct-link, resume and failed-load tests. |
| R01-E3 | S2 | Open. `local-research.ts:grantConsent` only creates the initial session when firstOpen is true; late consent and cold reauthorization do not start or update a session. `research-instrumentation.ts:observeResearchInteractions` only listens for pointer/key events. The first app open after consent and subsequent open after 30 minutes can be missed or timed at a later interaction, affecting D7. Record the authorized open at the appropriate boundary and test idle reload, reauthorization and 30-minute boundaries. |

Verified source behavior: separate IndexedDB, allowlisted event fields and local date validation, explicit local export, no research network destination, epoch checks in read/write transactions, durable revocation before cleanup, and quarantine on cold start. The approved study plan is unset, so production collection is disabled. Existing browser tests exercise the adapter directly and do not establish the configured learner journey or assistive-technology behavior. No actual study approval is inferred.

Checks independently run using the existing matching dependency installation: `vitest run tests/research-events.test.ts` passed (2 tests), `tsc -b --pretty false` passed. Browser checks were not independently run to avoid shared ports. Recheck findings against the exact fix revision before acceptance.
