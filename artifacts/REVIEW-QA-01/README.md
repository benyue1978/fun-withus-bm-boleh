# REVIEW-QA-01 · Review calibration

Issue #342. This is a small synthetic calibration, not a certification of an agent or a substitute for a qualified Malay editor, rights owner or real learner.

## Recorded run

The root author prepared the six-case challenge and retained the initial key separately. The independent `host_final_review` agent received only the challenge and wrote `report.json` before the key was revealed. Git history records the report before `key.json`. The original key scored RQ-C as a false positive. Independent `returning_learner` adjudication in [cross-check.md](cross-check.md) demonstrated the key was wrong. The revised key marks the missing span validation as a provisional S3 finding. The original report and key remain unchanged.

Run `node scripts/review-quality.mjs artifacts/REVIEW-QA-01/challenge.json artifacts/REVIEW-QA-01/key-adjudicated.json artifacts/REVIEW-QA-01/report.json`. The original key intentionally produces a failing score. Both scores are recorded. Tests exercise stale bindings, role collision, fabricated evidence, incomplete observations, missed blocking defects and false positives.

## Repeat on actual work

1. Freeze the artifact revision and contract. Separate the author, reviewer and review-quality checker. Record actual agent references and scope.
2. For a bounded calibration, prepare realistic synthetic defects and clean controls. Give the reviewer only the challenge. Record its output before revealing the key.
3. Compare findings with the key and independently adjudicate disagreements. Preserve original evidence, corrections and rechecks. Escalate missed S1/S2 findings for a fresh review of affected work.
4. On real changes, independently sample findings and clean areas across static relationships, timing, journey, process and portability. Reproduce important findings with commands or browser evidence. Record exact revisions, coverage, limitations and dispositions. An agent must not close its own finding.

The evaluator checks recorded structure and agreement with a key. It cannot verify that a person or agent performed a review, that the key is correct, that a translation is accurate, or that rights or learner outcomes are established. One six-case run does not establish general reviewer reliability. Calibrate again when the task or reviewer changes.
