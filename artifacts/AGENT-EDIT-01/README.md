# AGENT-EDIT-01 · Malay agent editorial review

Issue [#433](https://github.com/benyue1978/fun-withus-bm-boleh/issues/433).

## Outcome

The Malay editor agent is the final language reviewer under the [editorial policy](../../docs/planning/agent-editorial-policy.md). The [skill](../../skills/bm-boleh-malay-editor/SKILL.md) is now v1.0.1. Its [v1.0.0 snapshot](skill-v1.0.0.md) preserves the instructions used for the first pass. The [skill recheck](skill-iteration-recheck.md) describes the evidence-aware severity change.

Three agents reviewed L01–L60 in [batches 1](lessons-01-20.md), [2](lessons-21-40.md) and [3](lessons-41-60.md). A separate agent adjudicated optional variants and independently rechecked the two material corrections. [Correction recheck](correction-recheck.md), [final fix recheck](final-fix-recheck.md) and [rebuilt recheck](rebuilt-recheck.md) retain the scope and findings.

The successor is [1.3.5](candidate/manifest.json), checksum `027673f6c70889580a54bb554864fc1a50b96aa2b2b36ba06ad00b9ed4a803ce`. L43 clarifies the requested word and L59 supplies the missing amount. The original 1.3.4 remains unchanged. [Editorial summary](editorial-summary.json) records the 60 lesson decisions and exact evidence hashes. Optional wording suggestions remain in the batch reports. Five changed-context glosses have [independent decisions](gloss-recheck.json).

## Reproduce

```sh
node scripts/build-agent-edit-01.mjs --check
node scripts/summarize-agent-edit-01.mjs --check
node --test tests/public-release.test.mjs
```

The [gate recheck](gate-recheck.md) records independent validation of the version-bound editorial gate. The gate checks subject coverage, distinct recorded actors, skill and artifact hashes, and blockers. The [rights gate recheck](rights-gate-recheck.md) confirms agent rights-review compatibility without granting rights. The [support recheck](support-recheck.md) confirms the successor mapping, and the [final evidence recheck](final-evidence-recheck.md) checks the summary and policy. These checks cannot establish that a model actually reviewed the text or that its linguistic judgment is correct.

## Boundaries

The review scope differs by batch and includes sampled transfer models in some batches. External source claims and public rights were not fully independently verified. Agent editorial acceptance does not grant public-distribution rights or establish real learner outcomes. The successor is an internal candidate and is not a deployment authorization. The local default remains 1.3.4. Public use requires the separately bound support, rights and other release evidence.
