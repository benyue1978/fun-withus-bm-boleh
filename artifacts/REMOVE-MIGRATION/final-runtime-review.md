# #393 final runtime review

Reviewer `adjudicator`. Reviewed code revision
`9938ec56a4782def3454efadc87b7dd23e784e26` against
`04a514498791d32183980c8d4b56a73a41fb4b08`. Scope is runtime content,
service worker, build/release scripts and related documentation. I authored
the progress persistence changes and do not independently approve that scope.

## Disposition

- **Accepted, runtime**. The production loader checks the asset hashes and
  exact projection/evaluator binding. The runtime selects v1.3 only. Journey
  and review paths no longer credit or substitute a different content version.
  The pinned local candidate is 1.3.2 and its build checks every listed file.
- **Accepted, offline**. The worker verifies the pinned manifest and each
  asset, writes the completion marker last, and leaves the active cache intact
  on failed installation. Activation removes previous caches. Current assets
  can be repaired online after integrity failure. An older open tab may need
  a network connection or reload after activation.
- **Accepted, release and process**. Local candidate builds reject Vercel
  environments. Public authorization, qualified editing, rights, learner
  evidence and hosting decisions remain separate gates. Historical documents
  and static fixtures do not establish runtime compatibility or approval.
- **R01 / S4 / accepted limitation**. The v1.2 evaluator, development bridge
  and old component fixtures remain for isolated historical conformance tests.
  No production entry imports the bridge or old components. These files do
  not implement cross-version progress migration. The authoring transforms
  remain necessary to reproduce the candidate.

## Verification

Passed `node scripts/build-lang-fix-02.mjs --check`,
`node scripts/rev01-vectors.mjs --check`, `pnpm schema:validate`,
`node --test tests/production-pack.test.mjs tests/public-release-build.test.mjs`,
and `pnpm exec vitest run tests/daily-journey.test.ts tests/runtime-public.test.ts tests/internal-content-journey.test.ts`.
Focused Playwright runs passed 17/17 for context persistence, puzzle progress
and offline recovery, and 11/11 for review and puzzle progress. Full CI and
independent persistence review are separate evidence. Synthetic gate tests
provide no qualified editorial, legal rights, learner or launch approval.
