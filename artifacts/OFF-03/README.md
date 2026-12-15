# OFF-03 learner offline status

Issue [#204](https://github.com/benyue1978/fun-withus-bm-boleh/issues/204). This change passes the existing service-worker status text from `src/main.tsx` through `App` into `LearnerJourney`. The learner root and `/learn` show it in a polite live region. The notice remains visible during normal route loading, offline play and recovery. When the route data itself cannot load, the recovery screen also displays the notice. The neutral `/smoke` page keeps its prior status presentation.

The real-candidate browser regression opens both routes, completes one Day 01 step, evicts the cached learner projection, goes offline, confirms the worker returns HTTP 503 and the incomplete-cache status appears, then confirms route navigation and saved progress remain available. It reconnects, fetches and verifies the projection, and waits for the worker's complete-cache status. It also sends the existing update-failed worker message to the actual learner listener and confirms the stale-update notice appears. The incomplete status is checked at 320, 390, 768 and 1440 CSS pixels. The test checks the live-region role and polite announcement, keeps keyboard focus on the Archive button during the status change, and confirms no horizontal overflow. Captures of the incomplete state are in `captures/`.

## Verification

Commands run from the repository root

```sh
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
OFF03_CAPTURE=1 CI=1 pnpm exec playwright test tests/browser/internal-candidate.spec.ts --grep 'offline recovery' --workers=2
git diff --check
```

Results were lint and typecheck passed, 107 Vitest tests and 48 Node tests passed, content audit passed with its documented synthetic candidate blockers, production build passed, and browser smoke passed 142/142. The focused actual-candidate repair scenarios passed 2/2. `git diff --check` passed. Build output warns that the initial JS chunk exceeds 500 kB. No cache, progress or route persistence code changed.

The browser evidence exercises actual packaged learner content and the real service worker on the local production preview. It does not establish behavior on every hosted CDN or browser. No deployment was performed. Review findings and independent recheck belong in the linked PR.

![320px learner view with incomplete-cache status](captures/root-320.png)

Other responsive captures use the same incomplete-cache state

- Root: [390px](captures/root-390.png), [768px](captures/root-768.png), [1440px](captures/root-1440.png).
- `/learn`: [320px](captures/learn-320.png), [390px](captures/learn-390.png), [768px](captures/learn-768.png), [1440px](captures/learn-1440.png).
