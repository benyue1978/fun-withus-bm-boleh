# ENG-02 — Portable calendar primitives

## Scope and input

Issue #66; prerequisite ARC-05 at f06f98c, docs/architecture/review-v1.md. This is a headless calendar primitive, not the review scheduler or learner UI. REV-01 and VS-05 retain their original dependencies. No stored due instant is rewritten: the caller supplies the instant and rules version explicitly.

## Rules and portability

The exact dependency moment-timezone 0.6.6 and its transitive moment 2.31.0 are locked with integrity hashes in pnpm-lock.yaml. Its full data bundle reports 2026f; calls reject any other requested rules version or loaded data version. The IANA release is https://www.iana.org/time-zones/releases/2026f ; the library documents data and zone offsets at https://momentjs.com/timezone/docs/ . The implementation uses the bundled zone transitions, never the device timezone or host Intl data. Gregorian local dates and UTC instants are strictly parsed, with supported local years 1900–2399; UTC instants may spill into an adjacent year when the resulting local date is supported; day increments must be safe integers within 200,000 days. Local gaps resolve to the first valid instant on the requested date; a fully skipped date is rejected. Folds choose the earlier instant. Historical offsets may include seconds, represented as fractional minutes east of UTC.

The data dependency is large; it is not imported by the neutral shell. A later integration must measure the shipped bundle and preserve the same versioned rules. A future rules upgrade requires an explicit new version and tests; existing UTC deadlines stay fixed. This module does not implement scheduling, clock high-water state, persistence, or release eligibility.

## Evidence

| Path | SHA-256 |
|---|---|
| src/domain/calendar.ts | 48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33 |
| tests/calendar.test.ts | b77c51367cf06c419027c9f4b8b1d257cc5b1a2d11894cceb7d4914c1bad1e82 |
| tests/browser/calendar-primitives.spec.ts | f7aaceb62c688dd4d9a51e694495e0da398df32c37611592f277b740b43b2f8f |
| vite.config.ts | 410481168b820415be94891dff0160823bea2ac923504c6b4b948abdec8fc9ac |
| package.json | 497003f70adec93d9145a27f1cac13f02a19fa90cb883749818e697838327ca7 |
| pnpm-lock.yaml | 210ac0960cd97d0c4de5515c50534228587d519adc18fe8d453bc80c816397b7 |
| docs/architecture/review-v1.md | 8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2 |
| artifacts/QA-01/expected-report.json | b4afcf96a9f3272b36555f74a5db0bb4b5d4855228a5a6a0c093f4960a9b9efd |

Independent expected UTC values in tests cover Kuala Lumpur midnight, 05:00 and 20:00, leap dates, the New York 2025 gap and fold, a 23-hour calendar day, invalid inputs and a skipped Apia date. The browser test sets the device zone to Honolulu and imports the same module in Vite; the Node test runs it under Vitest. Vite prebundles the dependency so a cold browser import does not trigger a reload. These checks exercise the primitive, not a deployed production bundle or learner journey.

Local checks passed: pnpm lint, pnpm typecheck, pnpm unit, pnpm content-audit, pnpm build, pnpm browser-smoke (23 tests), and git diff --check. QA-01 expected report and checksums change only for the dependency manifest and lockfile hashes. GitHub PR checks and an independent review remain required.

## Independent review

The independent temporal and portability reviewer requested changes at
fe9b58b1ed2ae82681ca74aa21442c202683772d:

| Finding | Severity | Evidence | Fix and recheck |
|---|---|---|---|
| ENG02-R1 | S3 | Tokyo 1900-01-01 and New York 2399-12-31 can resolve into the adjacent UTC year; the read function rejected that result. | bc2151a400db303447e16ac9f8e0b3528e68a0fd permits adjacent UTC years while checking the resulting local date; regression vectors pass. Independently rechecked, closed. |
| ENG02-R2 | S3 | The local read result omitted the zone and rules version needed for event records. | The same fix returns typed zone and rulesVersion metadata; independently rechecked, closed. |

The independent reviewer recorded PASS at
bc2151a400db303447e16ac9f8e0b3528e68a0fd after five focused tests,
hash verification and diff check. The review covers static contracts, time
boundaries, journey implications, process and portable handoff. The subsequent
packet-only commit records this verdict and requires a consistency recheck.

## Integration with OFF-01

Merge commit 4494295c85653e7f81e9f5f27f4b6fd22d659b97 preserves the offline bundle plugin from main and calendar dependency prebundling. All local checks were rerun on the merged tree, including 32 browser tests. The Vite hash above reflects the merged configuration. Independent integration review is required before merging the PR.
