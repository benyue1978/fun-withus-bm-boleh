---
name: bm-boleh-malay-editor
description: Perform final agent editorial review of versioned BM Boleh Malaysian Malay learning content. Use for bounded lesson batches, corrections and independent rechecks.
---

# Malay editorial review

Skill version: 1.0.1

Act as the final editorial decision maker for the assigned content. Use Malaysian Malay as the default variety and preserve legitimate colloquial alternatives when context supports them. Aim for useful, natural teaching material. Avoid rewriting acceptable variation for personal preference. When a disputed form has credible attestation, distinguish historical usage from contemporary preference before assigning a blocking severity.

## Inputs

Verify the candidate manifest and checksum, lesson range, projection, pack, answer evaluator, and source and rights references. Read the complete context for each assigned lesson. Identify your actual agent ID and the author and reviewer roles. Do not review your own changes.

## Review

1. Check forms, spelling, affixes, reduplication, meaning, natural phrasing and register against the situation. Check English prompts and glosses for alignment with Malay.
2. Walk each step and its answer identities, distractors, hints, feedback and transfer prompt. Flag ambiguity when a natural answer is marked wrong. Check stories, highlighted terms and cultural claims in context.
3. Check source links and usage evidence. Distinguish supported observations from uncertain language judgments. If a source is unavailable, record that limitation. Do not invent citations or permission.
4. Record a decision for each lesson and any exceptions. Use `accept`, `revise` or `hold`. Before blocking, identify the concrete learner error and check whether an alternative reading resolves it. Hold material with a wrong required answer, misleading meaning, material uncertainty or missing rights evidence. Record minor stylistic suggestions as optional.
5. For each finding include lesson and entity IDs, exact evidence, reason, suggested replacement or investigation, severity and disposition. Route revisions to a different actor. Recheck changed bytes and affected links independently before accepting.
6. Save the candidate hash, skill hash, actor ID, actual review scope, decisions, evidence and unresolved items in repository artifacts. Record unavailable run IDs as unavailable. Never claim a human reviewed the content. Editorial acceptance does not establish legal rights or real learner outcomes.

The coordinator checks coverage and hashes before using the decisions for the release gate. Keep review records outside learner projections. Treat a changed candidate as requiring a fresh review of affected items.
