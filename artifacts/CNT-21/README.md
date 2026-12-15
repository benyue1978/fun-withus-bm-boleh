# CNT-21 · Days 08–15 internal evidence

[Issue #180](https://github.com/benyue1978/fun-withus-bm-boleh/issues/180) requests a portable, per-subject evidence sidecar. This packet records provisional internal agent assessments of the original drafts and the separately reviewed answer-integrity corrections. It preserves historical objects, editorial records and source rights. No original draft is rewritten.

## Files

- [evidence.json](evidence.json) contains individual subject hashes, source paths and revisions, reviewer identities, decisions, specific observations, lexical evidence links, source permissions and findings. Superseding objects retain pointers to the original hashes.
- [notes.json](notes.json) holds the target-level observations used to build the subject records.
- [accepted-dependencies.json](accepted-dependencies.json) binds the accepted merge revisions. [input-revisions.json](input-revisions.json) pins the exact bytes of historical inputs, schemas, skills and supporting records.
- [cnt09-independent-evidence.md](cnt09-independent-evidence.md) is the separate reviewer evidence for the Day 15 Spark and its five highlights. Its author is distinct from the Spark author. The copied Markdown removes trailing whitespace only; the original reviewer file SHA256 is `3c4270270dc2e0e0244dc69074d4373f6470423b8cfb0d666505aecff9734940`.
- [cnt26-final-review.json](cnt26-final-review.json) is the independent review of the corrections accepted in [#189](https://github.com/benyue1978/fun-withus-bm-boleh/pull/189).
- [cnt28-final-review.json](cnt28-final-review.json) is the independent review of the Day 14 ordering correction in CNT-28. Its Day 27 and Day 30 findings are outside this packet’s content scope.
- [verify-archive.sh](verify-archive.sh) replays the staged tree without Git history. [verification.json](verification.json) records the executed checks.
- [build.mjs](build.mjs) reproduces the sidecar. [validate.mjs](validate.mjs) checks coverage, hashes, source links, permissions, actor separation and finding dispositions. [SHA256SUMS](SHA256SUMS) covers the packet files.

## Reproduce

Run from the repository root with the repository's pinned Node version.

```sh
node artifacts/CNT-21/build.mjs --check
node artifacts/CNT-21/validate.mjs --self-test
shasum -a 256 -c artifacts/CNT-21/SHA256SUMS
```

To regenerate the sidecar after an authorized evidence change, run `node artifacts/CNT-21/build.mjs` and refresh the packet checksums. The validator also verifies revision bytes through Git when available. In an extracted Git archive it verifies the pinned file bytes without requiring a Git directory. The self-test deliberately corrupts an object hash, changes the reviewer to the source author and removes a required record.

[source-checks.txt](source-checks.txt) records the online recheck. After staging the packet, run `sh artifacts/CNT-21/verify-archive.sh` to replay the staged Git archive without Git history.

The optional online source checks are `python3 artifacts/CNT-06/verify-sources.py` and `python3 artifacts/CNT-08/verify-sources.py`. The historical scan check also requires `pdftotext`. These check pinned source bytes, lexical senses and attribution scope. Network availability is required.

## Scope and limits

Each original source permission is limited to the recorded lexical facts. The historical Crawfurd reference is scoped to independently expressed lexical facts from the original work, with no scan, transcription or source wording in the learner projection. Its term analysis and jurisdiction limits are retained in the source record. Wikidata CC0 applies to structured lexical data.

Original examples, tasks and narratives remain pending rights reconciliation and limited to internal draft evaluation. The sidecar does not authorize their inclusion in a learner projection. Qualified Malay editorial approval, public rights clearance and real learner validation remain outstanding. The evidence and answer data stay outside learner assets and projections. The validator verifies records and hashes and cannot prove linguistic truth or that a human reviewed them.
