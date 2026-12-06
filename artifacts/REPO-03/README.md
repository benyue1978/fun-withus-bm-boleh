# REPO-03: protect `main`

**Repository:** [`benyue1978/fun-withus-bm-boleh`](https://github.com/benyue1978/fun-withus-bm-boleh)  
**Branch:** `main`  
**Settings snapshot:** [`branch-protection.json`](branch-protection.json)  
**Retrieved:** 2026-12-06 11:09:23 UTC

**GitHub API check:** `GET /repos/benyue1978/fun-withus-bm-boleh/branches/main` returned `protected: true`; `GET /repos/benyue1978/fun-withus-bm-boleh/branches/main/protection` returned the settings in the snapshot.
**Current task state:** the protection settings are active. Both fail/skip behavior tests passed as expected and their temporary PRs were closed without merging. Independent recheck passed on candidate `371f445483587cb0300adb328ec2984734d8abf8`; Issue [#4](https://github.com/benyue1978/fun-withus-bm-boleh/issues/4) will close when PR [#16](https://github.com/benyue1978/fun-withus-bm-boleh/pull/16) merges.

## Active rules

- PR required to update `main`. `required_pull_request_reviews` is enabled with `required_approving_review_count: 0`: no fictitious GitHub approval count is required for agent-operated work, while independent artifact review remains mandatory in the repository process and PR record.
- The required status is the exact GitHub Actions context `ci`, with `strict: true` so the head must include current `main`.
- Administrators are subject to the rules. Force pushes and branch deletion are disabled. PR conversation resolution is required. Stale approvals are dismissed if an approval is later added.
- No Vercel Preview status is required. The repository CI workflow contains no deployment job. At the settings check, GitHub's deployments endpoint returned an empty list; no deployment was created by this task. Vercel project-level configuration was not read or changed. Production launch remains a separate decision and is not authorized by merge.

## Why `ci` blocks failed or skipped work

The always-running `ci` job in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) depends on all six child jobs: `lint`, `typecheck`, `unit`, `content-audit`, `build`, and `browser-smoke`. It compares each `needs.<job>.result` with `success`; any `failure`, `cancelled`, or `skipped` result fails the aggregate. The branch rule requires that aggregate, not only the child jobs.

The live settings are in place. Test PRs #14 and #15 have verified the failed- and skipped-child paths; their child result, aggregate result, and blocked merge state are recorded below. The latest independent recheck passed at commit `371f445`; the previously found status discrepancies are resolved. Issue #4 closes when PR #16 merges.

## Verification log

| Evidence | Result |
|---|---|
| Protected-branch API read | Pass: `main` reports protected, `ci` strict, PR rule enabled, admin enforcement enabled, force push/deletion disabled. See the JSON snapshot. |
| GitHub deployments endpoint | Pass at check time: no deployment records returned. This is not a Vercel project settings audit. |
| Failing child PR | Pass: [PR #14](https://github.com/benyue1978/fun-withus-bm-boleh/pull/14) had `unit=FAILURE`, the other five child jobs passed, and aggregate [`ci=FAILURE`](https://github.com/benyue1978/fun-withus-bm-boleh/actions/runs/47641970047). GitHub reported `mergeStateStatus=BLOCKED`. The intentionally failing draft PR was closed without merging. |
| Skipped child PR | Pass: [PR #15](https://github.com/benyue1978/fun-withus-bm-boleh/pull/15) had `unit=SKIPPED`, the other five child jobs passed, and aggregate [`ci=FAILURE`](https://github.com/benyue1978/fun-withus-bm-boleh/actions/runs/47642224311). GitHub reported `mergeStateStatus=BLOCKED`. The intentionally skipped draft PR was closed without merging. |
| Independent repository-operations review | Pass: `/root/repo03_settings_review` rechecked candidate `371f445483587cb0300adb328ec2984734d8abf8`; no remaining findings. |

The JSON file preserves the full branch-protection endpoint response, including nested `{ "enabled": ... }` values and disabled defaults such as signature requirements, linear history, branch creation blocking, branch locking, and fork syncing. It contains no locally added or normalized fields.

## Portability and limits

These settings are GitHub controls; the portable process contract remains in `AGENTS.md` and this document. A different Git host must translate the same outcomes: pull-request-only updates, a strict aggregate check, no force/deletion, and independent review evidence. `required_approving_review_count: 0` is specific to the agent-only repository model and must be revisited if human reviewers are introduced. GitHub's REST branch-protection endpoint requires repository administration permission; see the [official endpoint documentation](https://docs.github.com/en/rest/branches/branch-protection#update-branch-protection).
