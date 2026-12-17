# PACK-04 observed handoff preparation

The evidence manifests cite immutable Git revisions for the exact pack and
original handoff/review records. Observation text identifies the source of
dispatch information and the coordinator's inspection. A null run ID means
the platform did not expose one. These records do not authorize publication.

The preparation tool takes a coordinator-supplied manifest. It cannot
authenticate observations, actor identities, language quality or rights. It
checks structured evidence against the pack and rejects unresolved blocking
findings. Markdown review dispositions require manual verification against the
cited review and exact revision before recording a manifest.

For each accepted scope, run the following from the repository root. Commit
each stage before using its full Git revision in the next stage.

```sh
node tools/content-operations/prepare-bounded-evidence.mjs artifacts artifacts/PACK-04/evidence-manifests/02A.json
node tools/content-operations/prepare-bounded-evidence.mjs traces artifacts/PACK-04/evidence-manifests/02A.json <artifact-commit>
node tools/content-operations/prepare-bounded-evidence.mjs seal artifacts/PACK-04/evidence-manifests/02A.json <trace-commit>
node --test tests/pack-04-evidence.test.mjs
```

The seal stage validates the bounded batch. Receipt acceptance reflects the
recorded independent agent review only. Qualified Malay editing, rights
clearance and learner validation remain separate public-beta gates.
