# TPL-02 — Word form and meaning

Issue [#111](https://github.com/benyue1978/fun-withus-bm-boleh/issues/111). Starting main `f62584f6df431a8c2ecf451933ae9dea23459748`.

## Accepted inputs

| Input | Revision | Artifact |
| --- | --- | --- |
| ARC-03 | `d347e20cfdf3d53803bf9c190b1d0baea0be5e14` | [Template contract](../../docs/architecture/puzzle-template-contracts.md) |
| TPL-01 | `f62584f6df431a8c2ecf451933ae9dea23459748` | [Reusable interaction](../TPL-01/README.md) |
| DES-11 | `8f0a4bc5481a8884e9fdf0b3ad473f6fe0c3ccb9` | [Design handoff](../DES-11/README.md) |
| FONT-01 | `9db69ffb83c25cefc09e51684eadafc2b5d45f86` | [Local fonts](../FONT-01/README.md) |

## Handoff

[WordFormMeaning](../../src/components/WordFormMeaning.tsx) consumes the exact bound attempt context and matching learner projection. It presents one fixed form and 2–6 meanings, submits the exact form/meaning ID pair to the shared attempt engine, and resolves feedback by the returned ID. Invalid shapes or mismatched versions show a safe exit. The caller supplies submission identity, checkpoint, record and navigation callbacks using the same interface as TPL-01. A failed operation retains its retry closure and submission identity. The caller owns durable storage and navigation guards.

Native labelled radios support keyboard selection. The fixed form is associated with the group, ordered hints use a polite live region, and feedback and retry move focus to the heading and first choice respectively. The renderer reuses the accepted local design styles. The [synthetic fixture builder](../../tests/browser/fixtures/word-form-data.mjs) supplies distinct bound examples for `edition-02-step-1` / `target-006` (bungkus) and `edition-02-step-2` / `target-007` (pinjam). Both use the same projection fields and evaluator routes.

## Review lenses

- Static relationships — exact pack, puzzle, template and step references bind the form and meaning IDs; source fixture checksums are rebuilt. Structural audit passes while candidate status remains blocked.
- Time — release and review scheduling belong to the caller. The component preserves the pinned snapshot and submitted UTC instant through the shared attempt engine. No clock or release decisions are made by this view.
- Journey — the [browser tests](../../tests/browser/word-form.spec.ts) cover both examples, hints, wrong/retry, correct, exit/resume, reload, failed recording with stable ID, invalid input and offline continuation after loading.
- Process — fixture generation, capture commands and hashes are portable. The harness uses synthetic session storage. Native IndexedDB durability remains the responsibility of the integrated progress adapter and its existing tests.
- Access and portability — captures at 320, 390, 768 and 1440 CSS px, keyboard focus and live status checks use Chromium and local fonts. The browser test checks rendered text for internal workflow keys. Real assistive technology testing remains ACC-01 work.

The examples are synthetic and do not establish qualified Malay approval, rights clearance or learner validation. Internal evaluator routes and workflow metadata are not rendered. No release or deployment is authorized.

## Verification

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
WORD_FORM_URL=http://127.0.0.1:4275 WORD_FORM_CAPTURE=1 CI=1 pnpm exec playwright test --config playwright.word-form.config.ts --workers=1
shasum -a 256 -c artifacts/TPL-02/SHA256SUMS
git diff --check
```

Local checks and four isolated Chromium tests passed. [Captures](captures/) show both examples at all four widths and hint, rejected and accepted states at 390px. The isolated server uses port 4275. The standard hosted CI checks remain required.

## Review

Independent template review of the exact PR head is pending. Record findings, severity, disposition and independent recheck before acceptance. S1/S2 findings block merge.
