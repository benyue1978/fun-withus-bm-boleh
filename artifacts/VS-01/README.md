# VS-01 — Today to puzzle feedback

Issue [#81](https://github.com/benyue1978/fun-withus-bm-boleh/issues/81) adds the first interactive learner slice. Open /learn from the visible link on the neutral smoke shell. The smoke route remains at / during this slice. VS-06 should make the learner landing the default entry and retain a separate smoke route, with the production pack availability guard in place.

## Accepted inputs

| Dependency | Accepted revision | Source |
| --- | --- | --- |
| ARC-01 | 735ca1e3096db7d9b0170cce42c1bbe5443f417c | [Portable schema](../ARC-01/README.md) |
| ARC-04 | 11898c2c1f4f4f9f688a66a3890d85bc2e0f0a35 | [Progress ports](../ARC-04/README.md) |
| DES-01 | 1ccd538e792a8c82591c9567b50e6c8d27b43b7c | [Journey map](../DES-01/README.md) |
| DES-11 | 8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9 | [Design handoff](../DES-11/README.md) |
| FONT-01 | 9db69ffb83c25cefc09e51684eadafc2b5d45f86 | [Local fonts and rights](../FONT-01/README.md) |
| ENG-01 | 0546409a4afa62989c6961a71f2480a9ca60bb34 | [Response evaluator](../ENG-01/README.md) |
| ENG-04 | f41f400f24fd8b6eafd0eec6cb8b508a9a87e6c6 | [Attempt transitions](../ENG-04/README.md) |

## Implementation

[App](../../src/App.tsx) owns Today, route navigation and feedback. The [styles](../../src/app.css) use the pinned local fonts and Jalan Kata colors, route line and mission surface. [FirstStopPuzzle](../../src/learner/FirstStopPuzzle.tsx) exposes a submission adapter for the VS-02 integration. The [first-stop fixture](../../src/learner/first-stop.ts) is a synthetic UI example. It uses a small asynchronous adapter to demonstrate accepted, rejected and failed checks. The later situation puzzle can replace this adapter and form with the bound evaluator and attempt transitions.

The fixture opens at 00:00 Asia/Kuala_Lumpur on 1 February 2027, corresponding to 2027-01-31T16:00:00.000Z under the pinned timezone rules. The date is a test input. The UI blocks direct puzzle and feedback navigation before the boundary and refreshes at the boundary while the page stays open. A failed check preserves the selection for retry. Leaving the puzzle ignores any later result.

The sample does not establish a content release, qualified Malay approval or rights clearance. This slice does not implement Spark, save or due review. No account or backend is required.

## Subsequent integration

VS-02 replaces the temporary first-stop adapter in App and updates the journey tests. The captures below remain the historical VS-01 baseline reviewed at `85082c055d0a50ee98f6efcbfa8b6b077dd5097e`. The live checksums track the current shared source and tests. The reviewed source remains available at that Git revision.

## Browser captures

The [capture directory](captures/) contains full-page Chromium images at 390 × 844 and 1440 × 900. The browser test sets the clock just before and at the boundary, follows the puzzle, checks a wrong answer, retries and checks the correct answer.

| State | 390 | 1440 |
| --- | --- | --- |
| Before release | [Image](captures/390-before-release.png) | [Image](captures/1440-before-release.png) |
| At release | [Image](captures/390-at-release.png) | [Image](captures/1440-at-release.png) |
| Puzzle | [Image](captures/390-puzzle.png) | [Image](captures/1440-puzzle.png) |
| Retry feedback | [Image](captures/390-retry-feedback.png) | [Image](captures/1440-retry-feedback.png) |
| Accepted feedback | [Image](captures/390-accepted-feedback.png) | [Image](captures/1440-accepted-feedback.png) |

## Verification

From the repository root, with the pinned toolchain and Playwright Chromium installed

    pnpm install --frozen-lockfile
    pnpm lint
    pnpm typecheck
    pnpm unit
    pnpm content-audit
    pnpm build
    pnpm browser-smoke
    VS01_CAPTURE=1 pnpm exec playwright test tests/browser/learner-journey.spec.ts --workers=1
    shasum -a 256 -c artifacts/VS-01/SHA256SUMS
    git diff --check

The unit tests cover the exact boundary against pinned timezone rules, direct route blocking, selection, pending/error recovery and late results after exit. The browser tests cover keyboard focus, feedback, both widths and automatic unlock at midnight. Local verification passed. The source and captures are pinned in [SHA256SUMS](SHA256SUMS).

## Independent review

[Independent journey and accessibility review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/91#issuecomment-7735149609) by /root/eng03_fix passed at `85082c055d0a50ee98f6efcbfa8b6b077dd5097e`. No S1 or S2 findings. The reviewer checked design, time boundaries, keyboard and focus behavior, responsive paths, test results and checksums. This record is the only change after the reviewed revision.

VS01-R1 (S3, nonblocking) — Real assistive-technology testing and qualified Malay review remain unverified. Subsequent accessibility and content validation work owns these checks. The synthetic submission adapter is temporary and VS-02 owns evaluator integration.
