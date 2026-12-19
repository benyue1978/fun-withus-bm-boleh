# LANG-FIX-03 · Contextual matching corrections

[Issue #395](https://github.com/benyue1978/fun-withus-bm-boleh/issues/395) addresses four S3 wording findings from [the static review](../VERIFY-380/static-review.md). The [proposal](../../content/overrides/lang-fix-03.json) changes four English context labels. Malay expressions, target IDs, answer routes, hints, feedback, provenance and rights remain unchanged.

## Candidate and reproduction

The [candidate manifest](candidate/manifest.json) has SHA-256 `c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e`. Its content checksum is `3409c02b0b4167078a55443784543716c66b6ecde30482e45adfa600b27c82e8`. Version 1.3.3 is the current local internal candidate. The historical 1.3.2 source remains an immutable build input.

```sh
node scripts/build-lang-fix-03.mjs --check
node --test tests/lang-fix-03-build.test.mjs
pnpm exec playwright test tests/browser/contextual-matching-corrections.spec.ts --workers=4
```

The browser matrix opens lessons 32 and 46, checks both corrected matching steps at 320, 390, 768 and 1440 px, and continues offline. Optional captures use `LANG_FIX_03_CAPTURE=1`. The source and candidate bindings are checked before local bundling. No runtime migration or fallback is added.

## Independent review

- [Language and pairing review](language-review.md) records the corrected finding references and scoped recheck.
- [Pipeline review](pipeline-review.md) records reproducibility and unchanged relationships.
- [Runtime review](runtime-review.md) covers current bindings and the responsive browser test.
- [Capture review](capture-review.md) records visual inspection of the representative widths.

## Verification and limits

Local lint, typecheck, schema validation, unit and content checks passed. The full browser suite passed 212 tests before expansion of the focused matrix. The final matrix passed 8 tests. Required hosted checks must pass on the PR revision before merge. The build emits a large-chunk warning.

This is a scoped wording correction. Structural checks, agent reviews and Chromium accessibility semantics do not establish qualified Malay approval, public rights clearance, real screen-reader usability or learner outcomes. Public authorization and launch remain separate.
