# Content entity graph and provenance map

> **Status:** Candidate domain model for ARC-00/ARC-01, not a frozen production schema or a production content pack. The Day 08 fixture is a design-only example. No Malay editor or learner has approved it.

## Purpose and boundaries

This graph separates canonical learning content, evidence and rights, version history, internal review evidence, and learner progress. Stable references let content move between authoring files, a portable JSON pack, a future storage adapter, and the client without making a Figma layer, browser record, source URL, or visible phrase the identity of a learning concept.

The graph is a proposal constrained by the accepted [DISC-01 learner brief](../research/learner-brief.md), the [portable architecture](../planning/01-portable-architecture.md), and the shared Day 08 design fixture documented in [MVP_GAME_UI_CONCEPTS.md](../design/MVP_GAME_UI_CONCEPTS.md). It supplies candidates and unresolved questions for ARC-00/ARC-01; the schema task decides the canonical wire format and freezes cardinalities.

There are three boundaries:

1. **Canonical content:** pack, edition, puzzle, target, language records, Spark, transfer prompt, references and immutable versions.
2. **Internal provenance/review evidence:** evidence links, rights decisions, qualified-editor reviews, agent review reports, actor/run identifiers and release eligibility. The internal records remain in repository/build artifacts; they are not learner content.
3. **Learner progress:** attempts, saves, schedules and review events reference canonical IDs and content versions through a separate local persistence adapter. They are not inserted back into content records.

The eventual learner pack is an allowlisted projection of eligible canonical content. It excludes reviewer identities, agent/run IDs, issue links, findings, rights workflow state, editorial/release labels and coordinator metadata. The static client has no content backend, CMS or runtime content workflow. Learners see published content and learner-relevant progress only.

## Candidate identity policy

- IDs are stable references, unique within the BM Boleh product namespace, assigned independently of mutable display copy, and never reused for a different concept.
- The existing Day 08 design IDs are preserved exactly: `edition-08`, `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01`, `lex-bm-bungkus-001`, `spark-08`, and `review-08-01`.
- The current examples use entity-readable prefixes (`edition`, `puzzle`, `step`, `lex`, `spark`, `review`) and zero-padded sequence positions. This is a naming proposal, not a final regular expression. ARC-01 must define the canonical namespace, collision scope, and rules for newly introduced entities before bulk authoring.
- A visible phrase, title, Figma node name, option letter, source URL, or filesystem path is not itself an ID. Changing a title or text does not silently change identity. A content change creates a new immutable version; retirement or rights withdrawal is explicit.
- `options[].id` values `a`, `b`, and `c` in the design JSON are payload-local choice keys, not stable product IDs. The canonical pack must assign stable `Option` and `AnswerVariant` IDs under the approved schema/template contract.
- Do not mint stable source, evidence, rights, highlight, or editorial-review IDs for this fixture. Its sidecar and design notes do not currently provide those IDs.

## Candidate graph

The lines show relationship direction. The relationship table below is normative for this proposal because the diagram omits exact counts and typed-reference details.

```mermaid
erDiagram
  PACK ||--o{ ARC : groups
  PACK ||--|{ EDITION : includes
  ARC o|--o{ EDITION : groups_daily
  EDITION ||--|| PUZZLE_INSTANCE : has
  PUZZLE_TEMPLATE ||--o{ PUZZLE_INSTANCE : selected_by
  PUZZLE_INSTANCE ||--|{ STEP : orders
  STEP ||--|{ OPTION : presents
  STEP ||--|{ ANSWER_VARIANT : evaluates
  STEP }o--|| TARGET : introduces_or_practises
  TARGET ||--|{ LINGUISTIC_RECORD : contextualizes
  EDITION ||--|| SPARK : includes
  SPARK ||--|{ HIGHLIGHT_REF : contains
  HIGHLIGHT_REF }o--|| TARGET : highlights
  TARGET ||--|| REVIEW_PROMPT : transfers
  EDITION ||--o{ REVIEW_PROMPT : first_introduces
  SOURCE_RECORD ||--o{ EVIDENCE_LINK : supports
  PROFILE ||--o{ ATTEMPT : records
  ATTEMPT }o--|| STEP : answers
  ATTEMPT }o--|| CONTENT_VERSION : snapshots
  PROFILE ||--o{ SAVED_TARGET : owns
  SAVED_TARGET }o--|| TARGET : references
  PROFILE ||--o{ REVIEW_SCHEDULE : tracks
  REVIEW_SCHEDULE }o--|| REVIEW_PROMPT : schedules
  REVIEW_SCHEDULE ||--o{ REVIEW_EVENT : history
```

`EvidenceLink.subjectType/subjectId` is a typed one-of reference to one supported content subject (target, linguistic record, Spark, step, or review prompt); it is not a separately stored `ClaimSubject` entity. `RightsRecord.subjectType/subjectId` similarly resolves to exactly one `SourceRecord` or `ContentAsset`. These are discriminated reference fields, not extra tables. Internal review records are purposefully absent from the learner-pack graph.

`PuzzleTemplate` is a versioned, supported behavior definition with stable `id` and immutable `version`; `PuzzleInstance.templateRef` stores both. This follows the portable architecture's required template reference and supported template ID/version ([architecture entity contract](../planning/01-portable-architecture.md#entity-contract)). The registry is the source of truth for available versions. This graph does not define their executable evaluation contracts; ARC-03 owns those details.

## Relationship and source-of-truth proposals

| From → to | Direction and cardinality proposal | Source-of-truth candidate and notes |
|---|---|---|
| `Pack → Arc` | One pack groups exactly four regular arcs; each arc belongs to one pack. | Versioned pack manifest. Arc titles/order are data, not inferred from edition display copy. |
| `Pack → Edition` | One MVP pack includes exactly 30 editions; each edition belongs to one pack version. | Pack manifest, with immutable edition IDs and explicit release-local dates. |
| `Arc → Edition` | Each of four arcs groups exactly seven regular daily editions. A regular edition belongs to exactly one arc; synthesis editions 29–30 belong to none (`arcId: null`). | Pack/edition records. A null arc is an explicit synthesis rule, not a missing relationship. |
| `Edition → PuzzleInstance` | Exactly one puzzle instance per edition; a puzzle instance belongs to exactly one edition. | Edition's `puzzleInstanceId`, resolved against the pack's puzzle instance collection. |
| `PuzzleInstance → PuzzleTemplate version` | Each puzzle instance selects exactly one supported template ID and immutable version; a template version may be selected by zero or many puzzle instances. | `PuzzleInstance.templateRef` resolves `{id, version}` against the versioned supported-template registry. The stable template ID identifies behavior family; version pins the supported behavior contract. ARC-03 defines input, normalization, evaluation and accessibility contracts; ARC-00/ARC-01 define serialization and validation. |
| `PuzzleInstance → Step` | Exactly five ordered steps per MVP puzzle; each step belongs to one puzzle and has a unique position within it. | Puzzle instance's ordered `stepIds`; stable step ID and sequence must agree. |
| `Step → Target` | Exactly one primary target for each step. A target is introduced by exactly one first-introduction step but can be practised again in later steps/capstones. | Step's `targetId` and Target's `introducedByStepId`; validator checks both directions agree. |
| `Step → Option` | A choice step has an ordered list of options; each option belongs to exactly one step. Minimum/maximum per template is unresolved until ARC-03. | Step's ordered `optionIds`; do not use the design fixture's local `a`/`b`/`c` as production IDs. |
| `Step → AnswerVariant` | One or more accepted-answer/distractor variants may attach to a step; each variant belongs to exactly one step. Multiplicity and normalization remain template-specific. | Step's answer contract and `AnswerVariant.stepId`; ARC-03 fixes the normalization/evaluation contract. |
| `Target → LinguisticRecord` | Each record belongs to exactly one target; the MVP target plan expects 2–3 linked examples, accepted variants, or usage notes per target. | Target's stable ID plus explicit `targetId` on each record; text similarity does not create a relationship. |
| `Edition → Spark` | Exactly one Spark per edition; a Spark belongs to exactly one edition. | Edition's `sparkId`; Spark's `editionId` must resolve back to the same edition. |
| `Spark → HighlightRef → Target` | A Spark has one or more highlight refs. Each ref points to exactly one Spark body span and one target; a target may appear in multiple refs. | `HighlightRef.sparkId/targetId` and scalar-value offsets/checksum into an immutable Spark version. Never infer a span by searching changed copy at runtime. |
| `Target → ReviewPrompt` | Exactly one first-transfer prompt per unique target in the planned 140-target pack; each prompt points to exactly one target and a distinct new context. Later schedule events refer to that prompt/version, not a duplicate target. | Target's `reviewPromptIds` and prompt `targetId`; first-introduction edition is explicit. Synthesis editions add no duplicate first prompts. |
| `Edition → ReviewPrompt` | Editions 01–28 each introduce five first-transfer prompts; editions 29–30 introduce none. A prompt has exactly one introducing edition. | Edition's ordered `reviewPromptIds` and prompt `introducedByEditionId`; later due dates are learner progress, not edition membership. |
| `SourceRecord → EvidenceLink → typed subject` | One EvidenceLink names exactly one source, exactly one typed subject, one specific supported claim and locator. A source can support zero or many links; any source-backed factual claim requires one or more links. | `EvidenceLink.sourceId`, `subjectType`, `subjectId`, `claim`, and `locator`; validator checks the selected subject type and ID together. A citation supports only the claim it identifies. |
| `SourceRecord / ContentAsset → RightsRecord` | A rights record applies to exactly one typed source or asset. A source/asset may have multiple grants/restrictions over time; effective permitted uses are unresolved until ARC-01. Unknown, pending, expired, or revoked rights block inclusion in an internal candidate pack. | Rights records and their subject discriminator, with explicit permitted use, attribution, expiry/revocation and status. Rights are not inferred from an evidence citation. |
| `ContentEntity → ContentVersion` | One content version snapshots exactly one entity in a pack/version context; an entity may have multiple immutable versions. A revision creates a new version rather than overwriting history. | Version manifest with entity ID/version/checksum and pack revision. How pack-level and entity-level version IDs compose remains open for ARC-01. |
| `EditorialReview → reviewed subject` | Each review record addresses exactly one typed subject/locale/version; a subject can have multiple reviews over time. | Separate qualified-editor record and approval authority. It is not the agent-review report, source citation, or content status field. Qualified review remains a public-beta gate. |
| `Profile → Attempt → Step / AnswerVariant / ContentVersion` | Runtime progress is separate. An attempt belongs to one local profile and references the exact step, selected answer variant and content version it used. | Local `ProgressRepository`; immutable event and permitted historical snapshot. It is not a content-pack entity. |
| `Profile → SavedTarget → Target` | A saved target belongs to one profile and refers to one canonical target; it does not duplicate language text as a new canonical record. | Local saved-target store and stable target ID; visible “Save” wording remains UI copy. |
| `Profile → ReviewSchedule → ReviewPrompt / ReviewEvent` | A profile has at most one active schedule per target. A schedule points to its target, prompt and content version; it has zero or more immutable events. | Local review repository. Schedule/due state is not part of the editorial graph or release metadata. |

The counts above are MVP-level constraints from the charter/architecture, not claims that a complete pack exists. ARC-01 may refine the candidate only through a versioned decision and conformance fixtures.

## Day 08 fixture mapping

The JSON payload is `docs/design/concepts/day08-fixture.json`; the sidecar is `docs/design/concepts/day08-fixture.manifest.json`; `docs/design/MVP_GAME_UI_CONCEPTS.md` is the canonical stable-ID and relationship explanation. The manifest binds the payload hash and says the fixture is only for deterministic design comparison and journey preview. The issue date `2027-02-08` is a fixture input, not a launch date.

**Every mapped row below is non-production design data.** The Malay phrases, answer/rationale choices, Spark preview and transfer prompt are provisional and have not been approved by target learners or a qualified Malay editor. Do not package this fixture as released content or infer rights clearance from its presence in the repository.

| Fixture value / identifier | Candidate graph mapping | Evidence and status |
|---|---|---|
| `edition-08` | `Edition.id` | Named in the canonical concept relationship contract; payload's `dayNumber: 8` alone is not an ID. Non-production. |
| `arc-02` | `Arc.id` candidate | Appears in the illustrative portable-architecture JSON sample; the concept fixture only guarantees Arc 2 of 4. Confirm the ID in ARC-00/ARC-01 before using it in production. |
| `edition-08-puzzle-01` | `PuzzleInstance.id` | Canonical shared-concept ID; the payload itself is a step fixture. Non-production. |
| Template reference | Candidate `PuzzleInstance.templateRef` → `PuzzleTemplate{id, version}` | Neither the JSON payload nor sidecar assigns a stable template ID/version. Mapping is unresolved; do not infer or mint one. ARC-03 must define supported contracts and ARC-00/ARC-01 must validate the eventual reference. Non-production. |
| `edition-08-puzzle-01-step-01` | `Step.id`; also sidecar `fixtureId` | Exact manifest value bound to the JSON payload. `stepNumber: 1` is display position, not identity. |
| `lex-bm-bungkus-001` | `Target.id` | Exact manifest value; the concept notes say the target is a provisional example and Malay use still needs editorial review. |
| `spark-08` | `Spark.id` | Named in the canonical concept contract and architecture example; the JSON only carries preview text/title/highlight, not the stable ID. Non-production. |
| `review-08-01` | `ReviewPrompt.id` | Exact sidecar manifest value; the `transferPrompt` string is not an ID. It points to `lex-bm-bungkus-001` under the design contract. |
| `options[].id = a, b, c` | Payload-local choice keys mapped conceptually to `Option` rows | Exact JSON values, but not stable product IDs. The design history explicitly says not to promote A/B/C labels or the fixture keys as canonical IDs. |
| `options[].correct` and `feedback` | Candidate `AnswerVariant.decision`/rationale data | Present in the design payload for deterministic client-side comparison/scoring. This is public fixture data, not an editorial status or a secret. Production schema normalizes it under ARC-03. |
| `sparkHighlight = "bungkus"` | Candidate `HighlightRef` text anchor into a Spark version | No stable HighlightRef ID or production offset/checksum is in the canonical fixture manifest. An earlier journey sketch mentions `highlight-08-01`, but the current canonical fixture does not assign it; treat that as a historical proposal, not the current contract. Do not invent one or compute production offsets from preview text. |
| PRPM `bungkus` citation in concept notes | Candidate `SourceRecord` plus a claim-specific `EvidenceLink` to the target | No source/evidence IDs are present in the fixture. The note supports the general wrap/pack meaning only; it does not establish that `Bungkus, ya.` is natural at this counter. No rights or editor approval is inferred. |
| `day08-concept-fixture-v1` | Design fixture version in sidecar | Exact sidecar value; it is not an accepted production `ContentVersion`. |
| `2027-02-08` | `Edition.releaseLocalDate` candidate | Payload `issueDate`; deterministic example only, not a release-calendar commitment. |

The sample is intentionally incomplete as a production graph: it has no stable pack ID, source/evidence ID, rights record, editorial review, stable option/answer-variant IDs, or production content version. Do not fill those gaps with guessed identifiers. Record actual research/source/rights and review evidence before a future production content task.

## Provenance and release projection

Keep the following evidence types distinct:

- **EvidenceLink:** what specific factual/linguistic claim a source supports and where it can be checked.
- **RightsRecord:** what use is permitted for a source excerpt or asset, with attribution and expiry/revocation. A source citation is not a license.
- **EditorialReview:** a qualified human editor's decision about a specific subject/version/locale. An agent review does not satisfy this public-beta gate.
- **AgentReviewEvidence:** internal report of the separate agent review workflow. Reviewer role IDs, model/run IDs, prompts, findings and release eligibility are repository/build records; they do not serialize into the learner pack.
- **ContentVersion:** immutable identity/checksum for the exact content used or reviewed. A review applies to an exact version, not a mutable title or branch name.

Before projecting a pack for learners, an internal deterministic gate selects content with exact source/evidence references, rights cleared for the intended use, required agent evidence and eligible versions. The projection allowlist emits only learner-needed entities and fields. It strips review records, workflow status and actors before client build. The public UI may show a learner-relevant “published” edition/date, but not `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, `released`, agent reviewer identity, findings, or release-run status.

**Implementation boundary carried to ARC-00/ARC-01:** the portable-architecture JSON example includes `"status": "editorial-review"` alongside `Edition` fields. That value denotes internal release-manifest metadata; it is not learner-pack content. ARC-00/ARC-01 must encode that separation in the canonical schema and learner projection. This is an enforcement handoff, not a conflict in product policy; do not copy the field to the runtime pack or UI. A learner's own completion state is separate progress and may be shown in learner-relevant terms.

## Portability and change boundaries

| Boundary | Canonical representation candidate | Replaceable component / invariant |
|---|---|---|
| Authoring → graph | Portable UTF-8 JSON or a source format compiled to it | Authoring tool can change; stable IDs, field meaning and provenance do not. |
| Graph → static learner pack | Versioned pack plus explicit allowlist projection | Internal review/build manifest may change; learner content IDs and schema migration remain portable. |
| Client → content | Content repository port resolves IDs from an accepted pack version | React/Vite, browser cache and static host are replaceable; no Figma/browser API enters domain records. |
| Client → progress | `ProgressRepository` stores attempts/saves/reviews separately | IndexedDB is an adapter; exported JSON and domain IDs survive a future storage implementation. |
| Source/asset → rights | Stable typed subject ID and checksum/usage terms | File host or source location may change; license/consent and attribution history remain auditable. |
| Version → history | Immutable `ContentVersion` plus referenced entity ID | A later schema version must migrate references explicitly; never mutate historical attempts or silently retarget a due review. |

No source URL is used as an entity ID; URLs can redirect or change. No database-specific primary key, Vercel/Railway API, Figma object ID, or React type crosses the content contract.

## Open schema decisions for ARC-00/ARC-01

1. Freeze the product-wide ID namespace, collision scope, generation rules and stable-vs-versioned identity for Pack, Arc, Edition, source/evidence/rights, options, highlight refs and assets.
2. Choose one canonical relationship source for duplicated references such as `Pack.arcIds` plus `Arc.editionIds`; define how a validator reports mismatches rather than silently trusting one copy.
3. Specify the discriminated unions and validation behavior for EvidenceLink subjects, RightsRecord subjects, and EditorialReview subjects, including how links survive redaction or withdrawal.
4. Encode the internal release-manifest boundary in ARC-00/ARC-01: the `status: editorial-review` example field is internal metadata and must not enter the learner-pack schema or projection.
5. Define `ContentVersion` scope and checksum inputs (single entity, pack manifest, referenced assets, or some combination) and how revisions preserve attempts/scheduled reviews.
6. Reconcile per-template Option/AnswerVariant cardinality and IDs with ARC-03's normalization/evaluation contract.
7. Confirm the Day 08 fixture's eventual `templateRef` against a supported stable template ID/version after ARC-03 defines the contracts; the current fixture provides no such identifier.
8. Define locale/variant/register/region semantics for linked linguistic records without assuming one Malay form is universal.
9. Decide how agent review evidence and qualified human editorial review refer to exact content versions while remaining distinct authorities and separate release gates.
10. Define which source/rights metadata is internal only and which creator-attribution/license notice, if any, is necessary in a learner-facing product.
11. Specify how a content asset's bytes, MIME type, checksum, transcription and rights resolve in a portable static pack without coupling to Figma or a vendor storage path.

These are explicit follow-ups, not blockers for the design graph. They must be decided and validated against the JSON sample in ARC-00/ARC-01 before production-shaped content authoring begins.

## Source snapshot

The inputs below are bound to Task 5 base `c518990ea577537aee5df1514b35ec44d2c28201` unless an accepted earlier dependency revision is named.

| Input | Exact revision | Git blob at revision | SHA-256 |
|---|---|---|---|
| Accepted [DISC-01 learner brief](../research/learner-brief.md) | `d285fe6258ee086b6498f9bfa04bed80b82d0de7` | `8d8ef6b04584b8967a64e001d42029eb314b7137` | `1c6c5cd1142aa04143599876dd9e64332f7ad0318552417da52775324a89f4aa` |
| [DISC-01 accepted review packet](../../artifacts/DISC-01/README.md) | `d285fe6258ee086b6498f9bfa04bed80b82d0de7` | `2e9b975feb9ca261782b51e0875ae8cd8b342adc` | `630f3c2e3d2b4f4ae538442be3f5008ee1060a097c0691df75bb315233b60afe` |
| [Portable architecture](../planning/01-portable-architecture.md) | `c518990ea577537aee5df1514b35ec44d2c28201` | `d06ee3efdbd62473f30a8696207c91682f3ab04a` | `79c592ca6850d572bd87aecd7b1d1fa3937a03c3215ded279fc906f15470c099` |
| [Shared UI fixture contract](../design/MVP_GAME_UI_CONCEPTS.md) | `c518990ea577537aee5df1514b35ec44d2c28201` | `651ff6f96965d9f68afdc02dcf246a5c8d89b1f9` | `d13285443768eca400b3b984c1372c6eb32e8638e6e48706f70e2d390c4d8579` |
| [Day 08 JSON payload](../design/concepts/day08-fixture.json) | `c518990ea577537aee5df1514b35ec44d2c28201` | `5dcee7c081342ce16af39305197e8137e61a90e8` | `4f52de72213e32975c1f312c35b2a85061d815648db4ad95f6d7e137913877f4` |
| [Day 08 sidecar manifest](../design/concepts/day08-fixture.manifest.json) | `c518990ea577537aee5df1514b35ec44d2c28201` | `4af84d76b2adff62f6c1efbc8a3df78da7dfd6fe` | `f8c794575a8cc5a6f39cc1610ad3ee2070a97ffd74fd342dda0d908d86820df9` |
| [Historical journey and graph sketch](../design/UX_REDESIGN_AND_LEARNER_JOURNEY.md) | `c518990ea577537aee5df1514b35ec44d2c28201` | `ef0042e24a4f1f8df533ef59c34028be361a5d78` | `34a4a7c83adc604e860f8baac82473a20b11cba09349ca077eae7d3e5bf11426` |
