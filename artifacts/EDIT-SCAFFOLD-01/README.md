# EDIT-SCAFFOLD-01 · Beginner scaffold review supplement

[Issue #415](https://github.com/benyue1978/fun-withus-bm-boleh/issues/415) adds eight pending review subjects for the first lesson's learner-facing clues and examples. The supplement accompanies the unchanged [1.3.3 language packets](../EDIT-CANDIDATE-133/README.md). It records no qualified decisions or public authorization.

## Reproduce

With Node 24, from the repository root run

```sh
node scripts/editorial-scaffold-handoff.mjs --check
node --test tests/editorial-scaffold-handoff.test.mjs
```

The generator reads the actual runtime resolver in `src/learner/beginner-scaffolds.ts`. It pins the complete source file, candidate manifest and pack, and historical handoff manifest and first packet. It checks all eight first-lesson bindings and rejects unexpected bindings elsewhere. Use `--write` only after reviewing changed pins and candidate context. Changes require a fresh independent review.

## Review

Send this supplement together with the historical packets through the approved review channel. Each subject includes the clue, example and word count, the actual step and target context, and keys into the original packet. References come from that step's packet subject and may be inherited from the target. They do not directly establish the accuracy, authorship or rights of the scaffold text. Check the expression, clue, answer alignment, cultural context and source passages independently.

Record language, culture and rights decisions separately in a restricted decision ledger keyed by subject key, `contentSha256` and `referencesSha256`. Record qualification reference, date, rationale, intended public territory and use, evidence and any corrections. The hashes use SHA-256 of compact JSON.stringify output in the supplied field order. Route changes to the author and obtain independent qualified rechecks against the new hashes. Preserve prior decisions and their references.

The public release gate separately binds scaffold editorial and rights records to the SHA-256 of the entire runtime TypeScript file, listed in the supplement's inputs. Release owners must verify actual qualified decisions and public-distribution scope before recording those aggregate decisions. This supplement supplies neither. Keep credentials and personal information outside Git.

## Independent review

The independent reviewer checked all eight runtime bindings, pending decisions, source pins and CI wiring. The generator check and two focused tests passed. No blocking findings remain.

- `scripts/editorial-scaffold-handoff.mjs` — `13c1e63cba4d23b773db9e857c8740198b549785e846d9bbd5d71fa204bee20c`
- `tests/editorial-scaffold-handoff.test.mjs` — `0b7097d7d1d30e64000ebad3c285c7c53473e15bbf9f9ef42ceefe0dabb8c646`
- `artifacts/EDIT-SCAFFOLD-01/handoff.json` — `e79d22c009d732522a0446c3fbd8cb9d3ce610df849c8b5e83f391b7d4b7e485`
