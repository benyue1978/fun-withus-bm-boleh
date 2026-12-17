# PACK-03 — Internal candidate assembly

Issue [#281](https://github.com/benyue1978/fun-withus-bm-boleh/issues/281). Previously labeled PACK-01 during intake. The existing PACK-01 production bundle remains unchanged.

The assembler accepts exactly eight ordered daily batches and one synthesis batch. Each entry pins the bounded envelope, independent acceptance receipt and authored word-challenge sidecar by byte SHA-256 and revision. The synthesis envelope must reference the same eight accepted inputs. The bounded validator checks the coordinator traces and dependencies.

Run from the repository root with a coordinator-authored manifest:

```sh
node tools/content-operations/assemble-public-candidate-cli.mjs path/to/manifest.json path/to/new-candidate-directory
node --test tests/public-candidate-assembly.test.mjs
```

The manifest is an object with an `entries` array. Each entry has `batch`, `receipt` and `wordChallenges` pins, each containing repository-relative `path`, byte `sha256` and `revision`. Use actual observed and accepted artifacts. The output directory must not exist. Output is internal and must not be copied into a public deployment automatically.

Source and rights IDs are namespaced by batch. The curriculum plan assigns 15 lessons to each of four templates. Two supported historical authoring patterns are adapted to that plan. The adaptation report includes before and after puzzle checksums, resulting steps, provisional assumptions and the required independent semantic review status. Unsupported conversions fail closed. Review every adapted prompt, distractor, answer route and register in context before accepting the candidate.

The full audit may report missing per-subject editorial approvals. These are retained as blockers. Batch agent review and deterministic checks cannot establish Malay fluency, rights clearance or learner outcomes. The public release gate and explicit launch decision remain separate.
