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

## Assembled internal candidate

The nine accepted inputs are pinned in `candidate-manifest.json`. The
assembled files are in `candidate/` and their byte hashes are in
`SHA256SUMS`. The candidate contains 60 editions, 448 targets, 896 transfer
prompts, 60 Sparks and 195 source and rights records. Each of the four
templates occurs 15 times. The full structural audit passes with
`REVIEW-STATUS-001` retained as a public-release blocker. No editorial approval
or public release is inferred.

The 11 adaptations and their original and proposed puzzles, source evidence,
wording changes and provisional register mappings are recorded in
`adaptation-review-packet.json`. Source target registers remain unreviewed.
The learner views omit option register metadata. The independent review is
recorded separately.

Reproduce into a new directory and compare the bytes.

```sh
node tools/content-operations/assemble-public-candidate-cli.mjs artifacts/PACK-04/candidate-manifest.json /tmp/new-pack-04-candidate
diff -qr artifacts/PACK-04/candidate /tmp/new-pack-04-candidate
node tools/content-operations/prepare-adaptation-review.mjs artifacts/PACK-04/candidate-manifest.json /tmp/new-pack-04-review.json
cmp artifacts/PACK-04/adaptation-review-packet.json /tmp/new-pack-04-review.json
shasum -a 256 -c artifacts/PACK-04/SHA256SUMS
node --test tests/pack-04-evidence.test.mjs tests/pack-04-adaptations.test.mjs tests/pack-04-real-candidate.test.mjs
```

The canonical pack checksum and byte hashes differ because the candidate
contains formatted JSON. The source and rights records are internal evidence.
The candidate is intended for local evaluation only.
