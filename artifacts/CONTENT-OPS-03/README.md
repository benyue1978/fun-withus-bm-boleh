# CONTENT-OPS-03 — Internal release eligibility

Issue [#7](https://github.com/benyue1978/fun-withus-bm-boleh/issues/7) adds a deterministic [gate](../../tools/content-release/gate.mjs), [synthetic fixtures](../../tools/content-release/fixtures.mjs) and [test report](test-report.json). The existing content-audit command runs the gate self-test. CI also builds the production bundle and checks for workflow markers in the bundle and projected fixture.

## Reproduce

```sh
pnpm install --frozen-lockfile
pnpm content-audit
node --test tests/content-release/gate.test.mjs
node tools/content-release/report.mjs
git diff --check
```

Use `node tools/content-release/report.mjs --write` to refresh the deterministic report after reviewing changes. The fixture derives from the accepted v1.2 synthetic conformance pack. Its actor IDs, rights and editorial decisions are simulated test data. No CNT content, qualified editor approval, actual rights clearance or learner validation is supplied.

## Evaluate a candidate

```sh
pnpm content-audit -- --release-report <review-report.json> --release-bindings <bindings.json>
```

The bindings JSON supplies `sourceIssue` and a `revisions` map from repository-relative artifact paths to the accepted 40-character revision IDs. The report follows [the review schema](../../content/reviews/review-report.schema.json). Its content path points to a JSON content pack, and its SHA-256 covers the exact file bytes. Schema and dependency pins must match the separately supplied revisions and current file hashes. Skill paths, versions and hashes are checked. Include content and dependency paths in `artifactPaths`. The release operator owns the bindings and must establish their provenance. The gate checks recorded revisions against bindings and bytes, and does not attest Git history.

An optional `editorEvidence` object in bindings contains `path`, `sha256` and `qualification` set to `qualified-malay-editor`. Matching evidence is recorded as unverified. Without it the result is `not-assessed`. Neither state authorizes public beta. Qualified Malay-editor review, rights clearance and learner validation remain separate public-beta gates.

A passing command returns internal `release-eligible` only. Add `--write-projection <path>` to write the allowlisted projection after a pass. A blocked result exits 2 and writes no projection. The structural audit is recomputed from the pack and its generated projection and evaluator. The projection uses the existing versioned allowlist. No command marks a pack released or deploys it.

## Stable codes

| Code | Meaning |
| --- | --- |
| REPORT-MALFORMED | Review schema failed |
| STALE-CONTENT, STALE-SCHEMA, STALE-AUTHOR-SKILL, STALE-REVIEWER-SKILL, STALE-DEPENDENCY | Byte, version or revision mismatch |
| SELF-REVIEW | Recorded author and reviewer IDs match or are empty |
| LENS-MISSING:<lens ID>, LENS-BLOCKED | Required lens absent or not passed |
| SOURCE-ISSUE-MISSING, HANDOFF-MISSING, DEPENDENCY-MISSING, ARTIFACT-MISSING | Missing source or handoff evidence |
| FINDING-REFERENCE, FINDING-BLOCKING, REVIEW-BLOCKED | Invalid finding links, unresolved S1/S2, or blocked review |
| RIGHTS-UNKNOWN, RIGHTS-REVOKED | Recorded usage or rights do not permit projection |
| GRAPH-AUDIT-FAILED | Structural or recorded-field audit failed |
| EDITOR-EVIDENCE-INVALID | Supplied editor evidence cannot be bound |
| PROJECTION-WORKFLOW-001 | Internal fields found in a projection |

The five lens IDs are defined in the review schema and gate. A fixed S1/S2 requires a verified recheck bound to the current content hash and a reviewer distinct from the author. The gate cannot prove actual independence or review performance, semantic truth, Malay accuracy, or legal rights. Dates on rights records are not interpreted as current grants. Records with expiry or revocation fields are conservatively blocked pending a separately defined effective-date policy.

Review and eligibility records remain internal. The bundle test scans the built JavaScript for fixture actor IDs and workflow markers and checks the generated projection recursively. It does not establish linguistic quality or public release readiness.
