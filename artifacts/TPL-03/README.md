# TPL-03 — Sentence ordering

Issue [#112](https://github.com/benyue1978/fun-withus-bm-boleh/issues/112). Base `f62584f6df431a8c2ecf451933ae9dea23459748` includes accepted TPL-01. The standalone [renderer](../../src/components/SentenceOrderingPuzzle.tsx) uses the shared bound attempt engine. It supplies typed checkpoint and record effects to its caller, who owns persistence and navigation. The isolated harness uses session storage for synthetic checkpoints and tests offline navigation after loading.

## Contract and evidence

The renderer resolves the pinned sentence-ordering projection, exposes native move controls, retains focus on the moved segment, and announces its position. The evaluator matches complete ID sequences, including documented alternate orders. Hints retain their order. Checkpoint failures retain the operation for retry. The fixture builder provides separate office and library contexts with synthetic copy.

[Browser regression](../../tests/browser/template-sentence-order.spec.ts) covers keyboard movement, announcements, ordered hints, rejection, retry, exit, loaded offline resume, accepted alternatives and responsive overflow. [Unit tests](../../tests/sentence-ordering.test.tsx) cover invalid and duplicate responses, bound references, resume and failed checkpoint retry. Captures show 320, 390, 768 and 1440 CSS pixels and 390px hint, rejected and accepted states.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
TPL03_CAPTURE=1 pnpm exec playwright test --config playwright.tpl03.config.ts --workers=1
shasum -a 256 -c artifacts/TPL-03/SHA256SUMS
git diff --check
```

Local lint, typecheck, unit, content audit, build and four isolated Chromium tests passed. The standard browser smoke uses the development server on port 4174. Browser tests supply their synthetic fixture through a Playwright route. The standalone configuration also defaults to 4174. Set `TPL03_PORT=4283` for an isolated local run when that port is busy. The captures are synthetic and do not establish qualified language approval or real assistive-technology behavior. Production persistence and offline integration remain caller responsibilities.

## Independent review

Pending independent static, temporal, journey, process and portability review. Record findings, fixes and exact-head recheck in the PR before acceptance.
