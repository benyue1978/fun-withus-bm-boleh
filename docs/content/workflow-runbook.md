# Content operations runbook

## Runner interface

The [runner contract](../../artifacts/CONTENT-OPS-04/runner-contract.json) lists required capabilities and accepted dependency pins. A runner must read repository files, dispatch two distinct agents, return their actual actor and dispatch IDs, expose run IDs when available, write bounded artifacts and run local commands. Record `not-exposed-by-runtime` when the runner does not expose a run ID. Never manufacture one. A runner without independent dispatch stops the batch.

The coordinator owns the Issue, dependency validation and evidence index. The author owns content and fixes. The reviewer owns findings and rechecks. The release evaluator owns deterministic checks. One agent can perform author and fix, but the reviewer and rechecker must be distinct from the author. Record actual dispatch evidence in repository JSON. The coordinator cannot sign on another actor's behalf.

## 1. Intake

Read the GitHub Issue body. Capture its URL, canonical backlog ID, bounded edition/target/step scope, output paths, source and rights constraints, required reviewer and evidence paths. Pin the Issue snapshot and accepted dependency artifacts by path, SHA-256 and revision. Check the [author skill](../../skills/bm-boleh-content-author/SKILL.md), [review skill](../../skills/bm-boleh-content-review/SKILL.md) and [gate](../../tools/content-release/gate.mjs). Verify that the accepted artifact bytes are available. An Issue marked closed is insufficient.

Create a run record with the contract hash, capabilities, source Issue, dependencies and bounded output. Validate it before dispatch.

```sh
node tools/content-operations/coordinate.mjs artifacts/CONTENT-OPS-04/agent-run-record.json --intake
```

The dependency revision list is a recorded acceptance binding. CI compares it to the checked-in contract and verifies current bytes. The coordinator must establish the provenance of the accepted revisions when updating the contract.

## 2. Author

Dispatch the author skill with the validated Issue, exact dependency pins, bounded scope and allowed output paths. Require a reproducible packet with source citations, claim limits, rights and uncertainty. Capture the actual actor, role, dispatch and available run IDs. Write an event JSON with `stage`, `actorId`, `roleId`, `dispatchId`, `runId`, `inputs` and `outputs`. Inputs and outputs are arrays of repository-relative `{path, sha256}` pins. Preserve earlier versions.

## 3. Review

Dispatch a different agent using the review skill against the exact author output. Record the same event fields plus `reviewedHash`, all five `lenses` and `findings`. Each finding records its ID, severity, evidence and disposition. Inspect static relationships, time and release state, journey and recovery, portable process, and accessibility limits. Do not mark agent review as qualified Malay approval.

## 4. Fix and recheck

Send findings to the author. Record a fix event with the original input, changed output and `findingIds`. Re-dispatch an independent reviewer with the revised bytes. Record the recheck's `reviewedHash`, lenses and findings with `disposition: verified` and a `fixReference` for each resolved finding. Keep original and revised hashes. Repeat the loop if fixes fail; retain unresolved S1/S2 as blocked. Never accept author self-approval.

The reference coordinator validates one fix/recheck cycle. For additional cycles retain all prior events as evidence and start a new linked run record against the latest revision. A missing reviewer, missing source, unresolved rights or language uncertainty blocks candidate use.

## 5. Gate and handoff

Run structural audit and the eligibility gate with the reviewed pack and report. The release bindings must pin accepted revisions. Keep the report and projection separate.

```sh
pnpm content-audit
pnpm content-audit -- --release-report <report.json> --release-bindings <bindings.json> --write-projection <projection.json>
node --test tests/content-release/gate.test.mjs
node tools/content-operations/coordinate.mjs <run-record.json>
```

A blocked gate exits 2 and writes no projection. Record the actual result and blockers in the candidate manifest. A passing internal gate can yield `release-eligible`. The run record links the source Issue, PR, dependency artifacts, dispatch evidence, test report and candidate manifest. CI repeats deterministic checks only and never launches agents or requires model credentials.

## 6. Reference replay

[CONTENT-OPS-04 evidence](../../artifacts/CONTENT-OPS-04/README.md) replays the existing #5 Day 08 fixture. The source claims and rights remain unresolved. The positive release vector is a separate synthetic gate fixture and is clearly identified in the evidence. Its projection is a test artifact and must not be integrated as approved learner content.

```sh
node tools/content-operations/replay-evidence.mjs artifacts/CONTENT-OPS-04/fixture/packet.json
node tools/content-operations/gate-evidence.mjs
node --test tests/content-operations/*.test.mjs
```

## Boundaries

Keep workflow states, IDs, reports, rights and answer routes in repository evidence. The learner projection contains only allowlisted content. A merge never marks content `released` or deploys it. Public beta requires qualified Malay-editor review, rights clearance and real learner validation. Hash checks cannot establish actual agent independence, review performance, language truth or legal rights.
