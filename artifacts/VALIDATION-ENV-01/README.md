# Local validation readiness

This package prepares supervised validation for the internal 1.3.3 candidate. It records no participant data, approvals, language decisions, rights clearance or launch authorization.

## Operator handoff

- [Operator runbook](../../docs/research/validation-operator-runbook.md) covers roles, candidate freeze, consent, local setup, observation, withdrawal and release gates.
- [Facilitated session guide](../../docs/research/validation-session-guide.md) provides unassisted task prompts and accessibility and recovery checks.
- Run `node scripts/serve-validation.mjs --port 4173` and open `http://127.0.0.1:4173/learn` for an uninstrumented walkthrough. The optional study build requires an externally approved plan supplied with `--plan`. See the runbook before collecting anything.
- [Editorial packets](../EDIT-CANDIDATE-133/README.md) and [study-owner decision packet](../PILOT-PREP-02/README.md) remain separate approval inputs.

## Verification

Local lint, typecheck and unit passed. The targeted Playwright run passed six tests covering compiled synthetic consent, lesson start, export, withdrawal, offline separation, cross-tab revocation, calendar cutoffs and expired/changed plans. The Node tests exercise plan validation and synthetic reconciliation. The CI aggregate remains the required merge gate.

The review records in this directory preserve intermediate revisions and subsequent rechecks. They are agent reviews and synthetic evidence. Real learner, assistive-technology, qualified language and rights checks remain outstanding. A complete activation-anchored day-30 window is unavailable under the current consent window. The study owner must decide on a separately approved revision before claiming that metric.
