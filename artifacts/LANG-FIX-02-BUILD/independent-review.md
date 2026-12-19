# #378 independent build review

Reviewed frozen revision `1ae8fcc1161e34b1da19d4128d16661ade2fd7b0`. **Accept scoped internal candidate build.** No public release or qualified editorial approval is implied.

## Evidence and bindings

- The builder pins all five accepted proposal files, the #388 decisions and the credit baseline by byte hash. It validates each proposal against the same canonical LANG-FIX-01 source and checks combined collisions. Story changes are constrained to A and use the guarded span rebind.
- The l55-t07 gloss change is reflected in the usage note and target evidence claim. The component-only, grammar and lemma limitations remain in place. Sources and rights records compare equal to the base. Credits retain their entries and scope, with only candidate identity metadata rebound. No public rights history is created.
- The pack is version 1.3.2. Changed versioned entities receive new checksums and version values; unchanged entity checksums are checked against their content. The pack checksum is calculated after edits, and projection, evaluator, word challenges and practice sidecars bind to that identity. The base projection and reviewed projection remain separate.
- The 19 scoped gloss decisions are checked against the #388 artifact and the integrated plan. Other occurrences require exact historical body/span hashes. The full decision validation in `applyReadingGlosses` rejects missing or stale coverage. The reviewed projection adds accepted highlights only.
- Sampled temporal and journey models retain the reviewed references, including before lunch, after work, weekend plans, the later call, the indoor festival and the room-number restatement. These are illustrative learning contexts. Runtime navigation and release authorization remain unchanged.

## Verification

`node scripts/build-lang-fix-02.mjs --check` passed, reproducing the manifest and candidate file hashes. `node --test tests/lang-fix-02-build.test.mjs` passed 3/3, including stale preimage, duplicate path, unsafe path, altered source and unexpected story rejection. Focused ESLint and `git diff --check` passed. CI includes the build check, tests and lint. Structural audit reports pass with candidate status blocked by editorial review.

No blocking findings for this scoped build. Qualified Malay review, rights clearance and learner validation remain open. Full hosted CI remains required.
