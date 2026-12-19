# LANG-FIX-02 integrated verification

Issue [#380](https://github.com/benyue1978/fun-withus-bm-boleh/issues/380) verifies the local candidate after [#393](https://github.com/benyue1978/fun-withus-bm-boleh/pull/394). The reviewed runtime is `543739293a2d793edafe3525a82d19c95beef91d`. The candidate is 1.3.2, with 60 lessons, 480 steps and 522 reviewed highlight references. Exact hashes and the fixed-ID production build manifest are in [evidence.json](evidence.json).

## Reproduce

From the repository root, use Node 24.21.0 and pnpm 12.9.1.

```sh
pnpm install --frozen-lockfile
node scripts/build-lang-fix-02.mjs --check
node scripts/review-lang-fix-02-gloss.mjs --check
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm schema:validate
pnpm browser-smoke
BUILD_ID=543739293a2d BM_PACK_MODE=local-assembled pnpm build
node artifacts/VERIFY-380/verify.mjs
```

The Git revision named above must be present for the final verifier. It checks tracked runtime inputs against that revision, every candidate file and every offline-manifest asset, the learner projection, release configuration and the new browser test. The fixed build ID makes the local build evidence reproducible. The local run passed lint, typecheck, schema validation, all unit and content-audit workflow commands, the fixed-ID production build, and 210 Chromium tests. Vitest reported 54 files and 203 tests. The additional unit and content-audit commands are listed in `.github/workflows/ci.yml`. The browser suite overwrites `dist`, so rebuild with the fixed ID before running the verifier. The production build emits the existing large-chunk warning.

## Review and disposition

- [Static review](static-review.md) checks content relationships, corrected tasks, provenance and story context. Four S3 wording refinements are tracked in [#395](https://github.com/benyue1978/fun-withus-bm-boleh/issues/395).
- [Journey review](journey-review.md) covers first use, temporal boundaries, offline recovery, keyboard and responsive paths. [Browser test review](browser-test-review.md) records the independent recheck of the added corrected-story test.
- [Process review](process-review.md) covers current-format transfer, rejected unsupported formats, recovery and release boundaries. [Evidence review](evidence-review.md) covers the reproducibility script and pins.

The verification applies to local internal evaluation. It does not grant qualified Malay-editor approval, legal rights clearance, real learner validation, assistive-technology certification or public launch authorization. No deployment was performed.
