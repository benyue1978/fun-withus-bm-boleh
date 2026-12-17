# ATTR-01 source credits

Issue [#307](https://github.com/benyue1978/fun-withus-bm-boleh/issues/307) adds a searchable Source credits page to the learner footer. The page binds to the exact candidate pack ID, version and content checksum. Missing or different bindings suppress the credits.

## Provenance and limits

The generator pins the PACK-04 manifest, pack bytes, adaptation records, RIGHTS-01 exceptions and title-matched source link overrides. It checks source-to-rights references, permitted recorded uses and recognized license links. The generated asset contains public citation fields and lesson format-change notices only. It excludes review records, source claims and answer data. Exact duplicate citations are combined.

Pawa’s recorded CC BY 4.0 grant is limited to the paper questions, answer key and images. The credit identifies excluded brand elements and the lexical lookup use. The separate Wikikamus lookup and its recorded license are identified independently. The scope record does not authorize public distribution of the course. Source citations and recorded licenses do not authorize public distribution or launch.

Only title-matched primary locations, pinned Wikimedia or TALPCo records, and the scoped Pawa page are linked. Other citations remain available as text. Alternate locations do not establish rights. Links open external sources in a new tab and require connectivity. The page and its citations are bundled with the application and available from the verified offline cache. No learner input is stored or sent.

## Verification

```sh
node scripts/build-source-credits.mjs --check
# Regenerate after an intentionally reviewed change to the pins
node scripts/build-source-credits.mjs
pnpm exec vitest run tests/source-credits.test.ts tests/source-credits-ui.test.tsx
pnpm exec eslint scripts/build-source-credits.mjs tests/source-credits.test.ts tests/source-credits-ui.test.tsx tests/browser/source-credits.spec.ts
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
pnpm exec playwright test source-credits.spec.ts --workers 1
```

The focused browser check uses the assembled candidate on port 4189 in the standard configuration. The recorded run used an isolated production preview on port 4192. It checks keyboard navigation, offline reload, search, the rights exception, format-change disclosure, pagination and 320, 390, 768 and 1440 pixel layouts. Captures are [320](credits-320.png), [390](credits-390.png), [768](credits-768.png) and [1440](credits-1440.png). Set `ATTR01_CAPTURE=1` to capture screenshots and `ATTR01_BASE_URL` to select an isolated candidate preview.

The [REL-05 build tree](../REL-05/build-files.json) records the historical pre-ATTR baseline. The new UI build is verified separately by the commands above.

Independent review is required before merge. Qualified Malay review, rights clearance and public release authorization remain separate.
