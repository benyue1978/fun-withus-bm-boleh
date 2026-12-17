# FIX-08 independent review

Reviewed aad4384b5a0f3845f86ac77cfc74a4dac6565fca, with author
/root and reviewer /root/story_discovery_author. Run IDs were unavailable.

- Language/source evidence — the v2 report preserves the five review lenses and
  distinguishes agent assessment from qualified approval. No actual language
  approval is supplied.
- Static graph and answers — the v2 coordinator binds observed traces, artifacts,
  evidence and report hashes. The synthetic tests reject stale and invented IDs.
- Temporal and release state — checked version and hash binding, disabled default
  and launch guard. Historical validation remains available.
- Learner journey — public projection and evaluator build tests passed, including
  the synthetic offline assets. Real learner validation remains separate.
- Process and portability — v2 records require observed evidence, but the public
  authorization entry still selects the legacy gate for non-v2 reports.

## F08-R1 — S2, open

`scripts/public-release.mjs` selects the legacy gate for non-v2 reports. A public
authorization can therefore bypass observed handoffs using a historical report.
Require v2 on the public authorization path while retaining historical validation.
The fingerprint also omits `content/reviews/review-report.schema.json`, which
the imported legacy gate and coordinator read at module load. Include the
legacy schema in the fingerprint and test changes to it alongside the v2 schema.
Recheck the corrected revision independently.

Verification at the reviewed revision — `node --test
tests/content-operations/public-v1.3.test.mjs tests/public-observed-review.test.mjs
tests/public-release.test.mjs tests/public-release-build.test.mjs` passed 14 tests.
The passing suite does not exercise the legacy public downgrade or legacy schema
fingerprint mutation.

## F08-R1 author disposition

The public authorization entry now requires report version 2.0.0. Historical
validation remains available independently. The build fingerprint includes the
complete content/reviews input directory. A fully rebound legacy authorization
fixture is rejected by the public entry. Focused public tests passed.
Independent recheck pending.

## F08-R1 recheck

Reviewed ecb0df4daaaf9b5dd42968f5dcaf730164254f6e independently.
F08-R1 is verified. Public authorization rejects all non-v2 reports before
calling the observed gate; the historical coordinator remains available.
The fingerprint includes the entire content/reviews directory alongside
content/schema, scripts, tools, application inputs and build configuration.

The focused suite passed 15 tests, including the rebound legacy-report rejection.
In a temporary clone, I independently changed and restored each legacy/v2
review schema, the content schema, public-release script, v2 gate and app entry.
Each change altered the fingerprint. The checked-in public default remains disabled.
