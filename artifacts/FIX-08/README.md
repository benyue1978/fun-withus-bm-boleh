# FIX-08 observed full-pack review

Issue [#274](https://github.com/benyue1978/fun-withus-bm-boleh/issues/274) adds the version 2 full-pack review contract and public authorization integration. The historical version 1 report and v1.3 content contract remain available. The checked-in public release configuration remains disabled.

## Coordinator handoff

Use `content/reviews/review-report.v2.schema.json` for a full-pack report. Record distinct actual author and reviewer actor IDs, the required role IDs, `runId: null` and `runIdAvailability: "unavailable"` when the environment exposes no run ID. This version only supports unavailable run IDs. Bind all five lenses, findings and reviewer rechecks to the exact content hash. A passing report cannot leave a blocking finding open.

The separately pinned bindings document carries `observedHandoff` with `reportSha256`, `author` and `reviewer`. The report digest is SHA-256 of UTF-8 `JSON.stringify(report)` after parsing the report. Each role pin contains a repository-relative path, byte SHA-256 and 40-character revision. The bindings `revisions` map must include every observation, artifact and evidence path as well as schema and dependency revisions.

Each trace records format version 1, kind, actor and role IDs, source Issue, content and report hashes, null run ID and unavailable status, the observing coordinator ID and a description of the observed dispatch. It pins a separate artifact with the same identity, Issue and hashes. That artifact pins role-specific evidence containing the same bindings and a description. Reviewer evidence additionally records the report verdict, ordered lens IDs and findings with rechecks. The coordinator must observe the actual work and preserve the evidence. Hash checks cannot establish identity or prove independent execution.

Public authorization still requires the build fingerprint, content, report and bindings pins and separate editorial, rights, pilot, privacy, QA and rollback approvals. Production deployment remains separately blocked. No actual full-pack approval or launch authorization is supplied here.

## Verification

The synthetic full-pack test exercises public authorization and rejects stale, substituted, self-review and invented run-ID records. Run `node --test tests/public-observed-review.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs`. Synthetic approvals are fixtures only.

## Coordinator validation

Use `validateObservedPublicRun` from `tools/content-operations/public-v2.mjs` with a version 2.0.0 coordinator record. The CLI in `public-v1.3.mjs` dispatches by record version. Version 2 events retain observed dispatch IDs and evidence while model run IDs are null with unavailable status. The record includes the observed handoff and pins the v2 schema, gate, traces, artifacts and evidence in its dependencies. The existing version 1.3.0 path remains available. The v2 report and gate are included in the build fingerprint.
