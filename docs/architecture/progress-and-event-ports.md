# Progress and local research event ports

ARC-04 defines domain contracts for the guest, local-first MVP. The application has no required server, database service, account, analytics SDK or upload path. Storage adapters may use IndexedDB on the web or another local store elsewhere. Browser objects, transactions, vendor SDK types and transport types stay inside adapters.

## Progress port

The following is technology-neutral pseudocode. IDs are opaque stable strings, instants are UTC ISO 8601 strings, zones are IANA names and local dates are ISO calendar dates. `LocalAction` has a unique action UUID, profile ID, action kind, immutable domain payload and occurrence time. Reuse the same UUID and payload for every retry. A reused ID with different payload is a conflict.

```text
WriteOutcome =
  Persisted(actionId, receipt)
  | JournaledPending(actionId, reason)
  | MemoryOnlyPending(actionId, reason)

ProgressRepository
  readProfile() -> Profile | Empty
  stageAction(action: LocalAction) -> JournaledPending | MemoryOnlyPending | Persisted
  commitAction(actionId) -> WriteOutcome
  retryAction(actionId) -> WriteOutcome
  recoverPendingActions() -> LocalAction[]
  recordAttempt(actionId, attempt) -> WriteOutcome
  saveTarget(actionId, targetId, contextRef) -> WriteOutcome
  deferReview(actionId, reviewId, nowUtc) -> WriteOutcome
  listDue(nowUtc) -> ReviewItem[]
  export(formatVersion) -> PortableProgressFile | ExportError
  validateImport(file) -> ImportPreview | ValidationErrors
  applyImport(preview) -> ImportReport | ImportError
```

Convenience writes stage and commit the same action; they return the resulting outcome. Import validates and previews before an explicit apply, with idempotent ID-based merge and conflict reporting. Reject unsupported versions and conflicting IDs without silently replacing data. Export is a user-requested portable progress snapshot, with the versioned envelope defined in the [portability map](../planning/01-portable-architecture.md). It excludes the journal, consent and research events. Pending work must be disclosed before export and excluded until committed. Export failures are surfaced.

### Journal and acknowledgement

1. Write the full action to the local `pendingActions` journal and await durable acknowledgement. Only then may the UI say the action can be recovered after reload.
2. In one local atomic commit, apply the domain changes, store the action ID and payload fingerprint as a receipt, and remove the journal entry. Report `Persisted` only after acknowledgement. If this commit fails or its acknowledgement is lost, retain the journal and retry by ID. An already committed matching receipt returns `Persisted` without duplicating effects.
3. If journal acknowledgement fails, retain the action in session memory and return `MemoryOnlyPending`. Warn that reload or close may lose it and offer immediate retry. If acknowledgement is uncertain, reconcile by ID before retrying; do not claim durability until confirmed. A failed retry retains the strongest confirmed state. Expose failures and pending status to the UI.
4. On startup, recover acknowledged journal entries and retry them. Keep failed entries for a later explicit retry. Serialize or transactionally guard concurrent commits for the same ID. Memory-only actions cannot be recovered on reload. No journal entry is a sync queue.

Example transitions

| Input | Result |
| --- | --- |
| Stage A acknowledged, commit acknowledged | `Persisted(A)`; receipt and effects exist, journal entry removed. |
| Stage B acknowledged, commit fails | `JournaledPending(B)`; reload recovers B and retries it. A duplicate retry produces one effect. |
| Stage C cannot be acknowledged | `MemoryOnlyPending(C)`; warn of possible loss on close. Retry can later journal and commit C. |
| Commit A succeeds but reply is lost | Retry A checks the receipt and returns `Persisted(A)` without a second attempt. |

`listDue` uses the saved profile review timezone and high-water `lastObservedNowUtc`. Compare the effective deadline (`deferUntil` if present, otherwise `dueAt`) inclusively against `max(nowUtc, lastObservedNowUtc)`. Persist the high-water value with progress; never rewrite event instants after clock or zone changes. Schedule calculations use local calendar dates in the profile zone and the [review-v1 contract](review-v1.md). Existing UTC deadlines remain fixed when the zone changes. A forward device-clock jump can make items due early.

## Optional local research port

`EventSink` accepts typed events only. There is no generic property bag. The caller supplies domain facts; the local adapter validates the exact allowlist and rejects unknown fields. Consent is separate from progress and cannot be inferred from use of the app.

```text
EventSink
  grantConsent(studyPseudonym, consentVersion, occurredAt) -> ConsentOutcome
  record(event: ResearchEvent) -> Recorded | NotConsented | LocalWriteFailed
  exportResearch() -> ResearchEventsV1 | ExportError
  revokeConsent(occurredAt) -> Revoked | LocalDeletionFailed
  deleteResearch() -> Deleted | LocalDeletionFailed
```

The study-assigned pseudonym is an opaque random code with no name, email or account identifier. Local consent records include pseudonym, consent version, consent time and state, plus revocation time when applicable. Start capture only after an affirmative consent record is durably acknowledged. Declining leaves the complete learning experience available. Consent failure leaves capture off.

Revocation immediately locks capture and export in all active contexts. Durably mark the consent epoch revoked before deleting its events. A revoked or deletion-pending epoch stays locked across restart, including after failed deletion. Retry cleanup and report failure. Delete events and retain only the minimal revocation/cleanup marker needed to prevent reuse. A fresh consent epoch requires explicit consent and successful cleanup of the previous epoch before capture or export; old events never become eligible again.

If the revocation marker cannot be durably acknowledged, keep the current context locked and report that deletion is incomplete. On every cold start research is locked and existing data is quarantined. Explain the prior epoch and offer an explicit choice to reauthorize its retention and use or discard it. A stored active marker alone never enables capture or export. Reauthorization must explicitly cover the existing data and current consent version. Atomically recheck the epoch, consent version and revocation/deletion markers across contexts before unlocking. A durable revoked or deletion-pending marker forbids reuse even with new consent. Never restore revoked data. If cleanup fails, remain locked and offer retry. If the participant discards, complete cleanup before offering a fresh epoch. If they decline reauthorization, keep data locked and offer deletion.

A failed durable revocation cannot be inferred from an active marker after restart. Explain that retained data may include an earlier interrupted withdrawal and offer discard as the default. Do not silently resume or export. Reconfirmation can introduce selection bias and missing follow-up; report unavailable metrics when consent or observation is insufficient. Coordinate epoch checks across contexts before every write and export. Explicit deletion follows the same lock and cleanup rules and does not affect progress.
### `research-events-v1.json`

This separate export has `format: "bm-boleh-research-events"`, `formatVersion: "1.0.0"`, `studyPseudonym`, the active consent version/time, `exportedAt` and `events`. Only active consent allows export. A revoked or missing consent cannot export. Each event has exactly `eventId`, `sessionId`, `type`, `occurredAt` (UTC), `timezone` (IANA) and `localDate` derived from that instant in that zone. The envelope supplies the pseudonym once. Event IDs support deduplication. No answers, free text, notes, learning text, direct identifiers, device IDs, URLs or arbitrary metadata are permitted.

| Type | Additional allowed fields |
| --- | --- |
| `session-start` | `startKind` = `initial` or `subsequent` |
| `activation` | none |
| `edition-start`, `edition-complete`, `spark-open` | `editionId` |
| `hint` | `stepId`, `hintLevel` (1 or 2) |
| `save` | `targetId` |
| `delayed-transfer` | `reviewPromptId`, `stage`, `action` = `offered`, `answered`, `deferred` or `skipped`; `outcome` = `acceptable` or `incorrect` only when answered |

Example research file with synthetic values

```json
{
  "format": "bm-boleh-research-events",
  "formatVersion": "1.0.0",
  "studyPseudonym": "study-example-7",
  "consentVersion": "pilot-v1",
  "consentedAt": "2027-02-08T05:59:00Z",
  "exportedAt": "2027-02-10T02:00:00Z",
  "events": [
    {
      "eventId": "event-001",
      "sessionId": "session-001",
      "type": "session-start",
      "occurredAt": "2027-02-08T06:00:00Z",
      "timezone": "Asia/Kuala_Lumpur",
      "localDate": "2027-02-08",
      "startKind": "initial"
    },
    {
      "eventId": "event-002",
      "sessionId": "session-001",
      "type": "activation",
      "occurredAt": "2027-02-08T06:15:00Z",
      "timezone": "Asia/Kuala_Lumpur",
      "localDate": "2027-02-08"
    },
    {
      "eventId": "event-003",
      "sessionId": "session-002",
      "type": "session-start",
      "occurredAt": "2027-02-10T01:00:00Z",
      "timezone": "Asia/Kuala_Lumpur",
      "localDate": "2027-02-10",
      "startKind": "subsequent"
    }
  ]
}
```

IDs are stable content references, never displayed text. Record activation once when the first edition is completed and its Spark opened within 24 hours of first app open. The first-open anchor is available only if consent was acknowledged before that open and the initial session start was recorded. If consent follows the first open or the anchor is unavailable, mark activation timing unavailable for this epoch and exclude it from activation/D7 denominators. Do not reconstruct or backfill pre-consent events. First open after consent starts the initial session; a later foreground interaction after at least 30 minutes without foreground interaction starts a subsequent session with a new session ID. A reload within that interval retains the session ID. Persist the session boundary state locally, only after consent. No synthetic sessions are created while idle.

For D7, take the activation event's timezone and local calendar date as the anchor. Count a distinct subsequent session-start whose instant, converted into that same zone, falls on dates activation +2 through +7 inclusive. A zone change does not change the anchor. The denominator is activated participants with a full seven-day observation window; report censored participants separately. Example: activation on 2027-02-08 in Asia/Kuala_Lumpur yields 2027-02-10 through 2027-02-15 inclusive. A session on Feb 09 is excluded. Device clock and missing exports limit interpretation. For delayed transfer, record the schedule stage at the time of the action. In review-v1 stage 2 is the +3-local-date interval following a correct unhinted stage-1 answer. Report offered, eligible and attempted stage-2 reviews separately, with deferred/skipped counts and the rubric. Require outcome only for answered actions and reject it for all others. See [review-v1](review-v1.md) at commit `f06f98c09303ceb1b7604114a5c4f28461a55efa`, blob `5e725c412b4c154f6739ba535dd1fa2ebc44823b`. No consented exports or observations means the metric is unavailable.

### Export, deletion and retention

Research export requires an explicit participant action and confirmation of what will be included. It produces only the research file. Progress export is separate. Neither operation sends data. Explain local storage, purpose, study retention deadline and withdrawal limits before consent. External study recipients may retain exported data only for the consented purpose and stated period, with access restricted and deletion of copies at expiry or withdrawal under the study's disclosed procedure. Record that policy and withdrawal route in the study consent material before recruitment. Local deletion cannot recall an already exported copy; explain this and the external deletion route. Do not retain or export research data without an approved study retention plan.

## Network and handoff checks

The data-flow boundary is `domain → local EventSink → local research store`, with a separate user-initiated `local store → export file` path. Neither path has a network destination. The port exposes no send, sync, upload or remote destination. The adapter writes local storage or returns a file to the explicit export caller. Neither event recording nor recovery calls a network client. Static content retrieval is independent of progress and research. A future remote sink requires a new privacy and scope review. Adapter tests should deny network access while exercising consent, writes, retry, export and deletion, and assert zero outbound requests attributable to these paths.

A replacement adapter must preserve the outcome semantics, atomic receipt/journal behavior, exact event validation, consent gate and portable file separation. Test acknowledged journal recovery, lost commit acknowledgement, memory-only loss, withdrawal and failed deletion, cross-zone D7 boundaries and offline operation. This document specifies behavior; it does not claim an implemented adapter or actual participant consent.
