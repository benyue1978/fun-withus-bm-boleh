# BM Boleh Runtime Architecture

> **MVP decision:** BM Boleh is a static, client-side PWA intended for eventual hosting on Vercel. It has no application server, Railway service, database, user account, or cloud progress sync in the MVP. The selected build stack is React + TypeScript + Vite; see [ADR-008](docs/architecture/ADR-008-frontend-toolchain.md). No Preview deployment is created or required, and Production stays disabled until a separate explicit launch decision. This implements the guest/local-first scope in the [MVP charter](docs/planning/00-mvp-charter.md).

## Runtime topology

```mermaid
flowchart LR
  GH[Git repository: source + versioned JSON content] --> CI[GitHub Actions: validation and build]
  CI --> V[Vercel: static PWA and content assets]
  V --> B[Browser PWA]
  B --> D[Domain rules and puzzle runner]
  D --> C[Content repository]
  C --> CACHE[Versioned local content cache]
  D --> P[Progress repository]
  P --> IDB[IndexedDB: guest profile and progress]
  P --> X[Versioned JSON export/import]
```

Vercel serves the built PWA and immutable, versioned content files. The browser runs presentation, puzzle evaluation, review scheduling, and progress handling. GitHub Actions validates and builds the repository; Vercel hosts the resulting static artifact. GitHub Issues track work and are not part of the runtime.

## Data ownership

| Data | MVP source of truth | Runtime behavior |
|---|---|---|
| Learning content | Versioned JSON in the repository | Validated before release, deployed with a manifest, cached by pack version. Stable IDs and portable JSON do not depend on Vercel. |
| Puzzle and review rules | Pure domain modules in the client | Receive explicit time/content inputs; do not import browser or hosting APIs. |
| Learner profile, attempts, saves, review events | Browser IndexedDB on that device | Guest profile; no account or server copy. A save is confirmed only after local persistence acknowledges it. |
| Progress transfer | Versioned JSON export/import | Explicit recovery and device-transfer path; validate and preview before applying an import. |
| Research events | Local-only, allowlisted research log; optional explicit export after consent | Export as a separate `research-events-v1.json`, not inside `PortableProgressFile`. Events carry a study-assigned pseudonymous participant code, ephemeral session UUID, event UUID/type, UTC timestamp, IANA timezone and captured local date, content/version IDs, and an allowlisted outcome. No account/profile ID, raw answer, notes, direct identifiers, or learning text. No automatic transmission; if no participant exports, report metrics as unavailable. |

The content pack is public product data, not a secret. The client must not contain credentials or server-only environment variables. Do not add authentication, cloud sync, a database, server actions, or Vercel functions without an approved architecture decision and revised MVP scope.

## Offline and update behavior

- A service worker caches the PWA shell and a complete released content pack as a versioned unit. Cache keys derive from shell/build and pack versions; pack manifests carry integrity hashes. `STACK-01`/`REPO-02` prove update, interruption, and recovery behavior before release.
- The learner can read and play cached content and persist progress locally without a network connection.
- Activate a new cache only after its manifest, content, and assets validate. Keep the previous working cache until the new version is ready.
- Attempts and pending reviews keep their content/template version or a portable snapshot; a content release must not silently rewrite learner history.
- Before committing an attempt, save, defer, or completion, write a local action record to an IndexedDB `pendingActions` journal. After this journal write is acknowledged, a reload can restore the pending state and retry it. Commit the resulting progress event and remove the journal record atomically; event UUIDs make retries idempotent. This is a local write-recovery journal, not a server-sync queue.
- If the journal write itself cannot be acknowledged because storage is unavailable, disabled, or quota-limited, keep the action in memory for the current session, label it not saved, and offer retry. State clearly that a reload/close cannot recover this memory-only action. Never mark a write saved before the progress transaction is acknowledged or imply cross-device recovery.

## Environments and delivery

| Environment | Purpose | Data and deployment rule |
|---|---|---|
| Local | UI/domain/content work | Use fixtures and local browser storage; no production data or secrets. |
| Vercel (eventual Production) | Static hosting after a separate launch decision | No Vercel project or deployment is part of repository bootstrap. Merges build through GitHub Actions but do not deploy. If a later launch explicitly authorizes Production hosting, record commit SHA, build identifier, content-pack hash and host deployment record. |

GitHub Actions is the authoritative CI system. Pull requests use local checks plus the required `ci` aggregate; no Vercel Preview is created or required. `main` is protected with pull-request and strict `ci` requirements; active settings are recorded in [`artifacts/REPO-03/`](artifacts/REPO-03/README.md). A merge to `main` does not trigger or authorize Production deployment. Keep Production disabled until a separate explicit launch decision; any later deployment and rollback process must be documented and verified as a separate launch task. Content immutability is enforced by versioned pack paths, hashed build assets, cache headers, and release policy; corrections create a new version.

## Portability boundaries

- Build output is static HTML, CSS, JavaScript, manifest/service worker, and versioned content assets; it can be hosted by another static/PWA-capable provider.
- Browser storage is behind `ProgressRepository`; domain logic does not import IndexedDB directly.
- Content uses canonical JSON, stable IDs, and schema versions; it is not stored in provider-specific blobs or database rows.
- Time rules use UTC instants, IANA timezone IDs, local edition dates, and versioned algorithms. They remain deterministic when hosted elsewhere.
- UI tokens, editable design sources and behavior are recorded in the repository. Browser evidence and the design handoff are the acceptance source. Figma is optional and has no runtime or acceptance dependency.

## Agent-operated content production

Content is authored in bounded, versioned JSON batches in the repository. Tool-agnostic generation and review instructions are stored under `skills/`; reviewers return structured evidence bound to the content SHA-256 and schema revision. The `content-audit` job combines the schema/reference audit with the internal release-eligibility gate. The gate checks deterministic invariants and recorded evidence, but does not establish that a review truly occurred, linguistic correctness, semantic truth, or legal rights.

Workflow labels (`draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, `released`) live only in repository authoring/review artifacts and CI/release records. This MVP has no server-side content backend. These labels, review reports, actor IDs, and editorial gate metadata are excluded from the generated learner content pack, browser storage, HTML, accessibility tree, and client bundle. The learner app consumes a clean, allowlisted content projection with content IDs/versions and learner-relevant source attribution only; it does not need to know editorial workflow state. `release-eligible` means an internally reviewed candidate only. Git merge does not set `released`, and neither CI nor agent review can satisfy qualified Malay-editor approval, rights clearance, or real learner validation required for public beta. Content generation does not require a paid model API, database, authoring service, or agent-vendor-specific runtime; the application consumes the resulting portable content pack only.

## Deferred server architecture

A future API/database may be considered only when validated needs justify accounts, cross-device sync, collaborative authoring, or server-owned analytics. Before adding it, approve a decision record that defines identity and authorization, client/server source of truth, offline outbox and idempotency, conflict resolution, deletion/export, privacy/retention, API and schema versions, backups, and rollback. Adding a backend is a scope change, not a hosting-only change.

## Research-event export contract

The event log exists only for a consented research run. Its schema is versioned independently from progress export and allows only: `eventId` (random UUID), `sessionId` (ephemeral random UUID), `participantCode` (assigned by the study, with any identity mapping kept separately), `eventType` (`session-start`, activation, edition start/completion, hint, Spark open, save, delayed transfer), `occurredAtUtc`, `timezone`, `localDate` captured at event time in that timezone, relevant stable edition/content-version IDs, and a controlled outcome value where needed. `timezone` is the saved `profile.reviewTimezone` at event time; `occurredAtUtc` uses the local effective clock (`max(deviceNowUtc, lastObservedNowUtc)`). Emit the initial `session-start` on the first app open after consent. A new session starts when the app returns to the foreground after at least 30 minutes without foreground interaction; reloads within that window remain in the same session. D7 return uses a distinct `session-start` on days 2–7 after activation, measured in the timezone captured by the activation event; later profile-timezone changes do not shift that measurement window. These are device-clock observations, not server-verified timestamps. Do not include free text, selected answer text, account/profile IDs, or direct identifiers.

Research logging is off in normal product use. For an external study, show the study consent, pseudonymous participant code, data fields, retention and withdrawal path before any events are recorded; events begin only after a versioned consent record is durably stored. The local `researchConsent` record contains `consentVersion`, `consentedAtUtc`, `participantCode`, `status`, and optional `withdrawnAtUtc`; any identity mapping remains outside the app and repository. Allow withdrawal, local event deletion, and participant-initiated download of `research-events-v1.json`; keep it separate from learner progress export. The app never uploads the file. Store exported research files outside this public repository and apply the retention/deletion period stated in the approved consent materials. No research export is enabled before the consent and retention text is reviewed.

## Related contracts

- [MVP charter](docs/planning/00-mvp-charter.md)
- [Portable domain and progress architecture](docs/planning/01-portable-architecture.md)
- [Agent workflow](AGENTS.md)
- [Design system](DESIGN.md)
- [Quality and release gates](docs/planning/04-quality-release-and-risks.md)


## Current version handling

The local runtime uses the configured content pack and the current portable
progress format. Unsupported versions are rejected or shown as unavailable.
Progress is never rebound to another pack or prompt. Local export/import,
conflict preview and verified offline caching remain supported. Public launch
and qualified editorial, rights and learner gates remain separate decisions.
