# Candidate 1.3.3 qualified-review handoff

Issue #230 prepares a portable review packet. All language, cultural and rights decisions remain pending. No qualified reviewer, clearance or release authorization is recorded here.

## Reproduce

From the repository root, using Node 24, run

```sh
node scripts/editorial-candidate-133.mjs --check
node --test tests/editorial-candidate-133.test.mjs
```

Use `--write` to regenerate the files from the pinned candidate. The manifest records source file hashes, the candidate manifest hash and each packet hash. Distribute the manifest and nine LANG JSON files together through the approved review channel. The JSON can be read without repository tooling.

## Review procedure

LANG-01 through LANG-08 contain seven lessons each and LANG-09 contains four. Each lesson includes the edition and its subjects. Subject keys include the lesson, type and ID. Content and reference hashes use SHA-256 of compact JSON.stringify output in the supplied field order. The candidate manifest and source files preserve the original revisions.

Review the complete context alongside each subject. Steps include answer variants, hints and feedback, which also have separate decision entries. Targets include linguistic records, introduction and lesson uses so reused targets can be reviewed in each context. Sparks include highlights. Practice entries include morphology examples and dialogue choices with their source and rights notices. For steps, the linked evidence and rights are inherited from the target and its linguistic records; they do not attest the authored prompt or every option. Check source claims and locators individually. An empty reference list requires investigation of original authorship or missing evidence.

Record language, culture and rights decisions separately in a restricted copy or a separate decision ledger keyed by subject key, content hash and reference hash. Record reviewer qualification reference, date, rationale, rights scope and findings there. Route corrections to the author, then obtain qualified rechecks against the new hashes. Preserve old decisions and link replacements. Do not treat pending records or agent review as approval. Keep personal credentials and contact details outside the repository.

The generator checks pinned input bytes and complete lesson grouping. The tests check reproducibility, unique subject keys, pending decisions and step component coverage. Reviewers must assess naturalness, cultural context and rights independently. This packet does not establish learner validation or launch authorization.

The handoff includes all 522 reviewed-projection highlights, including 462 added gloss occurrences. Each occurrence records the exact story surface and target context. Internal gloss decisions are retained as provenance only. Qualified decisions remain pending. Sparks include both the authoring and reviewed views. Puzzle, transfer, step and highlight evidence inherited from targets is explicitly marked with its source subject and path. Inherited evidence does not establish direct support for the task or translation.
