# WARM-01 browser CI follow-up

[Run 50167228083, browser-smoke](https://github.com/benyue1978/fun-withus-bm-boleh/actions/runs/50167228083/job/154705780337) failed the root-affix and reduplication keyboard tests. The new optional disclosure is the first tab stop in the player fixture. Both tests now verify its focus and use a second Tab to reach the first radio. Existing retry, rejection, persistence and offline assertions remain in place.

After merging main `bf1bf4c` into the task branch, the 10 focused browser tests passed with `CI=1 pnpm exec playwright test root-affix.spec.ts reduplication.spec.ts lesson-warmup.spec.ts --workers 4`. The full `CI=1 pnpm browser-smoke` run passed all 192 tests. Independent recheck is requested.
