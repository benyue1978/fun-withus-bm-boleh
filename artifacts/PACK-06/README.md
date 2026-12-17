# PACK-06 — Real candidate runtime verification

Issue [#289](https://github.com/benyue1978/fun-withus-bm-boleh/issues/289).

The default local Vite development and production build now select the pinned
60-lesson candidate in `content/local-assembled-candidate.json`. The build
reassembles and checks the nine inputs. It emits only the learner projection
and matching evaluator. Internal candidates are rejected in Vercel environments.
The separate public release path remains gated.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
# For the production-mode offline PWA
pnpm build
pnpm preview
```

Open `/learn`. A fresh browser profile starts at Lesson 01 regardless of the
device date. Existing local progress remains bound to its content version.
The earlier 30-lesson candidate is available only through the explicit
`BM_PACK_MODE=configured` compatibility path.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm unit
node --test tests/local-assembled-pack.test.mjs
pnpm exec eslint scripts/production-pack.mjs tests/local-assembled-pack.test.mjs
pnpm content-audit
pnpm build
PWA_ASSET_DIR=dist node --test tests/pwa-identity.test.mjs
PACK06_CAPTURE=1 pnpm browser-smoke --workers=4
```

The local run passed 42 Vitest files and 185 browser tests. The new tests
bind all 960 accepted and rejected answer routes, simulate progress across
all 60 lessons and check completion with a clock rollback. Chromium checks
all four templates, archive access through Lesson 60, offline reload and
resume, saving, review completion, keyboard entry and four viewport widths.
The browser test's answer keys remain in the test process.

The captures in `captures/` show actual local production-mode screens at
320, 390, 768 and 1440 pixels, plus story and review views. The mobile
navigation and route labels were adjusted after visual inspection.

## Limits

This is local technical verification. Browser accessibility snapshots and
keyboard tests do not establish real assistive-technology usability.
Qualified Malay editing, public rights clearance, real learner validation,
hosted delivery verification and explicit launch approval remain outstanding.
No deployment was created.
