# TEST-01 — Research retry isolation

Issue [#291](https://github.com/benyue1978/fun-withus-bm-boleh/issues/291) addresses the intermittent research storage retry failure in #284. The test previously navigated to /learn, which can start unrelated IndexedDB work while the test intercepts the global open method.

The retry test now navigates to the same-origin Vite source module as its document and checks that the application root is absent. It imports the research adapter without mounting the learner application. The test retains its synthetic initial failure, successful retry and exact two-open assertion. Other research journey tests retain their existing navigation.

Verification on Chromium using the repository Playwright configuration

```sh
CI=1 pnpm exec playwright test research-local.spec.ts --repeat-each 10 --workers 4
```

30 passed, including 10 retry runs. An additional isolated-server run of the retry test passed 20 repetitions. The hosted CI check and independent review remain required.
