# VS-02 — Situation and register puzzle

Issue [#83](https://github.com/benyue1978/fun-withus-bm-boleh/issues/83). The component implements the situation and register interaction using the accepted portable attempt model.

## Accepted inputs

| Dependency | Revision | Source |
| --- | --- | --- |
| ARC-02B | `e4bb163e9d55449a264e2cd32fb939dee8593602` | [Projection schema](../../content/schema/learner-projection.v1.2.0.schema.json) |
| ARC-03 | `d347e20cfdf3d53803bf9c190b1d0baea0be5e14` | [Template contract](../../docs/architecture/puzzle-template-contracts.md) |
| ENG-01 | `0546409a4afa62989c6961a71f2480a9ca60bb34` | [Evaluator](../../src/domain/response-evaluator.ts) |
| ENG-04 | `f41f400f24fd8b6eafd0eec6cb8b508a9a87e6c6` | [Attempt model](../../src/domain/puzzle-attempt.ts) |
| DES-11 | `8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9` | [Design handoff](../../docs/design/DESIGN_HANDOFF.md) |
| FONT-01 | `9db69ffb83c25cefc09e51684eadafc2b5d45f86` | [Font manifest](../FONT-01/manifest.json) |
| VS-01 | `95d67dedd5f2ca9f92dd49eaa58f35c110fa154b` | [Journey](../VS-01/README.md) |

## Component contract

[SituationPuzzle](../../src/components/SituationPuzzle.tsx) accepts a bound `AttemptContext` from `openAttemptContext` and its matching validated learner projection. The caller validates the source pack and projection before binding. Missing or mismatched references show a safe exit. The component renders only allowlisted projection fields and resolves feedback through the evaluator result ID.

The caller supplies `createSubmission` for a stable ID and UTC instant, `onRecordAttempt` to accept the typed record effect, `onContinue` for the next step, and `onExit` for navigation. Optional feedback and retry callbacks support route navigation. An optional `savedAttempt` is checked with `resumeAttempt`. The component waits for the record callback before showing feedback and retains the submission ID after a failed callback. It ignores a completed write after unmount. The caller owns durable writes and deduplication. A changed content reference remounts the session.

Native radio controls provide keyboard selection. Check answer is disabled until a choice is made. Hints appear in order, preserve the selection and are announced through a status region. Feedback receives focus after submission and Retry returns focus to the choices. Scoped CSS supports reflow and reduced motion.

## Development integration and content limits

[App](../../src/App.tsx) integrates the component through a development-only lazy adapter. It loads the existing synthetic v1.2 projection and repository-only evaluator manifest, binds each of the five steps and keeps records in memory. It supports feedback and retry URLs, and exits to Today. The adapter and evaluator manifest are excluded from the production bundle. The existing OFF-01 example projection remains a public offline test asset under its established contract. Production displays an unavailable state until an accepted content pack and its matching evaluator are connected. This work creates no content release or durable progress storage.

The [test data builder](../../tests/browser/fixtures/situation-puzzle-data.mjs) adapts the synthetic v1.2 fixture, recomputes its version checksums and uses the accepted projection and evaluator builders. It includes two accepted option IDs and a targeted rejected response. Structural audit passes while release blockers remain recorded. Synthetic text is provisional and requires qualified review.

## Evidence

[Unit tests](../../tests/situation-puzzle.test.tsx) cover hints, feedback, retry, callback failure, unmount and invalid projections. [Component browser tests](../../tests/browser/situation-puzzle.spec.ts) cover keyboard selection, focus, both hints, rejection, retry, acceptance, alternate acceptance and responsive widths. [Journey browser tests](../../tests/browser/learner-journey.spec.ts) cover the actual development route, the release boundary, feedback navigation, step advance, unavailable data and the production fallback.

The [component captures](captures/) show 320, 390, 768 and 1440 CSS px and the hint, rejection and acceptance states at 390px. The [journey captures](journey/) show the integrated route at 390 and 1440px. Component captures use an adapted synthetic scenario and the integrated route uses the original structural fixture. Real assistive-technology testing and durable persistence require separate evidence.

Reproduce from the repository root with the pinned toolchain and Playwright Chromium installed

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm exec vitest run tests/situation-puzzle.test.tsx tests/learner-journey.test.tsx
CI=1 VS02_CAPTURE=1 pnpm exec playwright test tests/browser/situation-puzzle.spec.ts tests/browser/learner-journey.spec.ts --workers=2
shasum -a 256 -c artifacts/VS-02/SHA256SUMS
```

Screenshots use Chromium and local fonts. Pixel rendering may vary by platform. [SHA256SUMS](SHA256SUMS) pins the current source, tests and recorded captures.

## Independent review

An independent journey and accessibility review of the exact candidate revision is required before merge. The PR records the review and any finding dispositions.
