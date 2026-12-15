---
name: bm-boleh-content-operations
description: Coordinate bounded BM Boleh content issues through distinct author and reviewer agents, evidence handoffs and deterministic internal release evaluation. Use for every content batch before candidate integration.
---

# BM Boleh content operations

Skill version: 1.0.0

Follow the portable [workflow runbook](../../docs/content/workflow-runbook.md) and [runner contract](../../artifacts/CONTENT-OPS-04/runner-contract.json). Use the accepted [author](../bm-boleh-content-author/SKILL.md) and [reviewer](../bm-boleh-content-review/SKILL.md) skills for their respective roles.

1. Read the GitHub Issue and verify its bounded output, source constraints, dependencies, revisions, reviewer role and evidence paths. Validate intake before dispatch.
2. Dispatch the author through the runner capability interface. Capture actual actor, dispatch and available run IDs, input hashes, output hashes, source evidence and uncertainty.
3. Dispatch a different reviewer against the exact output hash. Record all five lenses and findings. Send fixes to the author and independently recheck the revised hash.
4. Run the deterministic audit and eligibility gate. Preserve blocked results and the clean projection only after a passing gate. Link the Issue, PR and evidence manifest.
5. Stop when a distinct reviewer, evidence, rights or required language support is unavailable. Never substitute invented agent activity or qualified-editor approval. A merge does not mark content released.

CI checks recorded evidence and bytes. It cannot establish that agents performed reviews, semantic truth, Malay accuracy or legal rights. Public beta requires qualified Malay-editor review, rights clearance and real learner validation.
