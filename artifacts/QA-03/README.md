# QA-03 cross-template journey and leakage review

## Scope and revisions

This is an internal conformance review using synthetic content. The development journey and static checks use main revision `6a1e07626cd7caae6c2bac6f71c784acd63fa3ed`. The production check uses PACK-01 candidate `b5e1372b2a2e8140b2e4f0963d904abb52205594`, built from a clean Git archive with `BM_PACK_MODE=synthetic-test` and `BUILD_ID` set to that revision. The default main build was checked separately. The production candidate is a synthetic test build and is not a release authorization.

## Findings and disposition

| ID | Severity | Evidence and disposition |
| --- | --- | --- |
| QA03-R1 | S3 | Vite reports a roughly 1.1 MB minified entry chunk, about 154 KB gzip, in the candidate build. Build succeeds. Frontend maintainer to assess further splitting and measure on target devices before launch. |
| QA03-R2 | S4 | Chromium accessibility snapshots and keyboard-focused component tests cover observable semantics, but no real screen reader or learner session was conducted. Accessibility owner to complete assistive-technology validation under ACC-01. |

No S1/S2 was observed in the scoped checks. Independent review remains required. These findings describe the tested revisions only.

## Five review lenses

| Lens | Evidence |
| --- | --- |
| Static relationships | `static-verification.json` checks 30 consecutive editions, 150 ordered steps, 300 distinct typed response routes, target/review references, two hint levels and feedback references across four templates. |
| Time | Browser tests exercise before and at Kuala Lumpur release midnight, Day 30 with oldest-first backlog, no Day 31, and clock rollback. Static checks confirm daily release dates and zone. |
| Journey | Each template runs a five-step catch-up edition with rejected and accepted answers, two hints, retry, exit, archive resume, offline completion, and story access. The production browser repeats this against the built candidate. |
| Process | Source and projection schemas, structural audit, negative actor-field fixtures, content/evaluator pins and offline asset hashes are checked. The synthetic source remains blocked for release. |
| Access | Browser checks inspect visible text, DOM and accessibility snapshots at each sampled state for workflow markers and actor IDs. Existing template browser tests exercise keyboard controls and focus. Real assistive-technology validation remains open. |

The evaluator is intentionally shipped to the client in this frontend MVP. Its response routes are not a secrecy boundary. The projection and learner DOM must exclude editorial workflow data. The marker scan and schema checks cannot prove arbitrary text is safe or establish Malay accuracy, legal rights, or learner outcomes.

## Evidence

- `static-verification.json` and `verify-static.mjs` record graph checks and input hashes.
- `projection-verification.json` records schema and negative-fixture checks.
- `default-bundle-verification.json` and `production-bundle-verification.json` inventory built assets and hashes. The latter includes the production projection and evaluator pins.
- `browser-observations.json` and `production-browser-observations.json` record per-state visible-text and accessibility snapshot hashes. The second browser test checks time boundaries.
- `tests/browser/qa03-cross-template.spec.ts` and `playwright.qa03.config.ts` reproduce browser checks. `verify-leakage.mjs` checks source, projection and built assets.

## Reproduction

Run from the repository root with the pinned Node and pnpm versions.

```sh
pnpm install --frozen-lockfile
node artifacts/QA-03/verify-static.mjs
node artifacts/QA-03/verify-leakage.mjs
pnpm build
node artifacts/QA-03/verify-leakage.mjs --dist dist
pnpm exec playwright test --config playwright.qa03.config.ts --workers=1
shasum -a 256 -c artifacts/QA-03/SHA256SUMS
```

For the exact production candidate, extract `git archive b5e1372b2a2e8140b2e4f0963d904abb52205594` into a clean directory, install with the frozen lockfile, and run:

```sh
BUILD_ID=b5e1372b2a2e8140b2e4f0963d904abb52205594 BM_PACK_MODE=synthetic-test pnpm build
pnpm exec vite preview --host 127.0.0.1 --port 4193 --strictPort
```

From the QA checkout, run `node artifacts/QA-03/verify-leakage.mjs --dist <candidate-directory>/dist --label pack01-synthetic-production --revision b5e1372b2a2e8140b2e4f0963d904abb52205594`, then run:

```sh
QA03_BASE_URL=http://127.0.0.1:4193 QA03_PRODUCTION=1 pnpm exec playwright test --config playwright.qa03.config.ts --workers=1
```

The QA config starts a separate development server on port 4196. Set `QA03_PORT` to change it. To regenerate observation files, set `QA03_WRITE_BROWSER_REPORT=1` and set `QA03_SOURCE_REVISION` to the exact production revision when testing production.

## Verification results

The six standard checks passed on the QA branch for lint, typecheck, unit, content-audit and build. The first full browser-smoke run reported 113 passed and a teardown error from an in-flight `route.fetch` in the existing `persisted-review.spec.ts`. A repeat with `pnpm browser-smoke --workers=4` passed all 114 tests. This is a test-run observation and does not establish the cause of the first failure. Both isolated QA browser runs passed 2/2, in development and on the production candidate. The added QA scripts and test also passed ESLint.

Archive-story observations wait for the enabled Finish edition control and the settled Pocket status. Two consecutive runs in both development and production produced identical observation files.
