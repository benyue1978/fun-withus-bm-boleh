# CNT-01 — Editions 01–03 target graph

Issue [#121](https://github.com/benyue1978/fun-withus-bm-boleh/issues/121) requests the target graph and allocation only. The [draft graph](../../content/drafts/cnt-01-target-graph.json) contains 15 targets, 30 original example records, 45 evidence links, 15 source records and 15 rights records. The [allocation](allocation.json) assigns five targets per edition and names the first-step IDs for CNT-03. Those steps, Sparks and transfer prompts are not authored here.

## Evidence and limits

The source links are DBP/PRPM dictionary searches for the lexical form. Each claim is limited to the indicated sense. The examples are original provisional sentences, not dictionary quotations. Lexical lookup does not establish naturalness, register, regional suitability or permission to reuse source material. All rights remain unknown and all targets are unreviewed. A different agent must review the exact graph and record findings and rechecks. No qualified Malay approval or learner validation is claimed.

The [author manifest](author-manifest.json) binds the output and dependency bytes. The builder checks individual records against the accepted v1.2.0 schema definitions and verifies IDs, evidence links and allocations. It validates a partial graph, so full pack audit and release evaluation require the later puzzle and Spark/transfer deliverables. Candidate use remains blocked. No learner projection is generated.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-01/build.mjs
git diff --check
```

The author actor is /root/eng04_finish. The runtime did not expose a model run ID. Keep the graph, manifest and allocation in internal repository artifacts. Public beta requires separate qualified language review, rights clearance and real learner validation.
