# PILOT-06 · 60-lesson research handoff

Issue [#308](https://github.com/benyue1978/fun-withus-bm-boleh/issues/308) aligns the [pilot protocol](../../docs/research/public-pilot-protocol.md) and [editor brief](../../docs/research/malay-editor-review-brief.md) with [launch readiness](../../docs/planning/launch-readiness.md).

The closed beta targets 20–30 learners over 14 days. Day 30 is a separate optional observation when consent and complete coverage allow it. Discovery, concept and formative studies remain separate. The nine language packets cover eight seven-lesson arcs and four synthesis lessons.

The content checksum is `2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c`. The pack file SHA-256 is `2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e`.

No recruitment, consent, participant results, qualified editorial approval, rights clearance or launch authorization is recorded. The synthetic metrics tests validate calculations only.

## Verification

```sh
shasum -a 256 artifacts/PACK-04/candidate/pack.json
cat artifacts/PACK-04/candidate/checksum.json
node --test tests/pilot-metrics/metrics.test.mjs
git diff --check
```
