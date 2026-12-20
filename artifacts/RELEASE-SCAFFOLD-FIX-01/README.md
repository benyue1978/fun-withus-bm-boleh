# RELEASE-SCAFFOLD-FIX-01 · #437

The 1.3.5 candidate uses the checksum-bound scaffolds in
`content/learner-copy/lesson-support.agent-edit-01.v1.json` through the lesson-support
selector. The historical `current-beginner-scaffolds.ts` wrapper still pins 1.3.4
and is not the candidate runtime source. No runtime change is made here.

The successor handoff binds all eight first-lesson steps and actual runtime
scaffolds to the 1.3.5 manifest and support. It checks the steps against the
historical handoff and checks clue, word count and example meaning against
the historical scaffold. Language, culture and rights decisions remain pending.
This comparison does not establish editorial approval or rights clearance.
Historical evidence is unchanged.

Run `node scripts/build-release-scaffold-fix-01.mjs --check` and
`node --test tests/release-scaffold-fix-01.test.mjs`. Both passed locally.
Use `--write` to regenerate the handoff from the pinned inputs. Tests reject
tampered manifest, pack, support and historical evidence.

| File | SHA-256 |
| --- | --- |
| scripts/build-release-scaffold-fix-01.mjs | bef99e0e4c650d94d14cfabd81d11e82e0a1dfdc99d363973efc79d20aa9080d |
| tests/release-scaffold-fix-01.test.mjs | 77979a8c872f1c504c36325f822c3b8c401cf793a4cebcdc7fa63ba06b2b2c4a |
| handoff.json | 8cee43fa7b6a0664c97d4de0bf117681ee432f289ec97e81c37b8010e28f3322 |
