# REPO-01: public repository security baseline

**Repository:** [`benyue1978/fun-withus-bm-boleh`](https://github.com/benyue1978/fun-withus-bm-boleh)  
**Verified:** 2026-12-06 11:25:46 UTC  
**Machine-readable settings:** [`security-settings.json`](security-settings.json)

## Acceptance checklist

| Requirement | Evidence | Result |
|---|---|---|
| Public repository; `origin` points to GitHub; default branch is `main` | Repository API and `git remote -v` | Pass |
| Issues enabled | Repository API `has_issues: true` | Pass |
| Bug, content, and task forms are present | `.github/ISSUE_TEMPLATE/{bug,content,task}.yml` plus `config.yml` | Pass |
| Required labels from the label catalog exist | `.github/labels.md`, `scripts/github/bootstrap-labels.sh`, and live label list | Pass: all 19 project labels exist with the catalog colors/descriptions; GitHub default labels are also present |
| A sample Issue follows the required fields | Issue [#1](https://github.com/benyue1978/fun-withus-bm-boleh/issues/1) includes backlog ID, role/dependencies, deliverable, acceptance, size, reviewer, and risks | Pass |
| Private vulnerability reporting | Repository API reports `enabled: true`; see `security-settings.json` | Pass |
| Dependency alerts and graph | `GET /vulnerability-alerts` returned HTTP 204 | Pass |
| Dependabot security updates | `GET /automated-security-fixes` reports `enabled: true`, `paused: false` | Pass |
| Secret scanning and push protection | Repository `security_and_analysis` reports both enabled | Pass |
| `SECURITY.md` gives private reporting guidance | [`SECURITY.md`](../../SECURITY.md) | Pass |
| `main` requires PR and strict `ci`; direct/force push path is blocked | [`REPO-03 branch protection evidence`](../REPO-03/README.md) and full API snapshot | Pass |

The project-defined label catalog contains 19 labels. The live repository also retains GitHub's default labels; this checklist does not remove them. The label synchronization script is idempotent and can restore the catalog with `scripts/github/bootstrap-labels.sh benyue1978/fun-withus-bm-boleh`.

## Scope notes

GitHub's private vulnerability reporting, dependency alert, and automated security-fix REST endpoints were enabled with the repository owner's authorized `gh` session and then read back. Secret scanning and push protection were already enabled. This packet records settings as observed at the verification time; administrators can change them later.

The API also reports secret scanning for non-provider patterns and secret validity checks as disabled. They are outside this issue's acceptance criteria and are not represented as enabled. Branch protection is verified separately in REPO-03 to keep required status contexts and failure/skip behavior evidence together.

See [GitHub's repository REST endpoints](https://docs.github.com/en/rest/repos/repos), [private vulnerability reporting setup](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository), and [public repository security guidance](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories).

## Independent review

`/root/repo01_review` independently checked commit `eb421b3169c842c2ab05e6f9a02dbc8c15183ceb`, including live GitHub settings, issue fields, labels, issue forms, branch protection references, scope limits, and reproducibility. Result: **PASS**, no P0/P1/P2 findings. The reviewer observed the security-settings snapshot at `11:25:46 UTC` and live values at approximately `11:29–11:30 UTC`; no drift was found. The review report is recorded in `docs/planning/05-review-protocol-and-log.md` §19.
