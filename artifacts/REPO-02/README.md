# REPO-02 local acceptance evidence

**Reviewed source commit:** `3a9334d3c6219376ba67f0a306dfe6d521defb92` on `codex/repo-02-pwa-scaffold`  
**Result:** Local checks pass. GitHub-hosted Actions checks are pending the pull request. No Vercel deployment was created.

## Local checks

Toolchain pins: Node.js `24.21.0`, pnpm `12.9.1`.

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile` | PASS; lockfile is current. |
| `pnpm lint` | PASS. |
| `pnpm typecheck` | PASS. |
| `pnpm unit` | PASS; 2 test files, 9 tests. Includes negative metadata-leak cases for actor, author, and reviewer ID keys. |
| `pnpm content-audit` | PASS; `smoke-pack@smoke-pack-1`. This is only the bootstrap smoke-pack guard. |
| `pnpm build` | PASS; static bundle generated under `dist/`. |
| `pnpm browser-smoke` | PASS; 2 Playwright tests. Covers offline shell/content/icon fetch and graceful online use when service-worker registration is unavailable. |

## Offline browser evidence

The supplemental screenshot run used the repository's `browser_smoke.py` with the `webapp-testing` local-server helper. The helper root and Python Playwright environment are installation-specific; `pnpm browser-smoke` is the portable, authoritative automated check.

```sh
python <webapp-testing-skill-root>/scripts/with_server.py \
  --server 'pnpm build && pnpm preview --host 127.0.0.1 --port 4173 --strictPort' \
  --port 4173 -- \
  <playwright-venv>/bin/python artifacts/REPO-02/browser_smoke.py
```

Observed output: `http_status=200`; build ID `3a9334d3c621`; content pack `smoke-pack-1`; service-worker cache `bm-boleh-shell-3a9334d3c621-smoke-pack-1`; cached paths include `/`, hashed JS/CSS, the smoke pack, manifest, and `/icons/app-icon.svg`; `offline_reload=PASS`; `workflow_labels_visible=false`; `page_errors=[]`.

| 390 CSS px viewport | Capture |
|---|---|
| Online | ![Neutral scaffold online at 390 CSS px](neutral-shell-online-390.png) |
| Offline after reload | ![Neutral scaffold offline at 390 CSS px](neutral-shell-offline-390.png) |

## Scope boundary

The page is a neutral diagnostic shell, not game UI or a Figma-parity claim. The smoke audit prevents workflow metadata in the fixture; it is not the future agent author/reviewer/release pipeline. CONTENT-OPS-01–03 remain required MVP implementation tasks. The CI workflow uses no model API or production secrets. GitHub Actions results and PR review remain to be recorded from the PR; this local evidence does not claim those checks have run.
