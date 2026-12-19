# Content versions and typed interactions

> **Historical ARC-02 specification.** The version examples and conformance vectors below document earlier design work. Current runtime support is limited to the configured pack and current progress format. Unsupported versions are rejected. No migration or cross-version progress reuse is provided.
>
> **ARC-02 candidate.** This contract is a portable data design, not learner UI, runtime migration code, or a release approval. The fixtures are synthetic and do not establish Malay accuracy, editorial review, rights clearance, accessibility conformance, or learner validation.

## Version routing and compatibility

`schemaVersion` is an explicit format selector. A validator chooses exactly one schema by the declared value and reports `VERSION-UNSUPPORTED-001` for a missing or unsupported value. It must not infer the format from fields, try schemas until one happens to pass, or silently rewrite a pack.

| Producer / consumer | Supported direction | Required behavior |
|---|---|---|
| ARC-01 v1.0.0 pack → ARC-02 validator | Supported | Route to the frozen v1.0.0 schema and projection. Keep original bytes and behavior; the validator does not migrate the pack. |
| v1.1.0 pack → v1.0.0-only consumer | Unsupported | Reject as unsupported. Never drop typed interaction data to make an older format appear valid. |
| v1.0.0 pack → v1.1.0-capable consumer | Supported | Select v1.0.0 explicitly and retain the v1.0.0 contract. This describes the historical validator contract only. |
| v1.1.0 pack → v1.1.0 consumer | Supported | Validate the v1.1.0 contract and project its explicit learner allowlist. |
| v1.1.0 → v1.0.0 downgrade | Unsupported | There is no downgrade function. Preserve the source pack and report the unsupported target. |

The schemas are immutable artifacts: `content.schema.json` and `learner-projection.schema.json` remain the accepted v1.0.0 baseline. New work writes `content.schema.v1.1.0.json` and `learner-projection.v1.1.0.schema.json`. A new content schema version is separate from `packVersion`, template `version`, and an individual entity's `entityVersion`.

## Template and response contract

Every v1.1.0 template declares one `interactionKind`; each puzzle pins `{id, version}` and every step's interaction kind must match that template version. A response variant carries the same `kind` as its step. Stable IDs identify item records; labels and visible wording do not act as IDs or encoding conventions.

| Interaction kind | Step input | Typed answer response | Integrity rule |
|---|---|---|---|
| `situation-register-choice` | `options[]` with stable `id`, `label`, and explicit `register` (`casual`, `neutral`, `formal`) | `{kind, optionId}` | `optionId` resolves to an option in this step. |
| `word-form-meaning` | One stable form record and two or more stable meaning records | `{kind, formId, meaningId}` | Both references resolve to the declared form and meaning records; this pair is not encoded as a generic option or display string. |
| `sentence-ordering` | Ordered-display `items[]`, each with stable `id` and text | `{kind, orderedItemIds[]}` | Every accepted response orders every item exactly once; IDs are unique and resolve within the step. |
| `context-expression-matching` | Stable `leftItems[]` and `rightItems[]` | `{kind, pairs:[{leftItemId, rightItemId}]}` | Accepted responses cover each side exactly once; no side is reused. A pair is an object, never a delimiter-joined string. |

The v1.1.0 source pack stores typed `answerVariants` with response, decision, rationale, and optional editorial-review references. Its learner projection copies each `interaction` structure and contains no answer key. Accepted typed responses go to a separate `evaluation-manifest.v1.1.0.json`, which has its own allowlist and an exact pack checksum/version reference. The offline evaluator consumes this evaluator-only artifact; the learner renderer consumes only the learner projection. Neither answer variants nor evaluator metadata may be rendered, inserted into the DOM, or announced through the accessibility tree. Because this is a static client, a technically capable learner can inspect a downloaded evaluator artifact; separation prevents accidental UI leakage but does not provide anti-cheat or answer secrecy. The v1.0.0 projection remains unchanged and retains its original contract.

Within a step, one normalized typed response cannot be both accepted and rejected. Choice and word-form/meaning responses compare their exact stable IDs; sentence-ordering compares the ordered ID sequence; context-expression-matching compares the set of left/right ID pairs regardless of pair-array order. This preserves ordering semantics while making matching relations portable across serializers.

## Identity, immutable versions, and checksums

- IDs are stable product references and are never reassigned to a different concept. A text correction to the same concept keeps its entity ID and creates a new immutable entity/content version; a genuinely different concept gets a new ID. Templates are immutable by `{id, version}`.
- A pack publication creates a new `packVersion` and a new `ContentVersion`. A prior pack snapshot is retained as its own repository/static artifact; a new pack does not overwrite or relabel it. Progress and attempts refer to the exact snapshot used.
- In v1.1.0, `ContentVersion.checksum` uses a deterministic JSON canonicalization profile based on RFC 8785 (JCS): recursively sort object keys by UTF-16 code-unit order, preserve array order, serialize compactly with ECMAScript JSON rules, encode the result as UTF-8, then hash those bytes with SHA-256. Canonical input rejects duplicate object member names, malformed UTF-8 bytes, ill-formed Unicode (including lone surrogates), non-finite numbers, and integer tokens that are not exact safe integers; the validator checks numeric source tokens before JavaScript number parsing can round them. It also checks original numeric tokens inside derived-fixture `replace`, `add`, and `append` values against the destination artifact named by the mutation pointer. An external pack uses its own declared schema version to select strict v1.1.0 decoding and numeric-token checks, even when a fixture inherits another version; v1.0.0 keeps its legacy decoding path. The validator never repairs or normalizes text. V1.1 schemas cap every unbounded integer field—including template versions, step sequence values, and highlight offsets—at the safe-integer maximum so unsafe values fail before checksum validation. The validator also returns stable input diagnostics rather than aborting the fixture batch if a non-portable value reaches checksum calculation. Only fields that explicitly require NFC, such as Spark bodies, are normalized by their content contract. A pack checksum hashes the complete canonical pack with only its `contentVersions` collection omitted, avoiding a recursive hash. An entity checksum hashes that exact entity record; a puzzle includes its ordered step and interaction records. See [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785).
- The validator checks v1.1.0 ContentVersion references and hashes. It applies the new Unicode and numeric-token input checks only to v1.1.0; accepted v1.0.0 schema, projection, fixtures, and legacy handling of escaped lone surrogates remain unchanged.
- Every playable puzzle in a v1.1.0 pack has exactly one puzzle `ContentVersion`, so an attempt can pin the precise puzzle snapshot as well as the pack and template versions. The validator enforces that cardinality and checksum.
- The v1.1.0 learner projection carries a top-level pack `contentVersionRef` and a `contentVersionRef` on every puzzle, each containing the immutable version ID and checksum. This public snapshot metadata lets an offline attempt writer record the exact pack and puzzle versions without reading the internal source pack or evaluator manifest. The validator checks projection parity against the matching source ContentVersion records.
- A retired schema or template version remains identifiable and readable by consumers that claim support for it. If its pinned snapshot is still available and access is permitted, replay that historical version. Report an unavailable reference only when it cannot be resolved or access is no longer permitted; preserve the portable source/progress artifact and never substitute the current wording or template.

### Attempt snapshot reference

Progress is a separate portable format from the content pack. This fragment states the required references for a future attempt record; it is not a new, implemented progress schema:

```json
{
  "attemptId": "attempt-8f1",
  "packRef": { "packId": "synthetic-conformance-pack", "packVersion": "1.1.0", "schemaVersion": "1.1.0", "contentVersionId": "pack-version-1", "checksum": "686baaf0b5fb52ed5f9414a8c17b907cbe8cafe3b2fe75d5c64ae19e4be1f03b" },
  "puzzleRef": { "id": "edition-01-puzzle", "contentVersionId": "edition-01-puzzle-version-1", "checksum": "6f3192056ddbc291bf4b18588adcfeadf093a7247800ca6ee69f8ccc1b8be6ef" },
  "templateRef": { "id": "situation-register.v1", "version": 1 },
  "stepId": "edition-01-step-1",
  "response": { "kind": "situation-register-choice", "optionId": "edition-01-step-1-option-a" },
  "submittedAtUtc": "2027-02-01T12:00:00Z"
}
```

The attempt writer copies the pack and puzzle references from the learner projection's `contentVersionRef` fields. The snapshot uses IDs and the submitted typed response, not rendered text or a Figma node. Historical interpretation binds to the exact pack, puzzle checksum, and template version. A reader replays the pinned snapshot when it remains available and access is permitted; it reports an unavailable reference only when lookup fails or access is prohibited. In either case, it preserves the original record and never substitutes the current version.

## Highlight references

`HighlightRef` identifies an exact span in the stored Spark body: the body is NFC-normalized Unicode, offsets are zero-based Unicode scalar-value indices with an exclusive end, and `bodyChecksum` is SHA-256 over the exact NFC text encoded as UTF-8. Any body change requires recomputing the checksum and offsets. Never relocate a highlight by searching for old visible text; it can select the wrong occurrence or language after an edit. The v1.1.0 positive fixture reuses the validator's exact Spark span checks; bad spans/checksums fail with `GRAPH-HIGHLIGHT-001`.

## Historical retirement, rights withdrawal, and migration examples

The following examples record earlier design proposals. They do not describe current runtime behavior or a supported migration path.

1. A correction produces a new immutable entity/pack version; existing attempts retain their original version references.
2. A template correction produces a new template version. The old `{id, version}` remains addressable for historical attempts and cached packs.
3. A rights withdrawal blocks new projections that depend on the withdrawn source/asset. Build a new pack version without the restricted text/media, retain the non-sensitive stable reference and a repository-side withdrawal/redaction event, and redact the affected text from progress export/history. Rights and editorial records stay internal and never enter the learner projection.
4. A pending review prompt may migrate only through an explicit event to an eligible, reviewed, same-target prompt version. ARC-05 owns the deterministic time/order rules: preserve `dueAt` and stage for a permitted replacement, record `migratedFrom`, and do not reset or reschedule by implication. If no permitted replacement exists, withdraw it, record the reason, and redact its text from history/export.
5. Import/export preserves the original portable file until a reviewed migration result is accepted. No server, account, vendor database, browser origin, or local file path is part of an identity.

Migration event example (conceptual progress metadata, not a runtime implementation):

```json
{
  "eventType": "review-prompt-migrated",
  "eventId": "migration-2027-02-10-01",
  "from": { "promptId": "review-08-01", "contentVersionId": "prompt-v1" },
  "to": { "promptId": "review-08-01", "contentVersionId": "prompt-v2" },
  "reason": "corrected-context",
  "occurredAtUtc": "2027-02-10T04:30:00Z",
  "preservedSchedule": { "stage": 2, "dueAt": "2027-02-11T21:00:00Z" }
}
```

## Explicit v1.0.0 → v1.1.0 example and stop conditions

An author may perform this bounded mapping only after checking the source records and attaching the mapping to the migration review:

```jsonc
// v1.0.0 source fragment plus explicit mapping decision
{
  "template": { "id": "choice.v1", "version": 1, "inputKind": "choice", "evaluationPolicy": "single-correct" },
  "options": [
    { "id": "option-a", "label": "Casual wording", "correct": true },
    { "id": "option-b", "label": "Formal wording", "correct": false }
  ],
  "answerVariants": [{ "id": "old-answer", "normalizedValue": "option-a", "decision": "accept" }],
  "migrationMap": { "templateId": "situation-register.v1", "registerByOptionId": { "option-a": "casual", "option-b": "formal" }, "acceptedOptionId": "option-a" }
}
```

The v1.1.0 output binds the same option records to `interaction.kind = "situation-register-choice"`, adds the explicitly reviewed register values, changes the puzzle's `templateRef` to `{id:"situation-register.v1",version:1}`, and creates a new answer-variant ID whose response is `{kind:"situation-register-choice",optionId:"option-a"}`. The original pack and old answer variant remain available in the source snapshot. The mapping is only supported when the v1 source is a `single-correct` choice, the accepted normalized value exactly names its one correct option ID, and every option has an explicit register assignment.

Do not auto-migrate v1.0 free-text records into word-form/meaning pairs, infer ordering from sentence text or array position, infer matching from a generic choice list, infer register from a label, or turn a visible string into an ID. If source evidence is ambiguous or missing, stop and create a new authored v1.1 interaction after review. There is no general-purpose migration engine in ARC-02.

## Portable conformance evidence

The v1.1.0 schemas and synthetic fixtures are retained as historical evidence. `pnpm schema:validate` routes and validates both versions plus the separate evaluator manifest. `content/schema/fixtures/v1.1.0/valid-complete-pack.json` contains 30 editions, 150 steps, 30 puzzle ContentVersions, and all four interaction contracts assigned 8/8/7/7. Focused negative fixtures cover unsupported and non-string schema versions, unsafe template versions, duplicate IDs and JSON member names, unresolved answer IDs, opposite decisions for the same typed response, template-kind and template-version mismatches, order cardinality, duplicate matching use, response-kind mismatch, malformed or rounded numeric source tokens in inline, derived, and external artifacts, ill-formed Unicode, highlight cardinality/checksum failures, missing/mismatched/explicitly selected evaluator manifests, evaluator workflow leakage, and learner projection workflow leakage. The positive pack also demonstrates that a different sentence ordering remains a distinct response. Every fixture records its expected stable validation error IDs.

The deterministic report validates structure, typed references, projection equality/isolation, highlight integrity, and v1.1.0 snapshot checksums only. It does not verify agent behavior, Malay fluency/truth, rights in the real world, qualified editorial approval, product release, or learner outcomes. `release-eligible` remains an internal candidate state and is never part of learner content.
