# LONG-03 · Simulated course journey

Issue #359. Candidate revision 33d63c2b6ed2a014120ebf537869d5a84e18a59f. PACK-04 candidate SHA-256 2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e. Browser Chromium through Playwright 1.65.2, fresh isolated contexts. Clock fixed at 2027-02-01 12:00 UTC and advanced one day per lesson through day 60, then to day 90 (2027-05-01). These are simulated dates.

## Reproduce

From repository root, with the pinned Node and pnpm versions and Playwright Chromium installed

```sh
pnpm install --offline --frozen-lockfile
BM_BUILD_DIR=/tmp/bm-long03-dist pnpm build
python3 artifacts/LONG-03/serve.py /tmp/bm-long03-dist
```

In another terminal

```sh
node artifacts/LONG-03/run.mjs
```

The server binds only 127.0.0.1:5197. Use a fresh build directory if the path already exists. The script drives rendered controls and uses candidate answer keys in the test process. It exits nonzero on assertion failure.

## Results

The final run exited 0. [Results](results.jsonl) record 60 completed lessons and 480 checked steps, each story heading and the following checkpoints.

* Day 31 reload retained the route start control. Offline reload also retained it after the service worker had become ready during the journey.
* After lesson 60, Explore opened topic practice and accepted a reply through feedback and Continue. The script leaves the remaining topic questions untested.
* Day 90 showed 448 due words and the first due date of 2 February 2027 at 05:00 MYT. The deliberately mismatched reply used the comparison and self-assessment path before review feedback.
* Download contained 480 attempts. A fresh context imported the file after preview and confirmation. Reload and a second download retained 480 attempts and at least one review record.

Earlier attempts failed in test helpers due to an ambiguous button selector, keyboard focus during sorting, and a collapsed archive group. The final script uses explicit move controls and the Today route. A mismatched review answer requires self-assessment. These failures were harness issues, not confirmed product defects.

## Limits

This tests a single synthetic path with answer keys, one browser and a fast-forwarded fixed clock. It does not measure real retention, learning outcomes, accessibility across assistive technologies, long-running device storage reliability, or every practice and review branch. Independent reviewer should rerun critical assertions. No qualified learner validation is claimed.
