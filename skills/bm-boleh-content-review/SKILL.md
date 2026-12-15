---
name: bm-boleh-content-review
description: Independently review bounded BM Boleh content packets against source, graph, time, learner journey and portable handoff contracts. Use for each content artifact before internal release evaluation.
---

# BM Boleh content review

Skill version: 1.0.0

Review the exact artifact revision using the five checklists in [checklists.md](checklists.md). Record results against [the report schema](../../content/reviews/review-report.schema.json). This is an internal workflow. Agent review does not establish semantic truth, Malay fluency, qualified-editor approval, rights clearance or learner validation.

## Procedure

1. Read the source Issue and its acceptance criteria. Verify the bounded batch, artifact paths, author actor ID, content hash, schema version and accepted dependency revisions. Obtain the author skill and reviewer skill revisions and hashes. Stop and record a blocker if an input cannot be reproduced.
2. Use a different agent actor from the artifact author. Record the actual actor and role IDs and the run ID when exposed. Record unavailable run IDs honestly. Review the exact bytes and record SHA-256. Never sign for another actor.
3. Inspect each required lens independently. Record precise file paths, IDs and evidence for every conclusion. Record uncertainty and conflicting sources. Inspect the learner projection and internal evaluator separately.
4. Record each finding with a stable ID, severity, evidence and disposition. S1 blocks unsafe or fundamentally invalid output. S2 blocks incorrect or unverified material required for the proposed use. S3 is a nonblocking improvement. Unknown rights or unsupported required answers remain blockers for candidate use.
5. Route fixes to the author. Record the fix revision and hash, then have an independent reviewer recheck the changed artifact and affected lenses. The author cannot close their own findings. Preserve earlier evidence and bind the final report to the new hash. If no fix is available, retain the finding and mark the review blocked.
6. Validate the report against the schema and verify hashes, actor separation and required lens coverage. Record commands and actual results. Hand off the report, source packet and pins to the release evaluator. Structural validation cannot prove a review occurred.
7. Keep reports, IDs, states, rights and internal answers outside learner projections, client assets, storage, DOM and accessibility trees. Internal candidate eligibility requires a separate gate. Public beta requires qualified Malay-editor review, rights clearance and real learner validation. Qualified editor evidence is optional for internal MVP and must never be inferred from agent review.
