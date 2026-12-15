# CONTENT-OPS-01 author handoff

Issue [#5](https://github.com/benyue1978/fun-withus-bm-boleh/issues/5) demonstrates a bounded agent authoring workflow. The portable skill is [`skills/bm-boleh-content-author/SKILL.md`](../../skills/bm-boleh-content-author/SKILL.md); its companion is the [authoring guide](../../docs/content/authoring-guide.md).

## Reproduce

From the repository root, with the pinned Node and pnpm versions installed:

```sh
node artifacts/CONTENT-OPS-01/build-sample.mjs
node artifacts/CONTENT-OPS-01/build-sample.mjs --out /tmp/bm-boleh-content-ops-01
```

The first command reconstructs and audits the pack, projection and evaluator in a temporary directory, compares the result to [`validation-report.json`](validation-report.json), then removes the temporary files. The second retains those files at the given path. The script verifies all input SHA-256 and Git blob pins before applying the patch. To intentionally refresh the report after reviewing changed inputs, run with `--write-report` and review the resulting diff.

The [author packet](sample-author-packet.v1.2.0.json) is a compact internal patch, not a standalone pack. The v1.2 contract requires 30 editions, 150 steps and 140 targets, so the builder uses the pinned complete synthetic conformance fixture as scaffolding rather than copying its 1.3 MB into this task. It inserts the Day 08 target and step, links the source and rights record, and swaps the two synthetic template assignments to preserve the 7–8 assignment distribution. The remaining steps, linked linguistic records, Spark and transfer are synthetic scaffolding. The Spark highlight and version checksums are recomputed. None of the scaffold is learner content.

The generated pack is `content-ops-01-sample-pack` version `1.2.1`, with content version `content-ops-01-sample-pack-version-1` and puzzle version `edition-08-puzzle-01-version-1`. The report records canonical checksums and byte hashes of all three generated outputs, along with the packet and builder hashes. The generated projection is for local validation only; it must not be published or bundled.

## Evidence and limits

- `/root/contentops01_sample_author` authored the patch using skill revision `b6b07ec10f826d252e3831e23a684eb2b3c91634`. The runtime exposed the actor ID but no model run ID; the packet records that limit. The exact skill, schema, template, design fixture and base fixture pins are in the packet.
- The DBP/PRPM entry for *bungkus* supports the general wrapped/packaged sense only. Its [entry](https://prpm.dbp.gov.my/Cari1?d=178260&keyword=bungkus) was accessed on 2026-12-15; the bounded research record is in [DES-02](../DES-02/README.md). No permission to reproduce source text was established. The dialogue, register, hints and feedback remain unverified. No transfer answer was authored or verified.
- `node artifacts/CONTENT-OPS-01/build-sample.mjs --write-report` produced structural **pass**, candidate **blocked**. `PROV-USAGE-001` and `WORDCOUNT-SPARK-001` remain audit errors from the synthetic scaffold and unknown source usage; `REVIEW-STATUS-001` and `RIGHTS-STATUS-001` remain blockers. The audit checks recorded fields and structure only. It does not prove linguistic accuracy, reviewer qualification, rights or learner validation.
- Workflow and source metadata remain in this internal packet and evidence. The generated learner projection is allowlisted by the v1.2 projection tool and is checked against its schema and the expected projection. The evaluator routes are provisional structural hypotheses.

## Independent review

`/root/contentops01_skill_independent_review` approved the skill and guide at `b6b07ec10f826d252e3831e23a684eb2b3c91634`. `/root/contentops01_packet_review` reviewed the first packet (`4f617f9f…`), requested typed schema fragments, provenance and version pins, and rechecked the fixes. `RECHECK-R1` (S2) identified workflow language in proposed learner feedback; the author removed it and corrected locale tags and target register. The reviewer passed packet `6fadda5eb72f99c090a30490ea5952b5ef20ed0191f44e6c60ebc73bb531e18c`.

The final integration review **passed** at `446a89b43311486ab1bdcc431e330bef57f21179`, packet SHA-256 `191032508930fa4d9d17e292c9968bc7d067bfca643eb12641a5e35504b5e16f`. The reviewer reproduced all three output hashes, checked neutral option IDs and feedback references, found no workflow keys in the projection, and confirmed the documented audit blockers and claim limits. No blocking findings remain for this workflow demonstration.
