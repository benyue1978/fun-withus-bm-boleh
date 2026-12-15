# VS-05 — Due review

Issue [#85](https://github.com/benyue1978/fun-withus-bm-boleh/issues/85) adds a standalone review view for integration into the learner journey. The task uses the accepted [review-v1 contract](../../docs/architecture/review-v1.md), [progress adapter](../../src/domain/progress.ts), and [design handoff](../../docs/design/DESIGN_HANDOFF.md).

## Accepted dependencies

| Dependency | Accepted revision | Evidence |
| --- | --- | --- |
| ARC-05 | `f06f98c09303ceb1b7604114a5c4f28461a55efa` | [Calendar and queue contract](../../docs/architecture/review-v1.md) |
| VS-04 | `00cb11d636e117ea976300ab8070e8bf37c68de3` | [Local progress recovery](../VS-04/README.md) |
| DES-11 | `8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9` | [Design review](../DES-11/README.md) |
| FONT-01 | `9db69ffb83c25cefc09e51684eadafc2b5d45f86` | [Local fonts](../FONT-01/README.md) |

## Integration

[DueReview](../../src/components/DueReview.tsx) accepts the validated learner projection, versioned schedules, profile ID and an injected review clock. It uses `listDueReviews` for inclusive due boundaries and stable order, and `deferReview` to show the next local availability after confirmation. It displays one transfer context at a time and identifies the edition where the word was first practiced. A missing or mismatched prompt version shows a recovery path.

The caller maps the projection's content version ID to `promptContentVersionId`, supplies the observed clock and high-water value, evaluates the reply, and commits the corresponding transition. The answer callback returns learner-facing feedback only after confirmation. The defer callback resolves after confirmation. Both callbacks must reject on an unconfirmed write so the view retains the reply and offers retry. The caller owns event IDs, persistence, deduplication, and updating the schedule list. The view retains the session position through feedback and deferral. The exit callback returns to the caller's Today view.

## Evidence

The [preview](preview.html) uses a synthetic review projection with representative situations and a fixed New York clock at R18's UTC instant. The preview assigns its own content version to the adapted projection. The learner projection supplies a transfer context and an answer model, with no choice options. The view therefore accepts a free response and passes it to the caller for evaluation. Add `?before` for the second before the boundary or `?single` for the isolated empty transition. The preview simulates answer evaluation and storage. It does not establish language accuracy, real persistence, or production assistive technology behavior.

The [browser index](browser-2026-12-15/index.json) maps captures at 320, 390, 768 and 1440 CSS px to the same first due item. The view uses local pinned fonts, native labeled input and buttons, visible focus, status and error announcements, and reduced motion styles. Browser tests cover keyboard focus, narrow reflow, the boundary, five-to-four, defer and single-to-empty. Real screen reader and device testing remain for ACC-01.

## Verification

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
node artifacts/VS-05/capture.mjs
git diff --check
```

Local checks passed. Unit: 47 Vitest cases plus the Node suite. Browser smoke: 38 cases. The capture command uses a loopback Vite server and Chromium.

## Independent review

VS05-R1 (S2) raised the generic explanation and placeholder situation in the initial captures. The view now resolves the introduction edition from the learner projection and names it in the explanation. The preview uses representative situations and the captures were refreshed. Owner is the VS-05 author. Independent recheck is pending. The reviewer should check the exact candidate revision, source and capture evidence, boundary and recovery paths, and record findings and dispositions before acceptance.
