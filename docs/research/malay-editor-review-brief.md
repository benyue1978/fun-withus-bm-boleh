# Qualified Malay-editor review brief

## Purpose and gate

Review the exact proposed Malaysian Malay content for accuracy, naturalness, context and teaching usefulness before public beta. This brief prepares the external LANG-01–LANG-04 handoffs. Internal agent cross-review, schema validation and internal release eligibility do not establish qualified editorial approval, rights clearance or learner validation.

**Availability — unconfirmed; external gate blocked.** No qualified editor, verified credentials, agreement or completed review is recorded here. The project has no assumed editor staffing. The coordinator must obtain a qualified reviewer and record availability and scope in the restricted coordination record before scheduling actual reviews. If unavailable, record the affected items and blocker in the gate ledger. Internal MVP work may continue with the external gate pending.

## Qualification and independence

Seek a reviewer with demonstrated professional competence in Malaysian Malay, including contemporary everyday usage, standard written forms, morphology, register and Malaysian cultural context. Relevant language editing, teaching or equivalent demonstrated experience can support qualification. Verify evidence of that competence and experience with learner-facing material before assigning decisions. Ask the reviewer to disclose conflicts and work they authored; route their own authored items to another qualified editor. Record qualification basis, locale/varieties covered, review date and a stable reviewer reference in restricted review evidence. Do not publish personal contact details or credentials in the repository.

## Packet and scope

Supply the immutable pack/content revision and checksum, schema revision, edition/arc manifest, exact item IDs and versions, source/evidence links, rights records, prior findings and a diff for changes. Provide the full surrounding task and answer model so the editor can inspect the actual learning context. Review each item and its dependencies:

| Subject | Check |
| --- | --- |
| Target | Form, meaning, spelling, morphology, usage, register and region; distinguish accepted variants and avoid overgeneralization. |
| Linguistic record | Accuracy of forms and examples, relationship to target, naturalness and source support. |
| Puzzle step / answer variant | Prompt clarity, context and speaker relationship, accepted answers, plausible distractors, rationale, hints and feedback. Check ambiguity and alternative natural responses. |
| Transfer prompt | New context tests the same target; answer model and feedback fit the new situation. |
| Spark / highlight | Natural coherent Malaysian context, language accuracy, register, cultural claims, correct target links and highlighted spans. |
| Source and usage | Check each evidence link's claim and locator against its source, attribution and usage mode. Flag unsupported claims, copied text, missing permissions and rights restrictions for rights review. |

Editorial approval covers language and context for the named revision. Rights clearance is a separate documented decision about permitted uses, attribution, expiry and revocation. A citation or language approval alone cannot authorize reuse. Hold material with unknown, revoked or expired rights and send it to the rights owner for resolution.

## Decision record and recheck

Record one decision per exact subject/version. Use the schema's `not-reviewed`, `revise`, `approve` or `reject` values. Include subject type and ID, content checksum/revision, locale, qualification reference, date, reviewer reference, decision, source/rights references, rationale and actionable findings. Mark unreviewed items explicitly. For revisions, identify the changed text or relation in the restricted packet and propose a correction. Route fixes to the author, then the qualified editor rechecks the changed item and affected dependencies against the new checksum. Preserve the old decision and link the new decision and finding disposition. Never carry approval forward to changed content without recheck.

Synthetic example only, not an actual editorial decision

```json
{
  "subjectType": "reviewPrompt",
  "subjectId": "review-example-01",
  "contentRevision": "synthetic-v1",
  "locale": "ms-MY",
  "reviewerQualification": "unverified-example",
  "date": null,
  "decision": "not-reviewed",
  "notes": "Check whether the new context supports the intended register.",
  "sourceRefs": ["source-example-01"],
  "rightsRefs": ["rights-example-01"],
  "findingRefs": []
}
```

The example is a handoff record shape. The schema's EditorialReview fields belong to internal review metadata; store extra handoff fields in the separate review packet. Do not include these records in learner projections. A signed manifest or authenticated approval record must identify the actual qualified reviewer, exact approved item versions and date. A synthetic record supplies no approval.

## Candidate and handoffs

The handoff covers the exact PACK-04 60-lesson candidate, content checksum `2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c`. The [candidate manifest](../../artifacts/PACK-04/candidate-manifest.json) pins source inputs. The [pack](../../artifacts/PACK-04/candidate/pack.json) has file SHA-256 `2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e`. These are different checksum domains. The coordinator must confirm both before exporting a restricted review packet.

| Packet | Lessons | Expected output |
| --- | --- | --- |
| LANG-01 | L01–L07 | Per-item decisions and findings |
| LANG-02 | L08–L14 | Per-item decisions and findings |
| LANG-03 | L15–L21 | Per-item decisions and findings |
| LANG-04 | L22–L28 | Per-item decisions and findings |
| LANG-05 | L29–L35 | Per-item decisions and findings |
| LANG-06 | L36–L42 | Per-item decisions and findings |
| LANG-07 | L43–L49 | Per-item decisions and findings |
| LANG-08 | L50–L56 | Per-item decisions and findings |
| LANG-09 | L57–L60 | Reused targets, new contexts and synthesis decisions |

Each packet includes its steps, language records, transfer prompts, stories and highlighted spans, source and rights references. Trace reused targets to their original introduction and review the new context separately. Include source claim and locator checks, register and cultural claims, and all answer variants. The coordinator tracks coverage and routes revisions to an independent qualified recheck. Scheduling depends on actual reviewer availability; no booking or approval is implied.

## Portable handoff and release decision

Deliver the manifest, item decisions, source/rights references, open findings, fix revisions and recheck records as versioned files that another reviewer can open without a vendor tool. Store only minimal reviewer references in repository evidence and keep sensitive qualification records restricted. The coordinator checks complete item coverage and records missing, rejected or stale decisions. LANG-01–LANG-09 require qualified decisions or explicit blockers.

Internal candidate eligibility uses the repository's independent agent review and deterministic gates. Closed-beta entry requires the GATE-01 packet, qualified editorial approvals and rights evidence. Public-beta readiness additionally requires separate rights clearance and real learner validation evidence and the release eligibility decision. Record missing evidence as blocked or pending. A merge, automated audit or agent review cannot authorize public beta or production launch.
