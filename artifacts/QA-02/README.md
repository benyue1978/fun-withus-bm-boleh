# QA-02 — Template conformance

[Issue #124](https://github.com/benyue1978/fun-withus-bm-boleh/issues/124) adds a deterministic [expected/actual report](expected-actual.json) for the accepted template evaluator and attempt state machine. The report pins source bytes at main revision `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d`, which includes TPL-02 at `586bfd332fbace774a527cf5b0d4c616023667b5` and TPL-03 at `0ba7d27e30bc4fdf79d10e77bc54f0ec575ecedf`. ARC-03 supplies the four template contracts.

## Interpretation

The current contract uses typed IDs, so punctuation, whitespace and case in an ID remain significant. Display labels are not submitted as free text. Sentence order is significant and explicitly enumerated accepted variants are supported. Matching pair record order is insignificant while pair membership remains exact. No implicit linguistic normalization or unlisted natural variant is inferred.

The vectors cover accepted/rejected/unmatched responses, invalid shapes, hint levels and limit, retry and resume, including the word-form and sentence-order fixtures. The four evaluator kinds are covered. Word-form and sentence-order have dedicated UI components, situation has its existing UI, and matching coverage here is at evaluator level. The synthetic vectors do not establish linguistic naturalness or accessibility of a rendered UI.

## Reproduce

```sh
pnpm install --frozen-lockfile
node scripts/qa02-conformance.mjs
node --test tests/template-conformance/qa02.test.mjs
pnpm unit
git diff --check
```

Use `node scripts/qa02-conformance.mjs --write` to regenerate the report after reviewing contract changes. The unit suite checks the committed report. Independent game review is required before acceptance. No learner content, runtime routing, build configuration or service-worker changes are included.

The sentence-ordering component pin uses its SHA-256 identity after the asynchronous feedback-focus fix. Other source revision pins retain the original baseline.
