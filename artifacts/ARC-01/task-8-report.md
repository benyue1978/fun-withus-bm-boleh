# ARC-01 Task 8 — Versioned content schema v1

## Outcome

Implemented the first portable content-pack contract at `content/schema/content.schema.json` and its separate learner allowlist contract at `content/schema/learner-projection.schema.json`, both declared as JSON Schema Draft 2020-12. The local validator `ajv@8.17.1` is pinned exactly in `package.json` and `pnpm-lock.yaml`. The stable command `pnpm schema:validate` validates every declared fixture, compares actual pass/fail and sorted stable error IDs with each fixture's expectation, and exits nonzero on any mismatch.

The positive fixture is a complete synthetic release-shaped pack: four Arcs, 30 Editions, 140 primary Targets, 280 LinguisticRecords, 140 first-transfer ReviewPrompts, 30 Puzzles, 30 Sparks, 4 versioned Templates, and synthetic Sources/EvidenceLinks/RightsRecords. Four Templates receive 7–8 editions each. The fixture also includes an explicit learner projection; the validator enforces its top-level and per-entity allowlists and rejects internal workflow fields and values there.

All fixture copy, source attribution, evidence, editorial and rights values are synthetic. The complete synthetic positive fixture contains two `EditorialReview` records with `decision: "not-reviewed"` so typed review-reference closure is exercised; it contains no approved editorial review. A `not-reviewed` record is not evidence that any review took place or that content is approved. Rights records are `unknown` with no permitted uses. This is conformance data, not Malay validation, a real source citation, qualified-editor approval, rights clearance, learner validation, release eligibility, or a product release. The authoring pack's provenance/review records are not projected into learner content. The ARC-00 v0 sample was not used as a full-pack positive fixture; its Day 08 `templateRef` remains unresolved.

## Contract and deterministic checks

The schema defines types, required fields, enumerations, cardinalities, and closed object shapes for Pack metadata and ID lists; Arc; Edition; Target and gloss; LinguisticRecord; Template and `templateRef`; PuzzleInstance; ordered Step, option and answer variant; Spark; HighlightRef; ReviewPrompt; Source/attribution/usage; content asset; EvidenceLink; RightsRecord; EditorialReview; and ContentVersion. The learner projection is a separate explicit allowlist with no actor IDs, run IDs, review decisions, editorial/release states, or rights workflow state.

The deterministic validator additionally checks unique IDs including nested steps/options/answers; pack-to-Arc/Edition ID lists; the 4/30/140 pack counts; Arc membership and daily/synthesis relationships; one Puzzle and Spark per Edition; five ordered steps per Puzzle; supported template ID/version and 7–8 assignments per Template; Target introduction and 2–3 LinguisticRecords per Target; the 280–420 LinguisticRecord total; one first-transfer prompt per primary Target and Edition linkage; evidence subjects and sources; evidence references for Targets, LinguisticRecords, and Sparks; source/asset rights references; editorial-review subjects; HighlightRef Spark/Target links, NFC body, code-point offsets, and SHA-256 checksum; and ContentVersion-to-pack references.

### Immutability boundary

Schema declarations enforce that version fields and checksums exist and have the expected types and formats. They can require an Edition release date and a ContentVersion entity/version/checksum reference to be present. JSON Schema alone cannot establish that a value was not changed after an earlier release, that the checksum matches an externally retained immutable artifact, or that a candidate version is a permitted successor. Those rules require comparing the candidate with the prior accepted version/release manifest and verifying the stored bytes/checksum. The current deterministic validator checks the ContentVersion's pack/entity/version relationship but does not claim historical immutability.

Rights status is recorded as provenance and is not treated as an approval by this conformance fixture. `unknown`, pending, expired, and revoked rights must remain blocking for candidate inclusion; a future release gate must enforce that policy against source/asset material. Likewise, this validator does not infer editorial approval from a missing review, schema validity, or synthetic review data.

## Fixtures and expected results

Negative fixtures are compact deterministic mutations of `valid-complete-pack.json`, each with declared expected results and stable error IDs:

| Fixture | Expected stable error IDs |
|---|---|
| `valid-complete-pack.json` | Pass; no errors |
| `invalid-arc-cardinality.json` | `GRAPH-ARC-001`, `GRAPH-EDITION-ARC-001`, `GRAPH-PACK-REF-001` |
| `invalid-template-reference.json` | `GRAPH-TEMPLATE-001` |
| `invalid-transfer-cardinality.json` | `GRAPH-EDITION-REF-001`, `GRAPH-TRANSFER-001` |
| `invalid-evidence-subject.json` | `PROV-LINK-001`, `PROV-SUBJECT-001` |
| `invalid-projection-workflow-field.json` | `PROJECTION-ALLOWLIST-001`, `PROJECTION-INTERNAL-001`, `PROJECTION-SCHEMA-001` |
| `invalid-schema-type.json` | `SCHEMA-001` |

Negative fixture command exit status is successful only when the validator rejects the mutated pack with exactly the declared sorted error-ID set. The standalone test `tests/content-schema/validator.test.mjs` runs each fixture through the stable command and asserts that expected result and IDs.

## TDD and verification evidence

The validator test was written before the validator implementation. Initial RED: `node --test tests/content-schema/validator.test.mjs` failed because `content/schema/fixtures` did not yet exist. During implementation the positive fixture then failed with `GRAPH-ID-001`, `GRAPH-TARGET-001`, and `GRAPH-LINGUISTIC-CARDINALITY-001` due synthesis-fixture generation incorrectly creating new targets; correcting the fixture generation produced the intended valid positive case. A later RED exposed that invalid fixture expectations must compare complete error-ID sets, including deterministic referential follow-on errors. GREEN evidence follows.

### `node --test tests/content-schema/validator.test.mjs`

```text
✔ schema validation matches every fixture result and stable error ID (1383.22725ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1434.709292
```

### `pnpm schema:validate`

```text
$ node scripts/schema-validate.mjs
PASS invalid-arc-cardinality (expected fail, got fail)
  error IDs: GRAPH-ARC-001, GRAPH-EDITION-ARC-001, GRAPH-PACK-REF-001
  GRAPH-PACK-REF-001: Pack arcIds must exactly match ordered Arc records.
  GRAPH-ARC-001: Pack must contain exactly four Arcs.
  GRAPH-EDITION-ARC-001: Edition edition-22 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-23 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-24 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-25 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-26 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-27 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-28 has an invalid type/Arc relationship.
PASS invalid-evidence-subject (expected fail, got fail)
  error IDs: PROV-LINK-001, PROV-SUBJECT-001
  PROV-SUBJECT-001: Evidence link target-001-target-evidence has an unresolved subject or source.
  PROV-LINK-001: Target target-001 has invalid evidence link target-001-target-evidence.
PASS invalid-projection-workflow-field (expected fail, got fail)
  error IDs: PROJECTION-ALLOWLIST-001, PROJECTION-INTERNAL-001, PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions/0 must NOT have additional properties
  PROJECTION-ALLOWLIST-001: Edition projection contains a field outside its learner allowlist.
  PROJECTION-INTERNAL-001: Internal workflow field status at $.editions[0].
  PROJECTION-INTERNAL-001: Internal workflow value at $.editions[0].status.
PASS invalid-schema-type (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/locale must be string
PASS invalid-template-reference (expected fail, got fail)
  error IDs: GRAPH-TEMPLATE-001
  GRAPH-TEMPLATE-001: Puzzle edition-01-puzzle references an unsupported template version.
PASS invalid-transfer-cardinality (expected fail, got fail)
  error IDs: GRAPH-EDITION-REF-001, GRAPH-TRANSFER-001
  GRAPH-EDITION-REF-001: Edition edition-28 references invalid transfer prompt edition-28-review-5.
  GRAPH-TRANSFER-001: Pack must contain exactly one first-transfer prompt per target.
  GRAPH-TRANSFER-001: Target target-140 must have exactly one transfer prompt.
PASS valid-complete-pack (expected pass, got pass)
  error IDs: none
  template assignments: choice.v1=8, dialogue.v1=7, recall.v1=8, reorder.v1=7
```

The CLI output above records each fixture result and detailed deterministic errors for rejected mutations.

### `pnpm --offline schema:validate`

```text
$ node scripts/schema-validate.mjs
PASS invalid-arc-cardinality (expected fail, got fail)
  error IDs: GRAPH-ARC-001, GRAPH-EDITION-ARC-001, GRAPH-PACK-REF-001
  GRAPH-PACK-REF-001: Pack arcIds must exactly match ordered Arc records.
  GRAPH-ARC-001: Pack must contain exactly four Arcs.
  GRAPH-EDITION-ARC-001: Edition edition-22 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-23 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-24 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-25 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-26 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-27 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-28 has an invalid type/Arc relationship.
PASS invalid-evidence-subject (expected fail, got fail)
  error IDs: PROV-LINK-001, PROV-SUBJECT-001
  PROV-SUBJECT-001: Evidence link target-001-target-evidence has an unresolved subject or source.
  PROV-LINK-001: Target target-001 has invalid evidence link target-001-target-evidence.
PASS invalid-projection-workflow-field (expected fail, got fail)
  error IDs: PROJECTION-ALLOWLIST-001, PROJECTION-INTERNAL-001, PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions/0 must NOT have additional properties
  PROJECTION-ALLOWLIST-001: Edition projection contains a field outside its learner allowlist.
  PROJECTION-INTERNAL-001: Internal workflow field status at $.editions[0].
  PROJECTION-INTERNAL-001: Internal workflow value at $.editions[0].status.
PASS invalid-schema-type (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/locale must be string
PASS invalid-template-reference (expected fail, got fail)
  error IDs: GRAPH-TEMPLATE-001
  GRAPH-TEMPLATE-001: Puzzle edition-01-puzzle references an unsupported template version.
PASS invalid-transfer-cardinality (expected fail, got fail)
  error IDs: GRAPH-EDITION-REF-001, GRAPH-TRANSFER-001
  GRAPH-EDITION-REF-001: Edition edition-28 references invalid transfer prompt edition-28-review-5.
  GRAPH-TRANSFER-001: Pack must contain exactly one first-transfer prompt per target.
  GRAPH-TRANSFER-001: Target target-140 must have exactly one transfer prompt.
PASS valid-complete-pack (expected pass, got pass)
  error IDs: none
  template assignments: choice.v1=8, dialogue.v1=7, recall.v1=8, reorder.v1=7
```

The command imports the installed validator and reads local schema/fixture files only. It performs no remote schema lookup and no package resolution. `pnpm --offline` completed successfully with the dependencies already installed.

### `pnpm install --frozen-lockfile`

```text
✓ Lockfile passes supply-chain policies (verified 9m ago)
Lockfile is up to date, resolution step is skipped
Done in 37ms using pnpm v12.9.1
```

### `git diff --check`

```text
(no output; exit status 0)
```

No claim is made for unrelated application checks; this deliverable's acceptance verification is the schema fixture suite and lockfile consistency check.

## Change from ARC-00 v0

The v0 sample is explicitly partial and used legacy fields such as `packId`/`packVersion` and embedded puzzle `steps`. V1 formalizes typed records and adds locale/timezone/release-time, complete graph arrays, supported template references, answer variants, provenance/rights/review records, content-version records, and an explicit allowlisted learner projection. This is a new v1 contract; the v0 sample is not asserted to validate unchanged. No Day 08 template identity is inferred from the v0 sample.

## Review status and concerns

- Final independent data-contract review disposition is recorded at the end of this report; this implementation's author did not self-close review findings.
- `editionTimezone` is a nonempty string at schema level; a future validation layer should check it against an available IANA timezone database rather than assume JSON Schema can recognize current zone IDs.
- Calendar date syntax is structurally constrained by regex; real-calendar validity should be enforced in deterministic domain checks if dates are authored beyond this synthetic fixture.
- This work does not establish qualified Malay editorial quality, semantic truth, real-world rights, production portability across validators, learner suitability, or public release authorization.
- Issue #27 was not modified or closed.

## Fix round 1 — independent review findings 01–06

The following changes address the six S2 findings from the independent data-contract review. All added fixture copy and review evidence remain synthetic; editorial review records use `decision: "not-reviewed"`, and rights remain `unknown` with no permitted uses.

- **ARC-01-REVIEW-01:** Each Step now resolves its Target and must have sequence 1–5 in order. Daily Edition target sets must equal the ordered introducing Puzzle target set, and its ReviewPrompt targets must cover the same set and originate from that Edition. Every LinguisticRecord Target resolves; each Target's `introducedByStepId` resolves to its own target. Fixtures cover edition ownership swaps, missing synthesis-step Targets, noncontiguous sequence, and an orphan record.
- **ARC-01-REVIEW-02:** The learner projection schema and shared projection function now include the learner-safe HighlightRef fields `id`, `sparkId`, `targetId`, `locale`, scalar `startOffset`/`endOffset`, and `bodyChecksum`. Projection validation resolves every Spark HighlightRef to exactly one projected record and Target, checks NFC text, Unicode-scalar bounds, and SHA-256 body checksum. A negative fixture removes projected HighlightRefs.
- **ARC-01-REVIEW-03:** Fixture generation and validation now call the same explicit `projectLearnerPack` allowlist function. For a structurally valid pack, validation compares the supplied projection to the derived projection with deep equality. Negative fixtures empty the projection's Targets and change its pack identity.
- **ARC-01-REVIEW-04:** Evidence subjects now resolve through typed maps that include Steps. The positive pack contains a step EvidenceLink. Every declared editorial review reference on Target, LinguisticRecord, Spark, ReviewPrompt, and AnswerVariant must resolve and match both the typed subject and its ID; editorial review subjects must themselves resolve. Negative fixtures cover missing and wrong-subject review references. These checks do not infer approval.
- **ARC-01-REVIEW-05:** `contentVersions` has schema `minItems: 1`. Structural validation requires exactly one matching current Pack ContentVersion; additional version records may reference any schema-supported Arc, Edition, Target, Puzzle, Spark, or ReviewPrompt only if that entity resolves in the current pack. The synthetic positive pack includes both a pack and target version record. Empty and dangling entity-version fixtures fail. Prior-accepted-version comparison remains a separate immutability gate.
- **ARC-01-REVIEW-06:** Projection root and collection checks now guard object/array shapes before iteration and traversal. A null root and an object in place of the editions array produce `PROJECTION-SCHEMA-001` instead of a runtime exception.

Fix-round fixtures and exact expected IDs:

| Fixture | Expected error IDs |
|---|---|
| `invalid-edition-target-ownership.json` | `GRAPH-EDITION-OWNERSHIP-001`, `GRAPH-TRANSFER-OWNERSHIP-001` |
| `invalid-step-target-reference.json` | `GRAPH-TARGET-REF-001` |
| `invalid-step-sequence.json` | `GRAPH-STEP-SEQUENCE-001` |
| `invalid-orphan-linguistic-record.json` | `GRAPH-LINGUISTIC-REF-001` |
| `invalid-empty-projection-targets.json` | `PROJECTION-HIGHLIGHT-REF-001`, `PROJECTION-MISMATCH-001` |
| `invalid-projection-content.json` | `PROJECTION-MISMATCH-001` |
| `invalid-projection-highlight-reference.json` | `PROJECTION-HIGHLIGHT-REF-001`, `PROJECTION-MISMATCH-001` |
| `invalid-missing-editorial-review.json` | `REVIEW-REF-001` |
| `invalid-wrong-editorial-subject.json` | `REVIEW-SUBJECT-001` |
| `invalid-empty-content-versions.json` | `SCHEMA-001` |
| `invalid-version-entity-reference.json` | `VERSION-REF-001` |
| `invalid-null-projection.json` | `PROJECTION-SCHEMA-001` |
| `invalid-projection-collection-type.json` | `PROJECTION-SCHEMA-001` |

### Fix-round verification

`node --test tests/content-schema/validator.test.mjs`

```text
✔ schema validation matches every fixture result and stable error ID (2961.350708ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3014.167917
```

Both `pnpm schema:validate` and `pnpm --offline schema:validate` exited 0 and produced the same exact fixture output:

```text
$ node scripts/schema-validate.mjs
PASS invalid-arc-cardinality (expected fail, got fail)
  error IDs: GRAPH-ARC-001, GRAPH-EDITION-ARC-001, GRAPH-PACK-REF-001
  GRAPH-PACK-REF-001: Pack arcIds must exactly match ordered Arc records.
  GRAPH-ARC-001: Pack must contain exactly four Arcs.
  GRAPH-EDITION-ARC-001: Edition edition-22 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-23 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-24 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-25 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-26 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-27 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-28 has an invalid type/Arc relationship.
PASS invalid-edition-target-ownership (expected fail, got fail)
  error IDs: GRAPH-EDITION-OWNERSHIP-001, GRAPH-TRANSFER-OWNERSHIP-001
  GRAPH-EDITION-OWNERSHIP-001: Edition edition-01 new targets do not match its introducing puzzle steps.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-01 transfer prompts do not cover its new targets.
  GRAPH-EDITION-OWNERSHIP-001: Edition edition-02 new targets do not match its introducing puzzle steps.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-02 transfer prompts do not cover its new targets.
PASS invalid-empty-content-versions (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/contentVersions must NOT have fewer than 1 items
PASS invalid-empty-projection-targets (expected fail, got fail)
  error IDs: PROJECTION-HIGHLIGHT-REF-001, PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
  PROJECTION-HIGHLIGHT-REF-001: A projected Spark HighlightRef is missing, duplicated, mismatched, or has an invalid Target/span/checksum.
PASS invalid-evidence-subject (expected fail, got fail)
  error IDs: PROV-LINK-001, PROV-SUBJECT-001
  PROV-SUBJECT-001: Evidence link target-001-target-evidence has an unresolved subject or source.
  PROV-LINK-001: Target target-001 has invalid evidence link target-001-target-evidence.
PASS invalid-missing-editorial-review (expected fail, got fail)
  error IDs: REVIEW-REF-001
  REVIEW-REF-001: target target-001 references missing editorial review review-missing.
PASS invalid-null-projection (expected fail, got fail)
  error IDs: PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data must be object
PASS invalid-orphan-linguistic-record (expected fail, got fail)
  error IDs: GRAPH-LINGUISTIC-REF-001
  GRAPH-LINGUISTIC-REF-001: Linguistic record orphan-linguistic-record references missing target target-missing.
PASS invalid-projection-collection-type (expected fail, got fail)
  error IDs: PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions must be array
PASS invalid-projection-content (expected fail, got fail)
  error IDs: PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
PASS invalid-projection-highlight-reference (expected fail, got fail)
  error IDs: PROJECTION-HIGHLIGHT-REF-001, PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
  PROJECTION-HIGHLIGHT-REF-001: A projected Spark HighlightRef is missing, duplicated, mismatched, or has an invalid Target/span/checksum.
PASS invalid-projection-workflow-field (expected fail, got fail)
  error IDs: PROJECTION-ALLOWLIST-001, PROJECTION-INTERNAL-001, PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions/0 must NOT have additional properties
  PROJECTION-ALLOWLIST-001: Edition projection contains a field outside its learner allowlist.
  PROJECTION-INTERNAL-001: Internal workflow field status at $.editions[0].
  PROJECTION-INTERNAL-001: Internal workflow value at $.editions[0].status.
PASS invalid-schema-type (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/locale must be string
PASS invalid-step-sequence (expected fail, got fail)
  error IDs: GRAPH-STEP-SEQUENCE-001
  GRAPH-STEP-SEQUENCE-001: Puzzle edition-01-puzzle step edition-01-step-1 has sequence 2; expected 1.
PASS invalid-step-target-reference (expected fail, got fail)
  error IDs: GRAPH-TARGET-REF-001
  GRAPH-TARGET-REF-001: Step edition-29-step-1 references missing target target-missing.
PASS invalid-template-reference (expected fail, got fail)
  error IDs: GRAPH-TEMPLATE-001
  GRAPH-TEMPLATE-001: Puzzle edition-01-puzzle references an unsupported template version.
PASS invalid-transfer-cardinality (expected fail, got fail)
  error IDs: GRAPH-EDITION-REF-001, GRAPH-TRANSFER-001, GRAPH-TRANSFER-OWNERSHIP-001
  GRAPH-EDITION-REF-001: Edition edition-28 references invalid transfer prompt edition-28-review-5.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-28 transfer prompts do not cover its new targets.
  GRAPH-TRANSFER-001: Pack must contain exactly one first-transfer prompt per target.
  GRAPH-TRANSFER-001: Target target-140 must have exactly one transfer prompt.
PASS invalid-version-entity-reference (expected fail, got fail)
  error IDs: VERSION-REF-001
  VERSION-REF-001: Content version target-001-version-1 does not resolve to a supported entity in this pack.
PASS invalid-wrong-editorial-subject (expected fail, got fail)
  error IDs: REVIEW-SUBJECT-001
  REVIEW-SUBJECT-001: target target-001 references review target-001-review for another subject.
PASS valid-complete-pack (expected pass, got pass)
  error IDs: none
  template assignments: choice.v1=8, dialogue.v1=7, recall.v1=8, reorder.v1=7
```

`pnpm install --frozen-lockfile` (no dependency or lockfile changes in this fix round):

```text
✓ Lockfile passes supply-chain policies (verified 28m ago)
Lockfile is up to date, resolution step is skipped
Done in 42ms using pnpm v12.9.1
```

`git diff --check`: no output; exit status 0.

The round-2 reviewer recheck is recorded in the final review record below. This implementation did not close its own findings.

## Fix round 2 — residual ARC-01-REVIEW-01 ownership checks

Added the remaining reverse ownership checks and focused fixtures:

- `Target.introducedByStepId` must resolve to a Step for that Target whose owning Puzzle belongs to a `daily` Edition, and that Edition must list the Target in `newTargetIds`. A Target cannot cite a synthesis reuse step as its introduction.
- Every Puzzle's `editionId` must resolve to an Edition whose `puzzleInstanceId` points back to that exact Puzzle. Every Spark's `editionId` must resolve to an Edition whose `sparkId` points back to that exact Spark.
- The graph must contain exactly 30 Puzzle records and exactly 150 Puzzle Steps, plus exactly 30 Spark records. This complements the per-Edition one-Puzzle/one-Spark checks and rejects otherwise-valid orphans.
- New focused fixtures: `invalid-synthesis-introduction.json`, `invalid-orphan-puzzle.json`, and `invalid-orphan-spark.json`. The earlier `invalid-edition-target-ownership.json` now also expects `GRAPH-TARGET-INTRO-001`, since moving those Targets across Edition ownership also invalidates their introduction ownership.

The focused test first failed on the newly added orphan-Puzzle fixture before these checks were added: the validator returned only `PROJECTION-MISMATCH-001`, while the fixture expected Puzzle ownership and cardinality rejection. After implementation, all fixture expectations passed.

Fix-round expected IDs:

| Fixture | Expected error IDs |
|---|---|
| `invalid-synthesis-introduction.json` | `GRAPH-TARGET-INTRO-001` |
| `invalid-orphan-puzzle.json` | `GRAPH-PUZZLE-CARDINALITY-001`, `GRAPH-PUZZLE-EDITION-001` |
| `invalid-orphan-spark.json` | `GRAPH-SPARK-CARDINALITY-001`, `GRAPH-SPARK-EDITION-001` |
| `invalid-edition-target-ownership.json` | `GRAPH-EDITION-OWNERSHIP-001`, `GRAPH-TARGET-INTRO-001`, `GRAPH-TRANSFER-OWNERSHIP-001` |

`node --test tests/content-schema/validator.test.mjs`:

```text
✔ schema validation matches every fixture result and stable error ID (3331.669917ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3377.525917
```

Both `pnpm schema:validate` and `pnpm --offline schema:validate` exited 0 with the following exact output:

```text
$ node scripts/schema-validate.mjs
PASS invalid-arc-cardinality (expected fail, got fail)
  error IDs: GRAPH-ARC-001, GRAPH-EDITION-ARC-001, GRAPH-PACK-REF-001
  GRAPH-PACK-REF-001: Pack arcIds must exactly match ordered Arc records.
  GRAPH-ARC-001: Pack must contain exactly four Arcs.
  GRAPH-EDITION-ARC-001: Edition edition-22 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-23 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-24 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-25 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-26 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-27 has an invalid type/Arc relationship.
  GRAPH-EDITION-ARC-001: Edition edition-28 has an invalid type/Arc relationship.
PASS invalid-edition-target-ownership (expected fail, got fail)
  error IDs: GRAPH-EDITION-OWNERSHIP-001, GRAPH-TARGET-INTRO-001, GRAPH-TRANSFER-OWNERSHIP-001
  GRAPH-EDITION-OWNERSHIP-001: Edition edition-01 new targets do not match its introducing puzzle steps.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-01 transfer prompts do not cover its new targets.
  GRAPH-EDITION-OWNERSHIP-001: Edition edition-02 new targets do not match its introducing puzzle steps.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-02 transfer prompts do not cover its new targets.
  GRAPH-TARGET-INTRO-001: Target target-001 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-002 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-003 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-004 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-005 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-006 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-007 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-008 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-009 must resolve from a matching step in its introducing daily Edition.
  GRAPH-TARGET-INTRO-001: Target target-010 must resolve from a matching step in its introducing daily Edition.
PASS invalid-empty-content-versions (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/contentVersions must NOT have fewer than 1 items
PASS invalid-empty-projection-targets (expected fail, got fail)
  error IDs: PROJECTION-HIGHLIGHT-REF-001, PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
  PROJECTION-HIGHLIGHT-REF-001: A projected Spark HighlightRef is missing, duplicated, mismatched, or has an invalid Target/span/checksum.
PASS invalid-evidence-subject (expected fail, got fail)
  error IDs: PROV-LINK-001, PROV-SUBJECT-001
  PROV-SUBJECT-001: Evidence link target-001-target-evidence has an unresolved subject or source.
  PROV-LINK-001: Target target-001 has invalid evidence link target-001-target-evidence.
PASS invalid-missing-editorial-review (expected fail, got fail)
  error IDs: REVIEW-REF-001
  REVIEW-REF-001: target target-001 references missing editorial review review-missing.
PASS invalid-null-projection (expected fail, got fail)
  error IDs: PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data must be object
PASS invalid-orphan-linguistic-record (expected fail, got fail)
  error IDs: GRAPH-LINGUISTIC-REF-001
  GRAPH-LINGUISTIC-REF-001: Linguistic record orphan-linguistic-record references missing target target-missing.
PASS invalid-orphan-puzzle (expected fail, got fail)
  error IDs: GRAPH-PUZZLE-CARDINALITY-001, GRAPH-PUZZLE-EDITION-001
  GRAPH-PUZZLE-CARDINALITY-001: Pack must contain exactly 30 puzzles and 150 steps.
  GRAPH-PUZZLE-EDITION-001: Puzzle orphan-puzzle is not the Puzzle owned by its Edition edition-missing.
PASS invalid-orphan-spark (expected fail, got fail)
  error IDs: GRAPH-SPARK-CARDINALITY-001, GRAPH-SPARK-EDITION-001
  GRAPH-SPARK-CARDINALITY-001: Pack must contain exactly 30 Sparks.
  GRAPH-SPARK-EDITION-001: Spark orphan-spark is not the Spark owned by its Edition edition-missing.
PASS invalid-projection-collection-type (expected fail, got fail)
  error IDs: PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions must be array
PASS invalid-projection-content (expected fail, got fail)
  error IDs: PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
PASS invalid-projection-highlight-reference (expected fail, got fail)
  error IDs: PROJECTION-HIGHLIGHT-REF-001, PROJECTION-MISMATCH-001
  PROJECTION-MISMATCH-001: Learner projection does not equal the explicit allowlist projection of this pack.
  PROJECTION-HIGHLIGHT-REF-001: A projected Spark HighlightRef is missing, duplicated, mismatched, or has an invalid Target/span/checksum.
PASS invalid-projection-workflow-field (expected fail, got fail)
  error IDs: PROJECTION-ALLOWLIST-001, PROJECTION-INTERNAL-001, PROJECTION-SCHEMA-001
  PROJECTION-SCHEMA-001: Learner projection failed its allowlist schema: data/editions/0 must NOT have additional properties
  PROJECTION-ALLOWLIST-001: Edition projection contains a field outside its learner allowlist.
  PROJECTION-INTERNAL-001: Internal workflow field status at $.editions[0].
  PROJECTION-INTERNAL-001: Internal workflow value at $.editions[0].status.
PASS invalid-schema-type (expected fail, got fail)
  error IDs: SCHEMA-001
  SCHEMA-001: JSON Schema rejected pack: data/locale must be string
PASS invalid-step-sequence (expected fail, got fail)
  error IDs: GRAPH-STEP-SEQUENCE-001
  GRAPH-STEP-SEQUENCE-001: Puzzle edition-01-puzzle step edition-01-step-1 has sequence 2; expected 1.
PASS invalid-step-target-reference (expected fail, got fail)
  error IDs: GRAPH-TARGET-REF-001
  GRAPH-TARGET-REF-001: Step edition-29-step-1 references missing target target-missing.
PASS invalid-synthesis-introduction (expected fail, got fail)
  error IDs: GRAPH-TARGET-INTRO-001
  GRAPH-TARGET-INTRO-001: Target target-001 must resolve from a matching step in its introducing daily Edition.
PASS invalid-template-reference (expected fail, got fail)
  error IDs: GRAPH-TEMPLATE-001
  GRAPH-TEMPLATE-001: Puzzle edition-01-puzzle references an unsupported template version.
PASS invalid-transfer-cardinality (expected fail, got fail)
  error IDs: GRAPH-EDITION-REF-001, GRAPH-TRANSFER-001, GRAPH-TRANSFER-OWNERSHIP-001
  GRAPH-EDITION-REF-001: Edition edition-28 references invalid transfer prompt edition-28-review-5.
  GRAPH-TRANSFER-OWNERSHIP-001: Edition edition-28 transfer prompts do not cover its new targets.
  GRAPH-TRANSFER-001: Pack must contain exactly one first-transfer prompt per target.
  GRAPH-TRANSFER-001: Target target-140 must have exactly one transfer prompt.
PASS invalid-version-entity-reference (expected fail, got fail)
  error IDs: VERSION-REF-001
  VERSION-REF-001: Content version target-001-version-1 does not resolve to a supported entity in this pack.
PASS invalid-wrong-editorial-subject (expected fail, got fail)
  error IDs: REVIEW-SUBJECT-001
  REVIEW-SUBJECT-001: target target-001 references review target-001-review for another subject.
PASS valid-complete-pack (expected pass, got pass)
  error IDs: none
  template assignments: choice.v1=8, dialogue.v1=7, recall.v1=8, reorder.v1=7
```

No dependencies or lockfile entries changed in this fix round, so the frozen-install check was not rerun.

### Minor report discrepancy for final branch triage

**ARC-01-REVIEW-07 — Minor. Author disposition: corrected in this revision.** The report now accurately describes the two synthetic records as `not-reviewed` and explicitly states they are not evidence of review or approval. Independent recheck of the wording and exact revised report is pending.

## Final independent review record

The same independent reviewer, `/root/arc01_reviewer`, recorded this sequence:

1. Initial review of `cc6be21` found S2 findings ARC-01-REVIEW-01 through ARC-01-REVIEW-06.
2. Round-1 recheck at `2b40288` found 02–06 addressed and left 01 open.
3. Round-2 recheck approved exact head `8c837871605e73c9bcb238dee182970a4c526e37`, found 01 addressed, closed all six S2 findings, and found no new Critical or Important breakage.

Acceptance is scoped to the schema and validation contract only. The reviewer confirms this work does not establish language accuracy, rights clearance, learner validation, or release. Issue acceptance is not public release approval. ARC-01-REVIEW-07 was deferred at that historical review revision and is corrected in the current candidate; independent recheck is pending in this task's final review packet. Issue #27 is open for this correction and protected-PR integration.

Evidence-only packet update verification: `git diff --check` produced no output and exited 0. No schema, validator, or fixture semantics changed in this record update.


## Accepted ARC-00 dependency

This ARC-01 task is based on accepted ARC-00 PR #36 merge `d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7`. The exact accepted inputs are: review packet `artifacts/ARC-00/README.md`, Git blob `c58760ed5ccda34467e2850d503ad3a5bcc1ab72`, SHA-256 `38de19738f7981805d094dd7035ceb267302fd7ed1fa7b17463a3b9f9f284924`; partial design-only sample `content/packs/arc-00-portable-sample.v0.json`, blob `ed4595063343e23f00791ba7eae4e65c5b8e2558`, SHA-256 `b21e6321a0242fde5fd708f21685ef9e41858645f5ae55e4f810c4f4ddaf3d08`; and portable architecture map `docs/planning/01-portable-architecture.md`, blob `467121b6cce819554d8a5a0f6a22fbf3a2d4fb7e`, SHA-256 `adf041f8c8c1afa567e065653848faeb16f1267860247b26e3f99f07b6aca7e3`. The Day 08 template identity in the sample remains unresolved.

The earlier Issue #27 acceptance comment mentioned a `REV-08` in addition to the tracked REV-07 finding, but no REV-08 finding with evidence is present in the original review packet or report. This record does not invent a finding; the independent integration reviewer should confirm this reconciliation and note any correction needed to the historical Issue comment.
