# FIX-09 — CONTENT-02G release dates

Issue [#298](https://github.com/benyue1978/fun-withus-bm-boleh/issues/298). The L50–L56 source builder assigned March 01–07, duplicating L29–L35. It now assigns March 22–28. The regenerated pack and word-challenge sidecar bind the corrected checksum.

`correction.json` records the old and corrected byte hashes. Historical CONTENT-02G author and review evidence stays intact. The coordinator must independently review and bind the corrected artifacts and update dependent synthesis references before assembly.

```sh
node scripts/build-content-02g.mjs
node scripts/check-content-02g.mjs
node --test tests/content-02g.test.mjs
pnpm exec eslint scripts/build-content-02g.mjs tests/content-02g.test.mjs
```
