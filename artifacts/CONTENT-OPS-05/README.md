# CONTENT-OPS-05 — public batch handoff

Issue #240 adds a v1.3 coordinator alongside the unchanged legacy workflow. The
[contract](../../tools/content-operations/public-v1.3-contract.json) pins accepted
schema, skills and validation code. Update pins only after independent acceptance
of the replacement revisions. No actual lessons or approvals are supplied here.

## Portable procedure

Read the issue and verify its dependencies before dispatch. Dispatch the author
skill for the bounded scope, then dispatch a distinct reviewer against the exact
content bytes. Preserve the initial artifacts. Route findings to the author and
redispatch a distinct reviewer for the revised bytes. Retain both reports and
record independent rechecks. Never sign for another actor. If a runner cannot
dispatch distinct actors, stop. Use the runtime's actual dispatch identifiers and
record `not-exposed-by-runtime` only for unavailable run IDs.

The CLI accepts a repository-relative JSON run record.

```sh
node tools/content-operations/public-v1.3.mjs <run-record.json>
node --test tests/content-operations/public-v1.3.test.mjs
```

The record contains `version` (1.3.0), `issue` (pin to JSON with URL and body),
`backlogId`, `scope`, `dependencies` (contract pins), `events` (pins to event
JSON), `content`, `report`, `authorHandoff`, `languageEvidence`, `gate`,
`status` and an optional `projection`. A pin contains a repository-relative
`path` and SHA-256 `sha256`; dependency pins also carry the accepted Git
`revision`. Events contain `stage`, `scope`, `actorId`, `roleId`, `dispatchId`, `runId`,
`dispatchEvidence` (pin to JSON with those four identity fields, `scope` and
`evidenceSource`), and pinned `inputs` and `outputs`. Review events also carry
`reviewedHash`. Fix events carry `findingIds`. The author or fix outputs must include the final author handoff, the review or
recheck inputs must include it, and the reviewer or rechecker outputs must include
the language evidence. All event scopes and the handoff scope must match the
record scope. Use author/review or
author/review/fix/recheck in order. The reviewer report follows the existing
review-report schema and all five required lenses. Findings preserve severity,
evidence, disposition and independent recheck references.

The author handoff records `contentSha256`, `actorId`, `sourceIssue`,
`schemaVersion`, `scope` and `sources`. Each source entry contains `sourceId`,
`rightsRecordIds`, `evidenceLinkIds`, `attribution` and `claimLimits`. The pack
retains source citations, claim mappings, rights status and permitted uses.
Language evidence records `contentSha256`, `status` (supported or unverified)
and `evidenceReference`. Record support only for the actual bounded usage
claims, including uncertainty and register limits in the review evidence.
Unverified language blocks projection. The gate JSON contains the computed
`status` and `codes`. The CLI exits 0 for internal eligibility, 2 for a recorded
block, and 1 for invalid or stale handoffs. Only a passing gate permits a clean
projection. Preserve blocked evidence for correction.

## Limits

The tests simulate actors, dispatches, rights and language support solely to
exercise the validator. They establish no actual approval. The coordinator must
verify dispatch provenance and the reviewer's independence against runner
records. Hashes and recorded assertions cannot establish actual review, Malay
accuracy, legal rights or learner comprehension. Qualified Malay-editor review,
rights clearance and real learner validation remain separate public-beta gates.
Internal eligibility and merge never authorize release. Keep handoffs, workflow
states and answer routes outside learner assets, storage, DOM and accessibility
trees.

## Producing a candidate projection

After the complete review and language/rights gate has passed, use
`projectLearnerPack` from `scripts/public-contract-v1.3.mjs` on the exact
pinned content bytes and write its JSON result to the candidate projection
path. Pin that file in the run record and run the validator again. The
validator recomputes and compares the projection. A blocked run must omit the
projection. A projection is an internal candidate artifact and grants no
public release authorization.
