# Independent pipeline review

Scope: #230 generator, tests and portable handoff for candidate 1.3.3. Reviewer role: independent pipeline reviewer. This review does not confer language, cultural, rights or release approval.

## Final revision evidence

- Generator SHA256 df243ddc88e53e9580ba787f3ab3f3559904c1d95ad222ae52a53b65470d1fc3
- Tests SHA256 f56ee3a53d54dae6bb8eee5e345cf39efffa446f8e65f494edad6187feef4458
- Handoff README SHA256 5fd4e8a0a289b2cbe9d6c053f8f91fafa20fe9c71e055650cf28ab0549d8c8ab
- Handoff manifest SHA256 d8aaee0093eb2f5e4aab6c46b7f0d499365ba3ae6b224619dba33de94dc5cb46
- The manifest lists the nine packet hashes and candidate input hashes. All nine packet bytes matched regenerated output.
- Candidate manifest SHA256 c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e

## Verification

`node scripts/editorial-candidate-133.mjs --check` passed.
`node --test tests/editorial-candidate-133.test.mjs` passed 4 tests.
The generator pins the candidate manifest and each loaded input, checks practice and reviewed projection bindings, and groups 60 lessons into eight groups of seven and one of four. Tests check unique subject keys, pending decisions, content and reference hashes, step component coverage, reviewed highlight surfaces and inherited evidence. Corrupted manifest, pack and dialogue inputs fail closed.

An independent traversal of all nine JSON packets found 6,463 subjects, including 522 unique reviewed highlights. Every included evidence link had a corresponding source, rights record and provenance entry. The JSON packets carry the relevant content, source claims, locators, rights records and pending decisions. The README documents the hash convention, independent decisions, revision binding, rechecks and restricted handling. Practice entries carry separate practice rights notices.

## Findings and recheck

S2-01 — Resolved. The initial 896 transfer subjects and 60 puzzle subjects had empty evidence and rights arrays. Fix in the final generator attaches target and linguistic references with explicit inherited provenance paths. The new test checks these links against the candidate. Independent traversal confirmed no missing source, rights or provenance for included evidence.

S2-02 — Resolved. The initial handoff included only the authoring highlights. The final generator includes all 522 reviewed-projection occurrences, including 462 added gloss occurrences, checks story surfaces and internal gloss decisions, and supplies authoring and reviewed spark views. Tests compare the occurrences against the reviewed projection.

## Limits

Source rights records describe candidate source permissions and do not establish clearance for every authored item. Inherited evidence does not attest the task, translation or every option. Empty direct references require investigation. Practice rights remain pending. Deterministic checks do not establish semantic accuracy, cultural appropriateness, legal rights or reviewer qualifications. No qualified review, learner validation or release decision was performed.

## Final offset and provenance recheck

The helper now uses Unicode code points via Array.from before slicing, validates bounds, and passes the supplementary-character test. Highlight references mark spark evidence as inherited with a highlight-spark path. The test checks this relation. Regeneration and all four tests passed against the final revisions above. This checks code-point handling for valid Unicode strings and does not validate linguistic interpretation.

## Final lint recheck

Targeted ESLint passed for the generator and test after removal of the unused binding and explicit Buffer import. The uniqueness check remains. Regeneration and all four tests passed. The revision hashes above reflect these final files.
