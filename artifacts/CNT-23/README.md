# CNT-23 · Days 25–28 internal candidate evidence

[Issue #182](https://github.com/benyue1978/fun-withus-bm-boleh/issues/182) records independent agent review of the effective CNT-14/15/19/27/28 content. The [sidecar](sidecar.json) binds each object to its canonical SHA-256, file revision, author and reviewer, specific evidence and source scope. It covers 20 targets, 40 examples, 20 steps, 48 variants, 20 transfers, 20 highlights and four Sparks. The [schema](sidecar.schema.json) defines the portable record format. The [notes](notes.txt) contain target-specific observations.

The historical CNT-14 steps for Days 25–26 and their editorial records are retained by hash when the accepted CNT-19 overlay is applied. CNT-27 corrects the Day 28 nurse-help transfer. CNT-28 adds natural fronted ordering routes for four Day 27 steps. CNT23-R1–R5 retain the original blocked decisions and independently rechecked replacements, bound to their accepted main revisions. The source records preserve the original rights and pin each Wikidata Lexeme sense. CC0 covers the structured lexical facts used here. Original prose and contextual suitability remain provisional. Public rights clearance, qualified Malay-editor review and real learner validation remain pending.

## Reproduce

From the repository root, with the pinned Node and pnpm versions:

```sh
pnpm install --frozen-lockfile
sh artifacts/CNT-23/replay.sh
pnpm exec eslint artifacts/CNT-23/build.mjs artifacts/CNT-23/validate.mjs
```

The builder pins input bytes and revisions and applies CNT-19, CNT-27 and CNT-28 with their stale-input guards. The validator checks complete coverage, source and rights binding, reviewer separation, editorial history, supersession and negative fixtures. The replay works without Git history or network. To regenerate after a reviewed change, redirect `node artifacts/CNT-23/build.mjs` to `artifacts/CNT-23/sidecar.json` and refresh checksums.

Run `python3 artifacts/CNT-23/verify-sources.py` to recheck all 20 public source bytes and senses. Set `CNT23_WRITE_SOURCE_REPORT=1` to write the deterministic source report. This network check does not establish contextual fluency or legal clearance.

After staging the intended changes, `python3 artifacts/CNT-23/verify-archive.py` extracts the staged tree into a fresh directory, removes Git environment variables, installs from the local pnpm store offline and replays the packet. The source check requires network access only when explicitly rerun.
