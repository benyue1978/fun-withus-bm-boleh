# PILOT-02 · Versioned day-30 study option

This is a local, disabled-by-default validation option for [#401](https://github.com/benyue1978/fun-withus-bm-boleh/issues/401). It prepares an activation-anchored observation window. It records no actual study approval, participant results or public release.

## Handoff

- [Chinese owner checklist](../../docs/research/validation-owner-checklist-zh.md)
- [Operator runbook](../../docs/research/validation-operator-runbook.md) and [session guide](../../docs/research/validation-session-guide.md)
- [Versioned consent policy](../../docs/research/day30-consent-option.md)
- [Original decision proposal](../VALIDATION-ENV-01/day30-decision.md)

`pilot-v1` keeps its original limits. The `pilot-v2` extension requires a separate initial opt-in and verified activation within 24 hours. Its exclusive cutoff is midnight after activation date + 30, bounded by retention. The primary window remains available without extension consent. The owner must approve the protocol, consent wording and privacy plan before a v2 study can be started. Missing coverage remains censored.

## Verification and review

The launcher, runtime, reconciliation and calendar have synthetic tests. The historical metrics module remains byte-identical to the earlier pinned decision packet. New analysis uses `metrics-v2.mjs` and the pinned IANA calendar. Review records in this directory distinguish author work, independent findings, rechecks and limitations. Actual human consent, continuous observation, language and rights approval remain unverified.

The synthetic consent screen is shown at [390 px](consent-390.png), [768 px](consent-768.png) and [1440 px](consent-1440.png). Run `pnpm exec playwright test tests/browser/research-local.spec.ts tests/browser/validation-environment.spec.ts --workers=2` for the focused browser checks. Real assistive-technology testing remains necessary.
