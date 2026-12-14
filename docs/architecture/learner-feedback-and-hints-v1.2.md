# Learner hints and feedback contract v1.2.0

> **Status:** additive portable data contract for ARC-02B. It defines content, projection, and evaluator artifacts; it does not define a learner UI, server API, anti-cheat boundary, content approval, or product release.
>
> **Compatibility:** v1.0.0 and v1.1.0 remain immutable and explicitly selected by `schemaVersion`. A consumer must reject an unsupported version rather than infer, downgrade, or silently migrate it.

## 1. Purpose and boundaries

v1.2.0 closes the gap between a typed answer and the text a learner can see after submitting it. The source pack holds authored hints, learner-safe feedback messages, and private answer-to-feedback routing. The learner projection holds the messages and hint text. A separate evaluator manifest holds typed response mappings. A renderer receives only the projection and the evaluator's small result; it resolves that result's `feedbackRefId` against the projected messages.

```text
source pack ──allowlist──> learner projection ──text by ID──> learner renderer
     │                              ▲
     └──typed response routing──> evaluator result
                                  {outcome, feedbackRefId}
```

The evaluator manifest is static client data. A learner can inspect it after download; this separation prevents accidental answer-key display but does not provide secrecy, server authority, or anti-cheat protection. The evaluator result must not contain a raw submitted response, an answer-variant ID, a route record, or source rationale.

## 2. Source-pack records

Every v1.2.0 step adds these records to the v1.1.0 step structure:

```json
{
  "hints": [
    { "id": "step-01-hint-1", "level": 1, "locale": "ms-MY", "text": "Notice the relationship." },
    { "id": "step-01-hint-2", "level": 2, "locale": "ms-MY", "text": "Compare the context and register." }
  ],
  "feedbackMessages": [
    { "id": "step-01-feedback-accept", "locale": "ms-MY", "text": "This response fits the context." },
    { "id": "step-01-feedback-reject", "locale": "ms-MY", "text": "Try a different relationship." }
  ],
  "answerVariants": [
    {
      "id": "step-01-answer-accept",
      "response": { "kind": "situation-register-choice", "optionId": "option-formal" },
      "decision": "accept",
      "feedbackRefId": "step-01-feedback-accept",
      "rationale": "Internal authoring explanation; not learner copy."
    }
  ]
}
```

Contract rules:

- Each step has exactly two hints, in array order, with levels `1` then `2`. Each has a stable ID, non-empty text, and a BCP 47 locale. IDs are unique across the pack.
- Both hints and every feedback message use their puzzle's declared `learningLocale`. There is no fallback to pack locale, authoring locale, or another translation. Missing or mismatched text makes the pack invalid; it is not repaired at render time.
- Each step has one or more feedback messages `{id, locale, text}`. Every answer variant has one `feedbackRefId` resolving to a feedback message on that same step. Each feedback ID is unique within its step and stable within its immutable content version.
- Source `rationale` remains internal editorial/evaluator source material. It is never substituted for a missing feedback message and is not copied to the learner projection.
- Accept and reject variants cannot assign different outcomes to the same normalized typed response. Duplicate/conflicting route input is an invalid pack.
- Content IDs are provider-neutral strings; locale values use BCP 47 tags; the artifacts are UTF-8 JSON with no UI framework, hosting vendor, database, or Figma node dependency.

## 3. Typed routes and evaluator result

The evaluator manifest for v1.2.0 records each route as `{response, outcome, feedbackRefId}` under the pinned puzzle and step IDs. `outcome` is `accepted` for source decision `accept`, and `rejected` for source decision `reject`. It omits answer-variant IDs and rationale. The four response shapes are inherited from the v1.1.0 typed interaction contract:

| Interaction | Response identity | Route rule |
|---|---|---|
| Situation/register choice | `{kind, optionId}` | Exact option ID match. |
| Word/form/meaning | `{kind, formId, meaningId}` | Exact form and meaning IDs. |
| Sentence ordering | `{kind, orderedItemIds[]}` | Exact ordered sequence; changing order changes the answer. |
| Context/expression matching | `{kind, pairs[]}` | Exact set of left/right ID pairs; pair-array order does not change meaning. |

The evaluator returns only this discriminated union:

```json
{ "outcome": "accepted", "feedbackRefId": "step-01-feedback-accept" }
{ "outcome": "rejected", "feedbackRefId": "step-01-feedback-reject" }
{ "outcome": "unmatched" }
```

For matched outcomes, the renderer resolves the ID only inside the same pinned learner projection. If the ID cannot be resolved, the content/evaluator pair is malformed: do not guess, fall back to another locale, or expose the answer record. For unmatched input, use generic renderer-owned feedback and offer recovery; the result has no feedback reference. Unknown puzzle/step IDs, malformed response shapes, or no exact route also produce the explicit unmatched branch.

## 4. Projection allowlist

The learner projection copies only each hint's `{id, level, locale, text}` and each feedback message's `{id, locale, text}`. It copies the step's public typed interaction and ordinary learner prompt as before. It excludes:

- `answerVariants`, answer-variant IDs, response mappings, decisions, and `feedbackRefId` route links;
- source rationale and internal editorial-review references;
- reviewer/rights/source/provenance records and workflow/release/run metadata.

The evaluator manifest retains only the exact typed routes required to score a response. Runtime UI code gets the small result object, not the manifest route or source pack. Static projection/evaluator files may still be inspected by the learner as described in §1.

## 5. Journey and time behavior

The data contract supports this ordered learner journey without prescribing UI widgets:

1. Open a step with both hint records available; the learner may request hint 1 and then hint 2. The UI records which hint was shown in the local attempt, not in a replacement content pack.
2. Submit a typed response. A valid route produces one `accepted` or `rejected` result and one reference to localized feedback in the same projection.
3. Rejected feedback can lead to a revised response and another evaluation. A later accepted response can lead to the existing debrief/Spark journey. A correction or retry does not mutate the authored step.
4. An unmatched response gets the explicit unmatched result, generic recovery copy, and a way to retry or leave without falsely claiming correctness.
5. On reload or offline recovery, retain the learner's local attempt and exact content references. Never replace the hints/feedback with current copy simply because a newer pack exists.

Attempt and replay records should bind at least the pack schema/version/content-version ID and checksum, puzzle content-version ID and checksum, template ID/version, step ID, response, and submission time. v1.2.0 learner projections expose pack and per-puzzle `contentVersionRef` values so a future portable attempt format can copy those exact references. Attempt storage is outside this task; this contract does not add a backend, database, account, or browser-origin identifier.

```json
{
  "attemptId": "attempt-synthetic-01",
  "packRef": { "packId": "synthetic-conformance-pack", "packVersion": "1.2.0", "schemaVersion": "1.2.0", "contentVersionId": "pack-v12", "checksum": "<sha256-of-exact-pack-snapshot>" },
  "puzzleRef": { "id": "puzzle-01", "contentVersionId": "puzzle-01-v12", "checksum": "<sha256-of-exact-puzzle-snapshot>" },
  "templateRef": { "id": "situation-register.v1", "version": 1 },
  "stepId": "step-01",
  "response": { "kind": "situation-register-choice", "optionId": "option-formal" },
  "submittedAtUtc": "2026-12-15T00:00:00Z"
}
```

This is a conceptual example, not a claim that a progress/attempt schema exists. Replay resolves the referenced immutable snapshot when it is available and access is permitted. If it is unavailable, report that fact and preserve the attempt reference; do not substitute current wording, answer routes, or template behavior.

## 6. Rights withdrawal and redaction

A withdrawal prevents the affected text from entering a new learner projection. Create a new pack/entity version with a new checksum and record the internal rights event. For stored attempts/history, redact restricted hint or feedback text and any derived export copy; retain only permitted non-sensitive identifiers and the fact that text was redacted. A retained `feedbackRefId` must carry an explicit `feedbackRefStatus: "redacted"` marker and must never resolve against another pack version. Do not silently substitute a newer message into an old attempt. If policy requires removal of even an identifier or checksum, record the redaction event in internal release evidence and preserve only the minimum legally permitted attempt data. The old source artifact may remain in a restricted repository history according to rights policy; this contract does not itself grant rights to retain or redistribute it.

## 7. Accessibility and portability boundary

The data model exposes stable IDs and plain text so any renderer can announce a hint or feedback status without relying on color, animation, a provider runtime, or a visual-only icon. Keyboard order, focus handling, live-region timing, contrast, reduced-motion behavior, and screen-reader copy belong to the renderer/design acceptance work. A valid JSON artifact does not establish accessibility conformance or learner usability.

## 8. Deterministic checks and limitations

The v1.2.0 conformance set must verify: both ordered hint levels; locale equality with `learningLocale` and no fallback; unique/resolved feedback IDs; all four typed routes; significant order for sentence sequences and order-insensitive pair sets; response/template shape parity; no conflicting routes; exact version/checksum references; projection/evaluator closure; unmatched-without-reference; projection allowlist leakage; and new-version redaction without historical substitution.

These deterministic checks establish only structural and recorded-artifact properties. They do not establish that an agent actually performed its review, language truth or fluency, real-world rights clearance, qualified Malay-editor approval, accessibility conformance, learner outcomes, or product release. `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` remain internal process states and never enter learner projections or client-visible content.
