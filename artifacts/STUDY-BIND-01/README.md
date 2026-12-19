# STUDY-BIND-01

[Issue #414](https://github.com/benyue1978/fun-withus-bm-boleh/issues/414) prepares a reproducible, unapproved transfer mapping for the pinned local 1.3.3 candidate. It shares the runtime context selector and binds the scoring protocol ID, six runtime file hashes and exact prompt models. The audit maps each target to its baseline and lesson steps. No learner data is read.

Run `node scripts/study-opportunities.mjs` or supply `--protocol-revision rubric-v2` after choosing a non-sensitive protocol ID. The output contains the adapter's 448 opportunity bindings and separate audit metadata. Review and freeze the rubric and mappings through the approved study process. This output establishes no consent, scoring validity or study approval.

## Verification

`node --test tests/study-opportunities.test.mjs` passes four tests, covering all 480 lesson steps, 448 unique targets, repeated targets, mismatched pins, ambiguous contexts and protocol revision changes. The independent `study_review` review found that the original scoring hash omitted UI assessment paths. The final version binds six runtime files, includes per-target audit links and supports an explicit protocol revision. The reviewer rechecked the fix. Runtime selector extraction was checked against the previous implementation. Hosted CI remains required. The initial hosted run exposed a pinned package.json hash; the new checks run directly in CI to preserve the historical audit baseline.

| File | SHA-256 |
| --- | --- |
| `src/domain/review-context.ts` | `cb937c8172e9118261ae3478558311813114aa50019a4ce565218829c346223e` |
| `src/learner/review-session.ts` | `7c278270eadb29863d28f7d69c6a5b5efb93922a06d98297ee6d175717041a84` |
| `scripts/study-opportunities.mjs` | `a07d537e1b052edbcf45d0df491350ed6d3193befebc8e538005b005c13dd9b8` |
| `tests/study-opportunities.test.mjs` | `aec76004862b1862e218fad25f549df82f9cb6e5df8c33459682b0c1e90bb6e0` |
| `docs/research/validation-operator-runbook.md` | `2ff533f879aabafd504e6fd83ccf89df2f34367b63d94e92178166fb372827f7` |
