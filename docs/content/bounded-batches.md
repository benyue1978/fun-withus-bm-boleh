# Bounded public curriculum batches

The [v1 contract](../../content/schema/bounded-batch.v1.0.0.schema.json) wraps a v1.3 content pack. A daily batch contains one seven-lesson arc with eight new targets and sixteen distinct transfer contexts per lesson. A synthesis batch contains four lessons, introduces no targets or transfer prompts, and resolves its targets against earlier accepted daily batches. Both use the same entity schema and graph checks as the full pack. The bounded validator also checks NFC, scalar highlight offsets, body hashes, 180–250 Unicode-word-token stories, version checksums and recorded rights and provenance.

Run from the repository root with Node and the pinned dependencies installed.

```sh
node tools/content-operations/validate-bounded-batch.mjs path/to/batch.json
node --test tests/content-operations/bounded-batch.test.mjs
```

The handoff binds the SHA-256 of UTF-8 `JSON.stringify(pack)`, scope, source Issue, distinct author and reviewer identities and run IDs, and the five review lenses. Dependency pins contain repository-relative paths, byte hashes and recorded revisions. Synthesis pins each prior batch and its accepted review receipt. A receipt records the batch hash, scope, reviewer and run ID, verdict, lenses, findings and evidence reference. The coordinator must verify actual dispatch and review evidence independently. The validator checks recorded assertions and bytes only.

The result `valid-internal-batch` permits internal assembly work only. It carries no projection or release authority. Assemble the eight daily arcs and four synthesis lessons into the complete v1.3 pack, resolve all references, remove duplicate shared entities, recompute immutable version checksums, and run the unchanged full schema, audit, independent review and release gate. A partial batch cannot pass the full gate. Qualified language review, rights clearance and learner validation remain separate public-beta decisions.

Synthetic fixture rights and reviewer IDs are test data only. Unknown, expired or revoked rights block the bounded result. The validator cannot establish semantic transfer distinctness, language accuracy, legal clearance or whether an agent actually reviewed content.

The bounded graph validator is versioned separately in scripts/schema-validate-bounded-v1.mjs. The full v1.3 validator and historical release evidence remain byte-pinned. Changes to either contract require independent review.

## Observed handoffs without exposed run IDs

Use the [v1.1 contract](../../content/schema/bounded-batch.v1.1.0.schema.json) only when the execution environment does not expose model-run IDs. Set both run IDs to null and `runIdAvailability` to `unavailable`. Do not substitute an actor name, commit, or invented value for a run ID.

The coordinator records separate pinned author and reviewer trace JSON files. Each trace contains `formatVersion: 1`, `kind` (author or reviewer), `actorId`, `roleId`, `scopeId`, `sourceIssue`, `contentSha256`, `runId: null`, `runIdAvailability: unavailable`, `observedBy`, a factual `observation`, and an `artifact` pin to the structured handoff index. The artifact is a JSON index with `formatVersion: 1`, `kind`, `actorId`, `roleId`, `scopeId`, `sourceIssue`, `contentSha256`, a `content` pin to the pack JSON and an `evidence` pin to the actual handoff or review report. The reviewer index also carries `verdict: pass`, the five `lenses` and `findings` with IDs, severities and dispositions. The pack hash is computed from UTF-8 `JSON.stringify(pack)`. Both traces identify the same independent coordinator. Preserve the dispatch and review evidence available to that coordinator. A synthesis receipt for a v1.1 batch also records `reviewerTraceSha256`.

The validator checks bindings and hashes. The coordinator must verify the actual dispatches, reviewer independence, evidence and findings. Recorded observations cannot prove that a model performed a review. The v1.0 contract remains unchanged for historical batches with exposed run IDs. Both versions retain identical rights and content checks.
