# Portable MVP Architecture

> **Status:** Proposed implementation contract for the 12-week MVP. The selected runtime is a portable, local-first, static PWA intended for eventual Vercel hosting. The selected frontend stack is React + TypeScript + Vite; see [ADR-008](../architecture/ADR-008-frontend-toolchain.md). No Preview deployment is required and Production remains disabled pending a separate launch decision. There is no MVP application backend or database; the deployment boundary is in [ARCHITECTURE.md](../../ARCHITECTURE.md).

## 1. Architecture outcome

Ship one 30-edition learning pack as a static Vercel-hosted PWA that runs in a modern browser, can be installed, works through a network interruption, and preserves a learner's progress on that device. Versioned JSON content ships as static assets and is cached by pack version. Keep content and learning rules portable so a future client, storage system, or native shell can reuse the contracts without importing this UI or IndexedDB implementation.

```mermaid
flowchart LR
  C[Versioned content pack JSON] --> V[Schema + reference + editorial gate]
  V --> R[Content repository interface]
  R --> P[Puzzle runner + review scheduler]
  P --> UI[Responsive accessible PWA]
  UI --> D[Progress repository interface]
  D --> I[IndexedDB adapter]
  D --> X[Portable progress JSON export/import]
  UI --> E[Privacy-minimal event interface]
  E --> N[Local event log]
  N --> RX[Explicit consented research-events-v1.json export]
```

The product has five seams: **content pack**, **domain rules**, **presentation**, **persistence adapter**, **optional local research-event sink**. Research events stay on-device and are exported only after consent; they are not sent to an analytics service. A seam is accepted only if one implementation can be replaced without changing language rules or content IDs.

## 2. Domain boundaries and ownership

| Module | Owns | Must not own |
|---|---|---|
| Content catalog | Pack version, editions, targets, examples, Sparks, puzzle instances, provenance, release date | User progress or UI selection state |
| Puzzle runner | Template rendering contract, input normalization, answer evaluation, hint state, completion | Browser APIs, authoring policy, analytics identity |
| Review scheduler | Due-date calculation, algorithm version, deferral and outcome rules | Timezone guessing inside views or a required daily streak |
| Journey/presentation | Today, Archive, Puzzle, Feedback, Spark, Save, Review, recovery and accessibility state | Canonical content duplication or direct IndexedDB calls |
| Progress repository | Attempts, completion, saves, review events, export/import, migrations | Editorial source data or game copy |
| Content QA/release tooling | Schema validation, IDs/references, rights/review gate, pack manifest | Changing published history silently |
| Event port | Allowlisted product event shape | Raw answers, notes, learner identity, language-learning content |

## 3. Portable content model

Canonical content is UTF-8 JSON with a declared `schemaVersion`, `packId`, `packVersion`, `locale`, and `editionTimezone`. A learner profile stores a separate `reviewTimezone`, initially inherited from `editionTimezone`. YAML may be used by authors only if compiled to canonical JSON before validation and release. Every ID is globally unique within the product namespace and never derived from visible copy.

Content operations use repository artifacts, not a runtime CMS: generation and review skills live under `skills/`, review reports under `content/reviews/`, and acceptance evidence under `artifacts/`. These tool-agnostic instructions produce ordinary versioned JSON packs. Editorial/release workflow states are held in internal review/build metadata and are never rendered in the learner UI; the runtime consumes only the accepted pack data. A separate qualified-editor decision remains a public-beta gate and cannot be inferred from agent review or schema validation.

### Entity contract

| Entity | Required fields and relationships | Cardinality / integrity rule |
|---|---|---|
| Pack | `id`, `version`, `schemaVersion`, `editionTimezone`, `editionReleaseLocalTime`, `arcIds`, `editionIds` | One pack has four 7-edition Arcs plus two `synthesis` editions; `editionReleaseLocalTime` is fixed to `00:00` in `editionTimezone`; the release manifest fixes exact entity versions. |
| Arc | `id`, `title`, `sequence`, `editionIds` | Exactly four Arcs; each contains seven regular editions. Days 29–30 are synthesis editions and have `arcId: null`. |
| Edition | `id`, `releaseLocalDate`, `editionType`, `arcId?`, `puzzleInstanceId`, `sparkId`, `newTargetIds`, `reviewPromptIds` | Exactly 30 dated editions, each with one puzzle and Spark. Editions 01–28 each introduce five new targets and five first-transfer prompts. Synthesis Days 29–30 reuse targets and add no new target/prompt IDs. Only `daily` editions have an `arcId`. Edition date is immutable. |
| Target | `id`, `kind`, `forms`, `glosses`, `register`, `region`, `introducedByStepId`, `editorialReviewIds`, `evidenceLinkIds` | Exactly 140 unique primary target IDs; each is first introduced by one step and has one transfer prompt plus 2–3 linked linguistic records. Capstone steps may reference those target IDs again. |
| Linguistic record | `id`, `targetId`, `kind`, `locale`, `text`, `context`, `reviewIds` | An Example, accepted Variant, or UsageNote belongs to one target. Each target has 2–3 such records; the pack has 280–420 total, excluding target/source/rights/review metadata. |
| Puzzle template | `id`, `version`, `inputKind`, `normalizationPolicy`, `evaluationPolicy`, `a11yContract` | Four MVP templates; the 30-edition manifest assigns 7–8 editions to each and reports the per-template counts. Executable behavior is named by a stable supported template ID/version. |
| Puzzle instance | `id`, `editionId`, `templateRef`, `prompt`, `stepIds`, `targetIds`, `hintIds` | Exactly one per edition. Each of its five ordered steps names one primary target; target IDs may recur in capstones. Authoring and learning languages are explicit. |
| Step / option / answer variant | `Step(id, puzzleId, sequence, targetId, optionIds)`; `Option(id, stepId, labelRef, rationaleId)`; `AnswerVariant(id, stepId, normalizedValue, decision, reviewIds)` | Each step names exactly one target and has ordered options; accepted-answer and distractor variants are stable records with explicit rationale and review refs. |
| Spark | `id`, `editionId`, `body`, `highlightRefIds`, `evidenceLinkIds`, `editorialReviewIds` | Exactly one per edition. It has one or more stable highlight-ref IDs. A Spark may link targets from earlier editions; factual narrative claims use evidence-link IDs whose subject is this Spark. |
| HighlightRef | `id`, `sparkId`, `targetId`, `locale`, `startOffset`, `endOffset`, `bodyChecksum` | Each ref points to exactly one existing target and one exact body span. The stored Spark body is NFC-normalized Unicode encoded as UTF-8; offsets are zero-based Unicode scalar-value (code-point) indices with an exclusive end; `bodyChecksum` is SHA-256 over the exact NFC-normalized UTF-8 bytes. Reject non-NFC bodies and offsets outside scalar boundaries. Clients translate scalar indices to native text ranges without changing body text. Rewriting the body creates new content-version data and must revalidate or replace each ref. |
| Review prompt | `id`, `targetId`, `transferContext`, `answerModel`, `introducedByEditionId`, `editorialReviewIds` | Exactly one prompt per unique target: 140 total, five for each of Editions 01–28. No duplicate first-prompt for synthesis editions. Uses a distinct context and maps to one target. `review-08-01` is the prompt for `lex-bm-bungkus-001`. |
| Source record / evidence link | `SourceRecord(id, title, creatorAttribution, publisher?, canonicalUrl?, publishedAt?, accessDate, attributionText, usageMode, rightsRecordIds)`; `EvidenceLink(id, subjectType, subjectId, sourceId, claim, locator)` | Each link identifies exactly one subject type (`target`, `linguisticRecord`, `spark`, `step`, or `reviewPrompt`) and its matching stable subject ID, one source ID, and the specific claim/locator. Any subject with a factual/source-backed claim has one or more links; a source may support many links. Every source record names creator/attribution, citation details and usage mode; reused excerpts/media also link to an explicit rights decision. |
| Rights record | `id`, `subjectType`, `subjectId`, `licenseOrConsent`, `attribution`, `permittedUses`, `expiresAt?`, `revokedAt?`, `status` | The typed subject is exactly one `sourceRecord` or `contentAsset`; `subjectId` must resolve to that type. Rights are separate from factual citations and editorial decisions. Unknown, pending, expired or revoked rights block public use of that source material or asset. |
| Editorial review | `id`, `subjectType`, `subjectId`, `locale`, `reviewerQualification`, `decision`, `date`, `notes` | Review evidence is versioned and distinct from agent review or source citation. Required human/editorial approval is a separate release gate. |
| Content version | `id`, `packId`, `entityId`, `entityVersion`, `checksum` | Immutable release reference used by attempts, prompts and migration records; an ID alone is not historical content. |
| Review schedule (current projection) | `id`, `profileId`, `reviewPromptId`, `targetId`, `contentVersionId`, `promptSnapshot`, `stage`, `intervalDays`, `dueAt`, `deferUntil?`, `scheduledAt`, `lastEventId` | At most one active schedule per profile/target; derived from append-only review events. `scheduledAt` is the immutable UTC instant of its initial schedule-created event, retained across answer, defer and same-schedule prompt migration. `promptSnapshot` or immutable-version lookup keeps the due prompt portable after a pack-cache update. |
| Review event | `id`, `scheduleId`, `eventType`, `occurredAt`, `outcome?`, `answeredAt?`, `timezone`, `localDate`, `timezoneRulesVersion`, `reviewAlgorithmId`, `intervalDays?`, `dueAt?`, `migratedFrom?`, `reason?` | Schedule, answer, defer, migration and withdrawal are immutable events. `occurredAt` is the UTC event instant; due calculations can be replayed from their stored input and output, including the timezone-rules version used to resolve a wall time. |
| Profile | `id`, `reviewTimezone`, `lastObservedNowUtc`, `createdAt`, `exportVersion` | MVP has one local guest profile; timezone and monotonic clock state travel with its progress export/import. |
| Saved target | `id`, `profileId`, `targetId`, `contextRef`, `createdAt`, `contentVersionId` | References a stable target; never duplicates visible copy as a second language record. |
| Attempt | `id`, `profileId`, `stepId`, `contentVersionId`, `answerVariantId`, `outcome`, `answeredAt`, `snapshot`, `redactedAt?` | Snapshot preserves the historical prompt, options and feedback when rights permit. Redaction retains IDs/checksum/provenance and a reason but removes withdrawn text. |
| Content asset | `id`, `kind`, `mimeType`, `checksum`, `attribution`, `rightsRecordIds`, `transcriptId?` | Asset bytes are referenced by ID/checksum, not by a Figma-only or vendor storage path. Each reused asset resolves to a rights record with permitted-use and withdrawal status. Audio is optional and excluded until consent/rights/transcript gates pass. |

### Example content fragment

The versioned, deliberately small sample is [`content/packs/arc-00-portable-sample.v0.json`](../../content/packs/arc-00-portable-sample.v0.json). It uses the stable Day 08 fixture IDs and visible fixture copy as a **design-only example**, not as an approved or released content pack. It is incomplete: it includes one of the five Day 08 prompts and one target, and does not claim to satisfy the full pack cardinalities or production schema. The template identity remains unresolved and is therefore omitted; no template ID is inferred. The sample has no editorial/release status, reviewer or actor identity, workflow finding, or run identifier. The option keys `a`, `b`, and `c` are local choice keys, not canonical IDs.

The sample is separate from learner progress. A compact export envelope for progress is shown below as its own portable format example. It references stable content IDs and the exact design fixture version while remaining outside the pack file; it is not nested in, generated from, or projected into the learner content pack. `profile-local-01` and `attempt-local-01` are illustrative progress-record IDs. Neither example serializes agent/editorial/release workflow state, actor IDs, or run IDs.

```json
{
  "format": "bm-boleh-progress-export",
  "formatVersion": "0.1.0",
  "exportedAt": "2027-02-08T06:05:00Z",
  "profile": {
    "id": "profile-local-01",
    "reviewTimezone": "Asia/Kuala_Lumpur"
  },
  "attempts": [
    {
      "id": "attempt-local-01",
      "stepId": "edition-08-puzzle-01-step-01",
      "contentVersionId": "day08-concept-fixture-v1",
      "outcome": "correct",
      "answeredAt": "2027-02-08T06:00:00Z"
    }
  ]
}
```

This progress example is illustrative and intentionally tiny; it is not a validated schema fixture or evidence of a persisted learner record. Real export/import must include the history and profile fields required by the versioned progress contract, validate references, preview conflicts, and apply only after confirmation. Stable content references must resolve to an immutable version or an adequate historical snapshot. The content pack is a static read-only asset; progress is locally produced and stored separately.

Release, editorial-review, rights-decision, and agent-review workflow statuses belong to internal repository/build metadata, not learner content entities or content-pack JSON. The release manifest and projection gate are internal build inputs. They may record source, evidence, rights, qualified editorial review, agent-review evidence and release decisions. The learner-pack projection emits only the allowlisted learner content. Never serialize editorial or release workflow states, reviewer identities, findings, rights workflow status, or run IDs into learner content, learner progress, UI, DOM, or accessibility output. The sample and progress export below contain none of these internal fields.

## 4. Stable history and versioning

- Content versions are immutable after release. Fixes create a new `packVersion` or entity revision and a migration note.
- Each attempt stores stable IDs, exact content/template versions, chosen variant, and a minimal immutable snapshot of prompt/options/feedback. Export includes that snapshot unless a rights/privacy withdrawal requires redaction. A version ID without a retrievable immutable version or snapshot is insufficient for historical replay.
- The current content pack may replace its cache atomically; it need not retain every old pack binary. Progress export carries required snapshots and version checksums. A pending review is pinned to the exact still-approved prompt version that created it. After it is answered, the next schedule may use the latest eligible prompt version for that target.
- If a critical content correction or rights revocation invalidates a pending prompt, migration must be explicit: either point the schedule to a reviewed, rights-cleared replacement prompt for the same target, preserving `dueAt`, stage and a `migratedFrom` event, or withdraw it and record a reason. Withdrawn text is redacted from history/export; IDs, hashes and the reason remain. Never silently show obsolete or unlicensed copy.
- Removing an item changes its status to `retired`; it does not erase the target ID needed by history or exports.
- Import validates export format, checks IDs and schema, previews conflicts, and only then applies. Merge is by record ID and latest event timestamp with a conflict report; it never silently overwrites later progress.
- Schema migration functions are pure transformations with `fromVersion`, `toVersion`, deterministic output, and a retained source export until success is confirmed.

## 5. Time and review contract

Use an injected UTC clock and saved IANA `reviewTimezone`; never call device-local date APIs from a puzzle component. Store event instants and the resolved timezone/local date. Edition date and `dueAt` are distinct. The edition timezone defaults to `Asia/Kuala_Lumpur`; the learner may change their review timezone without changing issued edition dates. A `releaseLocalDate` becomes available at 00:00 inclusive in the pack's fixed `editionTimezone`. `Today` resolves the edition sequence from that pack-local date, independently from the profile's review timezone; the profile timezone controls review dates and their date/time display only. Before the first issue date, show a `not-yet-started` state with the first issue date and no future puzzle. The pack remains active through the Day 30 release until all 30 editions are complete. An edition is complete only after all five puzzle steps are completed and its Spark is opened. If Day 30 is complete but an older edition is not, keep the oldest-incomplete catch-up route available and do not show pack-complete. Released older editions remain available in Archive.

Review policy `review-v1` is calendar-date based, not elapsed-hours based. Let `D` be the local calendar date on which the completion or due answer is recorded in the saved review timezone. A newly created schedule starts at stage 0 with interval +1. Resolve the next due time to 05:00 on `D + intervalDays` in that zone: correct unhinted due answer advances stage 0→1 (+3), then stage 1→2 (+7), and stays at +7 thereafter; wrong or hinted answer resets to stage 0 (+1). Store the input UTC instant, `D`, timezone, prior and resulting stage, interval, algorithm, prompt/content version, and resulting absolute `dueAt`. For an ambiguous/nonexistent local 05:00 in a timezone with daylight-saving transitions, choose the earlier instant when duplicated and the first valid instant after 05:00 when skipped. Changing timezone preserves an existing absolute due instant; the next answer uses the newly saved timezone.

The following are deterministic `review-v1` expected-output vectors (Kuala Lumpur is UTC+08:00 and has no daylight-saving transition). They define the input and expected result before implementation; `REV-01` must later attach actual output from the scheduler implementation and test equivalent DST cases in a transition-observing IANA zone.

| Case | Input state and event | Expected persisted result |
|---|---|---|
| Initial completion | Target step completes at 2027-02-08 14:00 `Asia/Kuala_Lumpur` (`2027-02-08T06:00:00Z`); stage 0 | Stage 0, interval +1, due 2027-02-09 05:00 +08 (`2027-02-08T21:00:00Z`) |
| First correct return | Correct, unhinted answer at 2027-02-09 08:00 +08 (`2027-02-09T00:00:00Z`); prior stage 0 | Stage 1, interval +3, due 2027-02-12 05:00 +08 (`2027-02-11T21:00:00Z`) |
| Second correct return | Correct, unhinted answer at 2027-02-12 08:00 +08 (`2027-02-12T00:00:00Z`); prior stage 1 | Stage 2, interval +7, due 2027-02-19 05:00 +08 (`2027-02-18T21:00:00Z`) |
| Capped interval | Correct, unhinted answer at 2027-02-19 08:00 +08 (`2027-02-19T00:00:00Z`); prior stage 2 | Remain stage 2, interval +7, due 2027-02-26 05:00 +08 (`2027-02-25T21:00:00Z`) |
| Wrong answer reset | Wrong answer at 2027-02-26 08:00 +08 (`2027-02-26T00:00:00Z`); prior stage 2 | Reset stage 0, interval +1, due 2027-02-27 05:00 +08 (`2027-02-26T21:00:00Z`) |
| Hinted correct reset | Correct answer with a hint at 2027-02-26 08:00 +08; prior stage 2 | Same reset as wrong answer: stage 0, interval +1, due 2027-02-27 05:00 +08 (`2027-02-26T21:00:00Z`) |
| Partial edition | Only target 1 of five is completed on Day 08; remaining four steps are uncompleted | Schedule only target 1 at +1; create no review schedules for the four uncompleted steps |
| Defer before boundary | Due item deferred at 2027-02-09 19:59 +08 (`2027-02-09T11:59:00Z`) | `deferUntil` = 2027-02-09 20:00 +08 (`2027-02-09T12:00:00Z`); item is absent before that instant and due at/after it |
| Defer at boundary | Due item deferred at 2027-02-09 20:00 +08 (`2027-02-09T12:00:00Z`) | `deferUntil` = 2027-02-10 05:00 +08 (`2027-02-09T21:00:00Z`); item is absent before that instant and due at/after it |
| Timezone changes before due | Existing due instant is 2027-02-12 05:00 Kuala Lumpur (`2027-02-11T21:00:00Z`); profile changes to `Asia/Tokyo` before then | Preserve absolute `dueAt`; display equivalent 2027-02-12 06:00 Tokyo; `listDue` becomes true at the same UTC instant. The next answer uses Tokyo local date. |
| Edition sequence and review date use different zones | Day 09 releases at 2027-02-09 00:00 `Asia/Kuala_Lumpur` (`2027-02-08T16:00:00Z`); a prior Day 08 completion has `dueAt=2027-02-08T21:00:00Z`; profile `reviewTimezone=America/Los_Angeles` | Day 09 is available at 08:00 Los Angeles time on Feb 08. The review becomes due at 13:00 Los Angeles time on Feb 08. UI keeps `Day 09 / 30` as the pack edition label and labels the review deadline with the profile-local date/time and zone; it never calls the review date “Day 09.” |
| Backward device-clock edit | A schedule due at `2027-02-12T21:00:00Z` has been observed due; high-water is `2027-02-12T22:00:00Z`; device now moves back to `2027-02-11T22:00:00Z` | `effectiveNow` remains `2027-02-12T22:00:00Z`; the item stays due and no stored event is rewritten. |
| Forward device-clock jump | `lastObservedNowUtc=2027-02-17T12:00:00Z`, device reports `2027-02-18T22:00:00Z`, and `dueAt=2027-02-18T21:00:00Z` | `effectiveNow` is device time; item appears due early under the local clock policy. If the device later returns to `2027-02-17T12:00:00Z`, the high-water stays at `2027-02-18T22:00:00Z` and the item stays due. |
| Day 30 released, incomplete | Day 30 releases at 2027-03-02 00:00 `Asia/Kuala_Lumpur`; the learner has not completed its five steps or opened its Spark | Today continues to show Day 30 as the current edition and an oldest-incomplete route; do not show pack-complete. |
| Day 30 complete, older edition incomplete | All five Day 30 puzzle steps are completed and its Spark is opened on 2027-03-02; Day 14 is still incomplete | Keep the oldest-incomplete Day 14 catch-up route; do not show pack-complete. Previously due schedules remain. |
| Pack complete | All five puzzle steps and Sparks are completed for Editions 01–30; previously due schedules remain | Today switches to pack-complete, no Day 31, and the unchanged due queue/archive/saved routes remain available. |
| Prompt correction/withdrawal | Pending schedule points to version V1; a critical correction or rights withdrawal invalidates V1 | Either explicitly migrate to an eligible reviewed same-target V2 preserving `dueAt` and stage and recording `migratedFrom`, or withdraw with reason and redact text from history/export. |

If a timezone has an ambiguous local 05:00, resolve to the earlier instant; if 05:00 is skipped, choose the first valid instant after that wall time. Persist the timezone database/rule version used in a scheduler test report so the expected conversion remains reproducible.

Defer sets `deferUntil` to 20:00 on the current local date if the action is before 20:00, or 05:00 on the next local date at/after 20:00. Store the absolute instant; timezone changes do not recalculate it. Due status is based on an effective clock `max(deviceNowUtc, profile.lastObservedNowUtc)`. Persist that maximum as the new `lastObservedNowUtc` with progress and merge it using the later UTC instant on import. This prevents backward clock changes from hiding an item already observed as due. The device clock remains authoritative in this local-first MVP, so a forward clock jump may make work appear due early; the UI identifies the device date and recorded events are never rewritten.

`listDue` returns a schedule only when its effective deadline (`deferUntil` when present, otherwise `dueAt`) is at or before `effectiveNow`. A defer does not change `dueAt`, interval or stage. Once its deadline passes, the same item returns to the queue; it is not lost at midnight or after timezone change. The full queue is ordered by effective deadline ascending, then immutable `scheduledAt` ascending, then `reviewPromptId` in locale-independent ordinal ID order. Thus equal deadlines have a reproducible oldest-first order; locale collation or database iteration order must not affect it.

| Equal-deadline queue order | The five Day 08 target steps complete at 14:00, 14:01, 14:02, 14:03 and 14:04 on 2027-02-08 in `Asia/Kuala_Lumpur`; each schedules +1 for 2027-02-09 05:00 +08 (`2027-02-08T21:00:00Z`) | All five are due at the same instant. Sort by `effectiveDeadline`, then each schedule's original `scheduledAt`, then ordinal `reviewPromptId`; expected sequence is `review-08-01` through `review-08-05`, with `review-08-01` at position 1 of 5. |

Once all 30 editions have all five puzzle steps completed and their Sparks opened, `Today` shows pack completion, Archive/Saved routes, and due-review count. Until then, including after the Day 30 release date, the pack remains active and Today keeps Day 30 plus the oldest-incomplete catch-up route available. Review scheduling continues; there is no automatic restart or synthetic Day 31. No scheduling code may block new content while a pack is active. `Today` shows up to three oldest due items and a path to the full queue; archive/catch-up is independently navigable.

## 6. Progress and offline contract

The [portable progress format](../architecture/progress-export.md) links each published schema and records compatibility and checksum rules.

### Persistence port

```text
ProgressRepository
  readProfile() -> Profile | Empty
  stageAction(LocalAction) -> JournaledPending | MemoryOnlyPending
  commitAction(actionId) -> WriteOutcome
  retryAction(actionId) -> WriteOutcome
  recoverPendingActions() -> LocalAction[]
  recordAttempt(Attempt) -> WriteOutcome
  listDue(nowUtc) -> ReviewItem[]  # reads the saved profile reviewTimezone and lastObservedNowUtc
  deferReview(reviewId, nowUtc) -> WriteOutcome  # uses that same saved profile timezone
  saveTarget(targetId, contextRef) -> WriteOutcome
  export(formatVersion) -> PortableProgressFile
  validateImport(file) -> Preview | ValidationErrors
  applyImport(preview) -> ImportReport
```

`WriteOutcome = Persisted | JournaledPending | MemoryOnlyPending`; the UI can therefore distinguish a durable retry after reload from an unacknowledged action held only for the current session.

The UI receives explicit persistence outcomes. First write the action to the IndexedDB `pendingActions` journal; after that write is acknowledged, the pending action survives reload and can be retried. Commit progress changes and remove the journal entry atomically. A duplicate retry is idempotent using the action event UUID. If the journal write cannot be acknowledged, retain the action in memory for this session only, state that a reload/close may lose it, and offer an immediate retry; never label it recoverable after reload.

### IndexedDB MVP adapter

Use separate stores for `profile`, `attemptEvents`, `savedTargets`, `reviewEvents`, `pendingActions`, and `migrationMetadata`. A consented research run may additionally use `researchConsent` and `researchEvents`; these are separate from the learner's progress and `PortableProgressFile`, can be cleared locally, and `researchEvents` is populated only after an acknowledged `researchConsent` record exists. Content pack cache is separate from progress. Keep an in-memory fallback only for the current session, with an explicit warning that progress is not durable. No domain module imports IndexedDB directly.

### Offline behavior

The released content pack and its assets are cached as a versioned unit. The learner can read/play cached editions offline. A confirmed write persists locally offline; network is not needed. `pendingActions` is only a local write-recovery journal and never synchronizes to a server. Future cloud sync is out of scope. On an incomplete/corrupt cache, identify what is available and retain local progress.

## 7. Portability map

The two portable files have different producers, consumers, and source-of-truth rules:

```mermaid
flowchart LR
  A[Repository source + accepted internal release manifest] -->|allowlisted build projection| P[Versioned static content pack JSON]
  P -->|fetch/cache by pack version| CR[ContentRepository port]
  CR --> UI[Domain rules and learner UI]
  UI -->|progress events with stable content refs| PR[ProgressRepository port]
  PR -->|local persistence adapter| LS[(Device-local progress storage)]
  PR -->|explicit export| X[Standalone progress JSON]
  X -->|validate + preview + apply| PR
  LS -. never rewrites .-> P
```

| Boundary | Producer / source of truth | Consumer | Storage | Export/import | Future migration |
|---|---|---|---|---|---|
| Authoring graph → learner pack | Repository-owned source records and accepted internal release manifest; the deterministic allowlist projection produces the learner pack | Content validator, static build, then `ContentRepository` | Versioned JSON asset and browser cache keyed by pack/version; deployed as a static file | No learner-side content editing/import. Rebuild a new immutable pack version from accepted repository sources | Pure content-schema migration creates a new pack version; historical attempts keep their content version/snapshot and IDs |
| Pack → domain/UI | `ContentRepository` resolves stable IDs from the selected pack version | Puzzle runner, scheduler and presentation through domain ports | Pack cache is replaceable; domain/UI holds references and transient view state | Not exported as learner progress | Another client/renderer implements the same repository and domain contracts; browser APIs stay in the client adapter |
| Domain → learner progress | Progress events produced by local domain actions; learner progress is its own source of truth, separate from content | `ProgressRepository` and accessible UI state | MVP: device-local IndexedDB adapter; session-only memory fallback is reported as non-durable | Explicit `bm-boleh-progress-export` JSON export; import validates, previews conflicts, then applies; no automatic upload/sync | Versioned deterministic migration from `formatVersion` to a new version; preserve source export until successful apply |
| Repository port → device/provider | Port interfaces are defined by the application domain; adapters own concrete APIs | Content/progress domain services | Browser cache and IndexedDB are adapter choices only | Export format does not expose IndexedDB keys or provider-specific types | Replace with another browser store, file, SQLite or future sync adapter without changing IDs or export meaning; backend/cloud sync is outside this MVP |
| Optional research events | Allowlisted local event port after explicit research consent | Local research-event store and explicit research export | Separate local store, not learner progress | Distinct consented research export | New sink requires privacy and scope review; do not add raw answers, notes, learner identity, learning text or workflow metadata |

No browser, IndexedDB, Cache API, service-worker, Figma, hosting-provider, or future vendor database type enters either canonical JSON contract. Those APIs live behind replaceable adapters. There is no application backend or database in this MVP.

| Portability dimension | Contract now | Future replacement path |
|---|---|---|
| Content | Canonical JSON, schema, stable IDs, provenance | CMS or API exports the same pack format; add schema migration. |
| Game logic | Pure evaluation/scheduling functions and template IDs | Another browser/native client runs the same contract or conformance vectors. |
| UI | Semantic states and design tokens; no Figma plugin runtime dependency | Rebuild components in another framework while preserving state/accessibility behavior. |
| Storage | Repository interface plus versioned JSON | Add SQLite/cloud adapter; keep export format independent of vendor database. |
| Time | UTC instants + IANA timezone + local edition date | Server scheduling can reuse recorded timezone and algorithm ID. |
| Locale | UI strings separate from Malay content; BCP 47 locale tags | Add UI locale packs without changing target IDs or learning content. |
| Media | Asset ID, MIME type, checksum, rights, transcript, attribution | Replace CDN/storage path without changing story/puzzle references. |
| Research events | Allowlisted event schema; local-only until a participant explicitly exports after consent | Replace the sink only after a privacy and scope review; do not leak raw answers, notes, identifiers, or learning text. |
| Visual source | Repository token values, editable source and state/interaction specifications | Rebuild from versioned files and reproduce browser captures without a Figma account. |
| Deployment | Static web artifact, manifest/service worker, versioned content assets; Vercel is the selected host | Host the same artifact on another static/PWA-capable provider; no proprietary server functions or database in core. |

## 8. Accessibility and rendering boundaries

Every template maps to native semantic controls and supports keyboard-only completion. Text feedback is announced in a live region without moving focus unexpectedly. Layout behavior is specified at 320, 390, 768, and 1440 CSS pixels; browser zoom to 200% must not hide the primary task. The contrast target is [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/): text meets Success Criterion 1.4.3 at 4.5:1, except large text (at least 24 CSS px regular or 18.66 CSS px bold) at 3:1; meaningful UI component/state indicators and graphics meet Success Criterion 1.4.11 at 3:1 against adjacent colors. Evaluate applicable WCAG exceptions as written, use unrounded calculated ratios from rendered CSS color pairs, and report each state/color pair; a screenshot alone is insufficient. Hit targets are at least 44×44 CSS px where practical; reduced-motion removes nonessential motion without removing status cues. UI strings are externalized and must not be concatenated into grammar-sensitive Malay examples.

## 9. Proposed technology-neutral decisions (ADRs)

| ID | Decision | Reason | Revisit trigger |
|---|---|---|---|
| ADR-001 | PWA first; no native wrapper in MVP. | Fits text-first loop and keeps release surface small. | Evidence shows app-store distribution or native API is required. |
| ADR-002 | Local-first guest profile; no account/cloud sync. | Makes privacy and offline behavior tractable in 12 weeks. | Multi-device demand is validated and sync conflict rules are funded. |
| ADR-003 | JSON content pack with schema and stable IDs. | Portable, diffable, reviewable, vendor neutral. | Authoring evidence shows files block content QA/throughput. |
| ADR-004 | Four fixed MVP template IDs; no runtime generated puzzles. | Bounds answer quality and lets content be reviewed. | A new learning objective cannot be represented without a new template. |
| ADR-005 | Versioned export/import is the portability and recovery path. | Avoids account dependency while protecting user-owned progress. | Pilot shows users need secure multi-device sync. |
| ADR-006 | `Asia/Kuala_Lumpur` provisional edition/review timezone; persist UTC plus IANA zone. | Concrete date behavior with an explicit replaceable policy. | Research or audience data supports another default. |
| ADR-007 | Static client-side PWA hosted on Vercel; no Railway backend/database in the MVP. Content is versioned JSON; guest progress stays in IndexedDB and moves through JSON export/import. | Avoids accounts, sync conflicts, server secrets, and unnecessary runtime services while preserving offline use and portability. | Validated need for server-owned data, accounts, cloud sync, or collaborative content publishing; requires a scope and privacy review. |

## Related plans

- [MVP charter](00-mvp-charter.md)
- [12-week roadmap](02-12-week-roadmap.md)
- [Task backlog](03-task-backlog.md)
- [UI alternatives and relationship model](../design/MVP_GAME_UI_CONCEPTS.md)
