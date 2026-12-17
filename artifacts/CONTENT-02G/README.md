# CONTENT-02G author handoff

Issue #255 covers L50–L56. The draft contains seven original Sparks, 56 proposed targets and 112 new-context transfer prompts. See the scope ledger for contextual and morphology limits. The pack, authored challenge sidecar and source locators are in `content/public-drafts/content-02g/`.

Run from the repository root:

```sh
node scripts/build-content-02g.mjs
node scripts/check-content-02g.mjs
node --test tests/content-02g.test.mjs
npx eslint scripts/build-content-02g.mjs scripts/check-content-02g.mjs scripts/verify-content-02g-*.mjs tests/content-02g.test.mjs
node scripts/verify-content-02g-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
node scripts/verify-content-02g-external.mjs /path/to/pinned-responses
```

The corpus files are the pinned TALPCo revision listed in the handoff. Download the raw files at that revision. For external checks, save each registry URL's response under its source ID with `.pdf` for `pdfUrl` entries and `.json` for Wikidata entries. Use the recorded revision URLs. The verifier checks byte hashes and recorded Malay lexeme senses. PDF page locators and context require independent inspection. Source documents are not copied into the repository.

The bounded check verifies schema, graph, coverage, projection and descriptor bindings. It cannot establish linguistic truth, naturalness, rights clearance or learner outcomes. A distinct reviewer must record all five content lenses, findings, fix references and rechecks. Public release remains blocked pending the separate qualified and learner gates. The author run ID is unavailable.
