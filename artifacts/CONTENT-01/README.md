# CONTENT-01 author handoff

Issue [#226](https://github.com/benyue1978/fun-withus-bm-boleh/issues/226) covers L01–L07. This is an internal draft awaiting independent review. The [author handoff](author-handoff.json) pins the exact input and output bytes. The [draft directory](../../content/public-drafts/content-01/) contains seven original Malay stories, 56 proposed targets, 112 distinct transfer situations and their provisional Malay models.

## Reproduce

From the repository root with the pinned Node and pnpm versions installed, run

```sh
pnpm install --frozen-lockfile
node scripts/build-content-01.mjs
node scripts/check-content-01.mjs
pnpm exec eslint scripts/build-content-01.mjs scripts/check-content-01.mjs scripts/check-content-01-senses.mjs scripts/verify-content-01-source.mjs
```

The builder uses the lesson, story, transfer-model and locator data in the draft directory. It writes the pack and an empty word-challenge declaration list. Each future batch should retain its own inputs and stable lesson IDs. Rebind the declarations to the assembled pack's version and checksum and validate them with `bindWordChallenges` before appending to the runtime registry. Do not enable these draft declarations in the production registry.

To reproduce the source occurrence checks, download the [pinned Malay corpus](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt) and run

```sh
node scripts/verify-content-01-source.mjs /path/to/data_zsm.txt
```

For aligned keyword checks, also supply the [pinned English corpus](https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/eng/data_eng.txt) as the second argument. The check verifies file hashes, 56 primary Malay occurrences and additional component occurrences and selected English keywords. Keyword matches are heuristic and do not establish the intended sense, pragmatic fit or morphology.

The [DBP lookup notes](../../content/public-drafts/content-01/dbp-lookup.json) retain historical entry-specific references. DBP is excluded from the pack because reuse rights are unknown. TALPCo attests the lexical forms or their components. L06 repeated forms are original constructions supported by Franco and Lorusso's [CC BY article](https://doi.org/10.3390/languages11030038), §4.1. The source describes optional count-noun reduplication. It does not establish the naturalness of each authored context.

## Blueprint deviations for independent decision

L05 uses four base/prefixed contrasts for reading, writing, taking and listening during an orientation. These preserve the instruction/understanding setting while replacing the original understanding/repetition vocabulary. Prefixes are not presented as obligatory in all contexts. L06 uses four object nouns and their repeated forms in one-item and several-item contexts. This retains classroom/shared-office objects and reduplication while omitting the blueprint's demonstratives, table and thing targets. L01 uses an invitation inside for the welcome setting, and L04 uses an affirmative reply meaning all right. The narrower uses require reviewer approval against the blueprint. No dedicated GAME-03 descriptors are enabled in this draft.

Run `node scripts/check-content-01-senses.mjs` for the source-support handoff gate. It currently exits 1. All 56 targets require independently recorded sense decisions. The historical DBP lookup has unknown rights and is excluded from the pack. The gate records decisions and cannot establish semantic truth. Reviewers must resolve unsupported uses with appropriate evidence or replace them and rerun the checks.

## Review and limits

Review the exact pack hash in the handoff using the five content-review lenses. Check each prompt and model against its target, story highlights and scalar offsets, time and version bindings, the absence of morphology declarations, provenance and the portable handoff. Pay particular attention to register of *awak*, greetings by time of day, and plural reduplication. L05 and L06 include explicit form contrasts. Dedicated GAME-03 challenge bindings remain an integration requirement. The initial morphology declarations were removed because the lessons include foundational items without sufficient source-specific morphology support. Add declarations only for a dedicated, independently supported challenge. The source does not establish all these uses. Record findings, fixes and an independent recheck against the changed hash.

The bounded schema and graph preflight, coverage, projection cleanliness and descriptor binding checks passed for the internal draft. DBP is excluded from the draft pack. The independent review receipt remains pending, so the BATCH-01 reviewed envelope has not been asserted. This draft cannot pass the full 60-lesson release gate. Qualified Malay-editor review, legal rights clearance and real learner validation remain outstanding. No public release or human approval is claimed.
