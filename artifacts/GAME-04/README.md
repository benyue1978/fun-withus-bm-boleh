# GAME-04 · Browser evidence

The [mobile root and affix](captures/root-mobile.png) and [desktop reduplication](captures/reduplication-desktop.png) captures use the real PACK-04 local candidate at 390 and 1280 pixels. Both show the first optional example after a correct response. The lesson's scored exercise remains available below the practice.

Reproduce from the repository root with:

```sh
GAME04_CAPTURE=1 pnpm exec playwright test tests/browser/morphology-practice.spec.ts
```

The browser test uses keyboard activation, completes the example, switches offline, advances to the second example and closes practice. Captures and automated checks establish local behavior only. They do not establish learner outcomes, qualified language approval or public rights clearance.
