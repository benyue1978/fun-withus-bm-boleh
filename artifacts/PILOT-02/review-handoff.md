# Handoff document review

Reviewer study_consent reviewed the Chinese checklist, pilot packet README and English runbook against the versioned runtime behavior. This is a document review. It does not certify the runtime, actual study approval, participant consent or language quality.

| ID | Severity | Evidence | Disposition |
|---|---|---|---|
| HAND-01 | S2 | The Chinese checklist's “现在可以做” section directs recording task outcomes during uninstrumented walkthroughs without explicitly requiring appropriate consent for manual observation. The English runbook limits supervised usability to the appropriate consent process. | Open. Add a consent and approved-process prerequisite before any manual observation or recording. Explain uninstrumented mode disables app research events only. |
| HAND-02 | S3 | README says pilot-v2 requires initial opt-in and verified activation within 24 hours. These conditions apply to the optional extension, while primary participation remains available without them. | Open. Specify that the extension requires both conditions. |
| HAND-03 | S3 | English runbook describes the v2 activation and cutoff but does not state in that bullet that a confirmed first-open anchor is necessary. The linked policy and consent UI describe it. | Clarify the bullet: no confirmed eligible activation means the primary cutoff applies. |

The documents correctly retain v1 limits, separate optional enrollment consent, retention caps, local deletion and shared-copy handling. They distinguish local validation from public release. No real records were inspected.

## Reviewed SHA-256

```
b669398222f3b3170da3331499c5b54e92915bc3080908de00361cf8ba91e1f7  artifacts/PILOT-02/README.md
8394ea20adc7c17bf268660d202f379d5fd0327b04f27c0b1fe34caa3bae8947  docs/research/validation-owner-checklist-zh.md
38f93ccddd1c4785678c160ff6ef2bd515328e3747f403a1a7588d519ee383ca  docs/research/validation-operator-runbook.md
bca6681d93fdba07035c65577334e40a8924ac10175aad3424f8506c94686e80  docs/research/day30-consent-option.md
036f0e21d720dcc507ebeb676df7c34b0b6a06c488331647c5d02c7240822747  docs/research/validation-session-guide.md
7bb77789f41758ed9c3739593ec9fb3f2216c34abcb00e1bf13f5bd4ba63e82f  src/adapters/local-research.ts
afca88f0d745c229be7dcbf1fd3d17d6763d1b8ec44057dcd0daf06d3e0e3f4e  src/components/ResearchControls.tsx
```
