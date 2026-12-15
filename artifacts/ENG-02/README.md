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
| vite.config.ts | e89c2a7ac5c2a5a6d9dd6d1146b0b2412e594a2bfe17b1da4d6a2225dce20565 |
| package.json | 497003f70adec93d9145a27f1cac13f02a19fa90cb883749818e697838327ca7 |
| pnpm-lock.yaml | 210ac0960cd97d0c4de5515c50534228587d519adc18fe8d453bc80c816397b7 |
| docs/architecture/review-v1.md | 8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2 |
| artifacts/QA-01/expected-report.json | b4afcf96a9f3272b36555f74a5db0bb4b5d4855228a5a6a0c093f4960a9b9efd |

Independent expected UTC values in tests cover Kuala Lumpur midnight, 05:00 and 20:00, leap dates, the New York 2025 gap and fold, a 23-hour calendar day, invalid inputs and a skipped Apia date. The browser test sets the device zone to Honolulu and imports the same module in Vite; the Node test runs it under Vitest. Vite prebundles the dependency so a cold browser import does not trigger a reload. These checks exercise the primitive, not a deployed production bundle or learner journey.

Local checks passed: pnpm lint, pnpm typecheck, pnpm unit, pnpm content-audit, pnpm build, pnpm browser-smoke (23 tests), and git diff --check. QA-01 expected report and checksums change only for the dependency manifest and lockfile hashes. GitHub PR checks and an independent review remain required.
