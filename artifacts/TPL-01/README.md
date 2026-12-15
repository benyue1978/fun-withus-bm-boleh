# TPL-01 — Reusable situation and register interaction

Issue [#104](https://github.com/benyue1978/fun-withus-bm-boleh/issues/104). The starting revision is `61c62d63bf29af6047ed8f600e6080d654f5f5fc` (VS-06 merge). The accepted inputs are [VS-06](../VS-06/README.md), [DES-11](../DES-11/README.md) at `8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9` and [FONT-01](../FONT-01/README.md) at `9db69ffb83c25cefc09e51684eadafc2b5d45f86`. The [template contract](../../docs/architecture/puzzle-template-contracts.md) and [attempt engine](../../src/domain/puzzle-attempt.ts) own response identity and transition rules.

## Portable handoff

[SituationPuzzle](../../src/components/SituationPuzzle.tsx) accepts an exact bound context and matching validated learner projection. The renderer obtains all situation, question, option, hint and feedback content from the projection. The evaluator resolves option IDs and feedback references. A mismatched reference or malformed hint sequence yields the unavailable view. The exported `situationPresentation` maps attempt phases to editable, feedback, outcome and hint capabilities.

| State | Interaction and handoff |
| --- | --- |
| Ready / editing | Native radio selection; Check answer becomes available after selection. Caller receives checkpoint changes through `onCheckpoint`. |
| Hint 1 / hint 2 | Ordered hints retain the draft. A persistent polite live region exposes added hint text and the status reports the level. |
| Rejected / unmatched | Focus moves to feedback. Retry returns focus to the first choice and retains the hint level. |
| Accepted / debrief | Feedback uses the evaluator's reference. Continue checkpoints before handing the state to `onContinue`. |
| Exit / resume | Exit checkpoints the exited state before calling `onExit`. Pass that snapshot as `savedAttempt` with the same context to resume. A changed reference is rejected by the engine. |
| Pending / failure | Await checkpoint and record callbacks before advancing. A failed checkpoint offers retry; a failed submission retains its ID and selection. The caller owns durable storage, navigation guards and recovery. |

The development bridge and [journaled puzzle store](../../src/learner/puzzle-session.ts) provide the integrated implementation. [Offline recovery tests](../../tests/browser/puzzle-recovery.spec.ts) exercise the native IndexedDB path and interruption handling. The isolated template harness uses session storage for synthetic checkpoints and tests offline resume after loading; it does not establish a production service-worker guarantee.

## Fixture evidence

The [fixture builder](../../tests/browser/fixtures/situation-puzzle-data.mjs) produces two separately checksummed packs from the v1.2 structural fixture. The kopitiam scenario asks for takeaway packaging. The office scenario asks a supervisor for permission to borrow a pen and includes a separate meeting-room permission step. The meeting-room step binds the separate target-002. Both use the same renderer and typed evaluator, with different prompts, options, hints and feedback. The [browser test](../../tests/browser/template-situation.spec.ts) checks structural audit, blocked candidate status, keyboard selection, ordered hints, rejection, retry, exit, offline resume, acceptance and continuation for both packs.

Captures in [captures](captures/) show both scenarios at 320, 390, 768 and 1440 CSS pixels and the hint, rejected and accepted states at 390 pixels. They use local fonts and Chromium. Actual screen-reader and device testing remains for ACC-01. The synthetic language is unqualified and confers no editorial, rights or release approval.

## Verification

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
TPL_DEV_URL=http://127.0.0.1:4274 TPL_CAPTURE=1 CI=1 pnpm exec playwright test --config playwright.tpl.config.ts --workers=1
shasum -a 256 -c artifacts/TPL-01/SHA256SUMS
git diff --check
```

The isolated browser run uses port 4274. The standard CI browser suite remains required on the PR. Independent template review identified TPL01-R1 (S2) on the office hints. The four hints now use the declared ms-MY locale and a regression checks their exact text and locale. The updated head requires independent recheck. See the [review finding](https://github.com/benyue1978/fun-withus-bm-boleh/pull/108#issuecomment-7740933768). No public content release or migration is included.
