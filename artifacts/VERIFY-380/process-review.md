# #380 process and portability review

Reviewer `adjudicator`. Code revision
`543739293a2d793edafe3525a82d19c95beef91d`. Scope is process,
current-format portability and release boundaries. I contributed to the
persistence implementation in #393, so this is an independent review of the
#380 verification handoff and current behavior, not independent approval of
my earlier implementation.

## Pins

| File | SHA-256 |
|---|---|
| content/local-assembled-candidate.json | 7b0e1958c56eeb77b0c29b2e8de0d1495ce43ed38ce5b004e75bd9dbc4691891 |
| artifacts/LANG-FIX-02-BUILD/candidate/manifest.json | 29a00c0c077877a40bebe39895e6a6d1a41aaeb1a84fe586c88b3c3e5f8c002c |
| artifacts/LANG-FIX-02-BUILD/candidate/reviewed-projection.json | 7aeb0a507dadb5dbd917cb343636bab37c186ad1f57e6a8629547c8fca0b5505 |
| artifacts/LANG-FIX-02-BUILD/candidate/evaluator.json | 5ef83dc24ca767d55209f8493f368e1ad1f27cfbee54d033a1f01c4a7a8889bb |
| src/domain/progress-export.v1.6.schema.json | 2dbff8836fda58d909f4db25061f859fa35165577a1650a6d16c9c1c44d2cd15 |
| public/sw.js | a7d0921f0d4b32dfb0e7b8e79acc913c45007fd33d86f24dc6d3edfca7d9325d |

The candidate content checksum is
`f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8`.
The manifest binds the candidate files. These are internal evaluation pins.

## Findings and disposition

- **P01 / S2 risk / accepted**. Import validates the closed 1.6 schema before
  writes, rejects unsupported formats, checks IDs, profile, clock, review
  chains and session references. Saved targets require checksums. Session
  references require v1.3; the runtime rechecks content on resume. The current
  export includes all collections. Preview is rechecked in a write transaction;
  conflicting records are not overwritten. Tests cover roundtrip, duplicate
  import, stale preview, pending actions and high-water clock.
- **P02 / S2 risk / accepted**. IndexedDB opens the current database separately.
  Failed journal writes retain their explicit durability warning. Worker
  installation verifies pinned assets and writes the completion marker last.
  Failed installation preserves the active cache. Activation removes old
  caches, so an old tab may need to reload or reconnect. Browser evidence is
  required for the full offline journey.
- **P03 / S2 risk / accepted**. Local candidate loading checks the manifest and
  file hashes and rejects hosted Vercel environments. Public release and
  production launch authorization are both null in the checked-in config.
  The public build has separate evidence and launch gates. Synthetic gate
  tests do not establish qualified editing, public rights, real learner
  validation, hosting verification or launch approval.
- **P04 / S3 / accepted with limit**. Historical REL-05 evidence retains its
  original ledger. Its guard pins the changed current files separately and
  tests rejection of tampering. The earlier internal decision does not
  approve the current candidate. No historical progress migration is offered.

## Verification

Passed at this revision

- `pnpm exec vitest run tests/progress-transfer.test.ts tests/puzzle-progress.test.ts tests/review-progress.test.ts tests/practice-review.test.ts tests/edition-open.test.ts tests/runtime-public.test.ts` — 6 files, 19 tests.
- `node --test tests/local-assembled-pack.test.mjs tests/rel-05-config-transition.test.mjs tests/content-operations/coordinator.test.mjs tests/public-release-build.test.mjs` — 9 tests.
- `node scripts/verify-rel-05.mjs --guard`.
- `node scripts/build-lang-fix-02.mjs --check`.

This review used source inspection and synthetic nonbrowser tests. Browser,
responsive, assistive-technology and real learner evidence require their own
review. The coordinator's historical record fails closed when pinned
dependencies change. No public release or qualified editorial approval is
claimed.

## Commit recheck

At `372dc63fa3806143a74c249dead9edbf1d7a16f9`, the runtime and
candidate pins remain those reviewed above. The committed verifier SHA-256 is
`fdacdeb9a65349b67d5d362cdfe37e788dc94e8ec9f628ce624d81a3bd0a308d`
and the evidence SHA-256 is
`143a667ebfcd1f8d08ff718bf4c6000f18dc3d953d85543d61fd69cfa9d67097`.
The read-only verifier passed against the rebuilt candidate. The previous
scope and external-gate limitations still apply.
