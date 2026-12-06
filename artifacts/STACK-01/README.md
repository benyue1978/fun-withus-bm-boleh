# STACK-01 acceptance evidence

## Environment

- Worktree: `/Users/song.yue/.codex/worktrees/bm-boleh/fun-withus-bm-boleh`
- Node: `v24.21.0` (`node --version`)
- npm: `8.1.0` (`npm --version`)
- pnpm: `12.9.1` (`pnpm --version`)
- Spike location: fresh temporary directory `/tmp/bm-stack-spike/bm-boleh-stack-spike` (outside the repository)
- Date: 2026-12-06

## Commands and observed output

```text
$ node --version
v24.21.0
$ npm --version
8.1.0
$ pnpm --version
12.9.1
$ mkdir -p /tmp/bm-stack-spike && cd /tmp/bm-stack-spike && pnpm create vite bm-boleh-stack-spike --template react-ts
create-vite v9.4.0
Scaffolding project in /private/tmp/bm-stack-spike/bm-boleh-stack-spike...
Done. Now run:
  cd bm-boleh-stack-spike
  pnpm install
  pnpm dev
Done in 1.1s using pnpm v12.9.1
$ cd /tmp/bm-stack-spike/bm-boleh-stack-spike && pnpm install
Downloading @oxlint/binding-darwin-arm64@1.96.0: 0.00 B/6.04 MB
Downloading @typescript/typescript-darwin-arm64@7.0.2: 0.00 B/9.27 MB
Packages: +29
Progress: resolved 29, reused 16, downloaded 13, added 29, done
dependencies:
+ react 19.3.1
+ react-dom 19.3.1
devDependencies:
+ @types/node 26.6.11
+ @types/react 19.3.3
+ @types/react-dom 19.3.0
+ @vitejs/plugin-react 6.3.1
+ oxlint 1.96.0
+ typescript 7.0.2
+ vite 8.4.1
Done in 1.4s using pnpm v12.9.1
$ pnpm build
> tsc -b && vite build
vite v8.4.1 building client environment for production...
✓ 20 modules transformed.
dist/index.html                   0.47 kB │ gzip:  0.30 kB
dist/assets/react-CHdo91hT.svg    4.12 kB │ gzip:  2.06 kB
dist/assets/vite-BF8QNONU.svg     8.70 kB │ gzip:  1.60 kB
dist/assets/hero-CLDdwZDr.png    13.05 kB
dist/assets/index-D64VDMd1.css    4.10 kB │ gzip:  1.47 kB
dist/assets/index-C1aSjDV5.js   221.92 kB │ gzip: 69.16 kB
✓ built in 187ms
$ find dist -maxdepth 2 -type f -print | sort
dist/assets/hero-CLDdwZDr.png
dist/assets/index-C1aSjDV5.js
dist/assets/index-D64VDMd1.css
dist/assets/react-CHdo91hT.svg
dist/assets/vite-BF8QNONU.svg
dist/favicon.svg
dist/icons.svg
dist/index.html
```

The created project had an install-generated lockfile; the spike validated that pnpm installs the template dependencies and produces static files in `dist/`. The command records the generated Vite/React package versions as observed on this date; application dependency versions and lockfile will be selected and committed by REPO-02. Output above includes the package installation/build lines used as acceptance evidence; progress animation and host-specific paths are omitted.

## Acceptance/review note

The spike is a clean temporary static-build proof, not an application test or a claim about service-worker/cache behavior. Portability and update/recovery rules are specified in [ADR-008](../../docs/architecture/ADR-008-frontend-toolchain.md); those behaviors require implementation evidence in later tasks. Independent architecture review of the exact repository diff is assigned to the controller and remains pending here.

## Independent review result

- Reviewer: `/root/stack_task_reviewer` (Luna), exact repository diff from `f9b2bbe` through `c10ab2496bd319bb7d71e4c03451c1137ecb2c12`.
- Spec compliance: **PASS**. Task quality: **PASS**.
- Finding `STACK-01-S3-01`: initial note summarized rather than recorded the literal `find dist` output. The output was added in `c10ab2496bd319bb7d71e4c03451c1137ecb2c12`; the same reviewer confirmed it addressed.
- `/root/product_scope_review` rechecked the changed no-Preview policy across repository docs and Issues #2–#5: **PASS**. It also reviewed the implementation-plan gate separation; see Section 14 of the review log.
