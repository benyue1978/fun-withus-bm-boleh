# LONG-03 independent review

Reviewed #359 evidence commit `25ccf5fb38d1371510a969a331c95f492aed1e30` as `val_independent_review`. The candidate revision resolves to `33d63c2b6ed2a014120ebf537869d5a84e18a59f`. The source, public assets, Vite configuration and candidate pack showed no differences from that revision. The pack SHA-256 matches the README.

## Independent run

Built with `BM_BUILD_DIR=/tmp/bm-long03-review-dist pnpm build` and served that directory with `python3 artifacts/LONG-03/serve.py /tmp/bm-long03-review-dist`. Ran `node artifacts/LONG-03/run.mjs >/tmp/long03-review-run.log 2>&1` against this isolated server on 127.0.0.1:5197. Build and script exited 0. Stopped the review server afterward.

The rerun recorded 60 unique lessons, eight checked steps each, and 480 exported attempts. Day 31 reload and offline reload reached the Start lesson control. Topic practice reached feedback and Continue. Day 90 showed the expected 448 due words and due date, and review reached feedback. A new browser context imported the download after preview confirmation, reloaded and re-exported 480 attempts with review records. The script drives rendered controls with accepted answers from the pack and a fixed browser clock. Continue requires accepted step feedback. The saved JSONL covers the same checkpoints.

## Scope and limitations

No blocking finding in the sampled script or rerun. Offline was tested after prior online use and service-worker caching. Cross-context import used the same browser and machine with a fresh context. One topic response and one due review were exercised. The script does not establish real elapsed time, learner retention, linguistic accuracy, device durability or assistive-technology usability. The 480 attempts are synthetic test data.
