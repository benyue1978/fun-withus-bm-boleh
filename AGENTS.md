# Agent Workflow

This file defines how coding agents work in this repository. Product scope and runtime decisions are in [ARCHITECTURE.md](ARCHITECTURE.md) and the [MVP charter](docs/planning/00-mvp-charter.md); task definitions and acceptance evidence are in the [backlog](docs/planning/03-task-backlog.md).

## Work intake and task size

- GitHub Issues are the canonical work queue. Before changing files, identify the issue ID in the Issue body, acceptance criteria, dependencies, expected output, and independent reviewer. GitHub forms use fixed title prefixes, so the required backlog ID belongs in the body. If the repository is not yet connected to GitHub, work from a named backlog ID and record the blocker; do not claim an Issue exists.
- Keep each change independently reviewable and deliver one verifiable output. Split work larger than size M in the backlog. Do not take a dependent task until its accepted artifact and revision are available.
- One issue should represent one coherent deliverable. Link dependencies and the artifact paths/revisions; an issue being closed alone does not prove its output is usable.
- Coordinate shared-file edits before parallel work. The author of an artifact cannot be its independent reviewer.

## Branches, commits, and pull requests

- Use a task branch named `codex/<issue-id>-<short-slug>`; do not push task work directly to the protected default branch.
- Every implementation change goes through a pull request linked to its Issue (`Closes #N` or `Refs #N`). The PR states scope, outputs, verification commands/results, screenshots or recordings for UI changes, content and persistence implications, and reviewer/finding disposition.
- Do not merge while any required check is pending, failing, skipped, or stale; while a blocking S1/S2 finding is open; or before independent review and required fixes are recorded. The protected `main` branch requires a pull request and the always-running `ci` aggregate. Vercel Preview is not created or required. `ci` aggregates `lint`, `typecheck`, `unit`, `content-audit`, `build`, and `browser-smoke`, and fails if any is failed or skipped. Exact branch settings and verification evidence are recorded in [`artifacts/REPO-03/`](artifacts/REPO-03/README.md). GitHub auto-merge may merge an eligible PR when all requirements pass.
- Do not bypass branch protection, force-push shared branches, or mark an unverified command as passing. Record any unavailable check and why it cannot run.
- Use the repository's documented formatter, lint, typecheck, unit, content/schema, accessibility, end-to-end, and production-build commands as they are established. Do not invent passing output. The scaffold issue must add stable command names and make the required GitHub Actions check names explicit.

## Required review evidence

- The reviewer did not author the changed artifact and records the exact revision reviewed.
- UI and journey changes include responsive evidence at the specified widths and review the full path, including errors, time-dependent states, offline recovery, keyboard, and screen-reader status where applicable.
- Keep the neutral REPO-02 smoke shell distinct from learner UI. Do not implement player-facing screens until DES-11 and FONT-01 are independently accepted. Design acceptance uses versioned, editable repository sources and reproducible browser evidence as described in [Design handoff](docs/design/DESIGN_HANDOFF.md). Figma is optional and is never a sign-off dependency.
- Content changes include schema/reference/provenance evidence and preserve editorial/rights status. Final Malay editorial decisions use the agent editor skill and independent recheck. Agent decisions do not establish legal rights or learner validation.
- Findings include an ID, severity, evidence, impact and disposition. S1/S2 block acceptance and require a fix or explicitly re-reviewed scope change plus independent recheck. S3/S4 may be deferred with a rationale, owner role and follow-up reference or review date. Record the decision without claiming a fix. Authors do not close their own findings.
- Recheck the changed scope and affected risks after a fix. Expand the review when shared contracts or cross-cutting behavior change. Required CI and milestone gates still apply.

## Agent-operated content workflow

- Content generation, independent review, and internal release eligibility are product-development deliverables, not assumed human roles. The canonical, tool-agnostic skill instructions live under `skills/`; task-specific evidence and outputs live under `content/` and `artifacts/`.
- Follow the accepted content-author skill for bounded source research and schema-bound drafts. A different agent must review each artifact using the required content lenses and record the exact content/schema/skill revisions, source Issue, dependency and output artifact paths, role IDs, findings, dispositions, and rechecks. Include an explicit production-process/portable-handoff review.
- The deterministic `content-audit` command checks structure and recorded evidence only. Never claim it proves the reviewer actually performed the review, semantic truth, Malay fluency/accuracy, or legal rights.
- Keep `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` in repository/CI release artifacts. They must not enter learner pack projections or the client bundle, browser storage, learner copy, DOM, or accessibility tree. This pure frontend MVP has no content backend. `release-eligible` is only an internal candidate status; merge does not authorize a product release. The final Malay editorial gate is agent-operated under [agent editorial policy](docs/planning/agent-editorial-policy.md). Rights clearance remains a separate public-beta gate. Optional agent usability sessions are advisory and never a release gate; see [the session process](docs/research/agent-usability.md).
- Do not begin `CNT-*` content authoring until `CONTENT-OPS-03` is accepted. Each batch records source/provenance and rights status; unknown or revoked rights block inclusion in an internal candidate pack.

## Version handling

The MVP supports the configured content and current progress export format.
Reject unsupported versions before changing local progress. Keep same-version
export/import, conflict preview, offline recovery and local persistence working.
Do not add cross-version progress or schedule migration.

## Language boundaries

- Keep interface navigation, actions, status and instructional guidance in English. Put learning-language examples in versioned content and tag them with their actual locale.
- Mark story titles, bodies, answer choices and glosses with the language of each field. Bind supplemental hints and title annotations to the exact content revision and verify coverage when the pack changes. See [DESIGN.md](DESIGN.md#language-roles).

## Security and data handling

- Never commit credentials, access tokens, personal learner records, raw answers, notes, or private research data. Use fixtures with synthetic data.
- Keep GitHub Actions permissions read-only by default; grant only job-specific permissions. Pin third-party Actions to reviewed immutable commit SHAs.
- Pull-request workflows, including fork PRs, must not receive production secrets. Public content and Vercel deployment metadata do not justify a secret in client-side code.
- Do not create or require a Vercel Preview deployment. Vercel is the eventual static host; keep Production disabled until a separate explicit launch decision. Merging to `main` is not launch authorization.
- Do not use privileged `pull_request_target` workflows to check out or execute untrusted pull-request code. Report vulnerabilities through the repository's private security reporting path, never a public Issue.
- Review dependencies and generated files before committing. Keep the lockfile in sync with the selected package manager.

## Current repository setup status

The repository contains the REPO-02 React/Vite smoke shell, pinned package toolchain, local scripts, and a GitHub Actions workflow. Local checks and the named hosted GitHub check contexts have passed. `main` is protected by pull-request and required-`ci` rules; the exact settings and blocked-check behavior are tracked in [`artifacts/REPO-03/`](artifacts/REPO-03/README.md). No Vercel Preview or Production deployment is required by this workflow; Production launch remains a separate decision. The smoke shell does not claim game UI, Figma parity, or learner experience. See the [implementation readiness backlog](docs/planning/03-task-backlog.md).
