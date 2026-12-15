# TPL-04 — Context and expression matching

Issue [#113](https://github.com/benyue1978/fun-withus-bm-boleh/issues/113) adds the fourth interaction renderer. The [component](../../src/components/ContextExpressionPuzzle.tsx) renders the bound scene, contexts and expressions, ordered hints, targeted feedback, retry and continuation. Each expression can be assigned once. Native select controls support keyboard use. The shared attempt engine remains responsible for scoring and transitions.

## Contract and persistence

The view checks the exact pack, puzzle, template and step references and allowlists learner fields. The [checkpoint contract](../../src/domain/puzzle-progress.ts) keeps legacy situation choice IDs and uses canonical typed response identities for the other templates. Pair order does not change identity. The [local adapter](../../src/adapters/indexeddb-progress.ts) and [portable import validator](../../src/domain/progress-transfer.ts) reject mismatched submission identities. Existing versioned records retain their original format.

Two presentation-only synthetic scenarios exercise distinct edition and target references. Their copy is adapted for visual and interaction testing. The underlying evaluator routes come from the accepted ARC-03 synthetic fixture. These scenarios do not establish language approval or content-release eligibility.

## Evidence

[Browser journey tests](../../tests/browser/template-context.spec.ts) cover four widths, keyboard selection, one-to-one matching, both hints, rejected and accepted feedback, exit/resume while offline and reload after reconnection. The isolated harness uses session storage for checkpoints. [Native IndexedDB tests](../../tests/browser/context-persistence.spec.ts) separately verify rejection of mismatched identities on local writes and import. [Unit tests](../../tests/context-expression.test.tsx) cover malformed inputs and failed checkpoint retry.

The [capture index](capture-index.json) identifies the two scenarios and states. Run the following from the repository root to reproduce the screenshots and checks.

```sh
CONTEXT_BASE_URL=http://127.0.0.1:4199 CONTEXT_CAPTURE=1 pnpm exec playwright test --config playwright.context.config.ts
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke --workers=4
shasum -a 256 -c artifacts/TPL-04/SHA256SUMS
git diff --check
```

The exact-head independent review and hosted checks are recorded on the pull request. Real assistive-technology testing remains part of ACC-01. The component is standalone until the verified runtime pack integration connects all templates.
