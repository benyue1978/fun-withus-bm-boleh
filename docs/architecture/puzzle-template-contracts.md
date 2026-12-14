# Portable puzzle template contracts v1.0.0

> **Status:** portable data and interaction contracts for the four MVP puzzle objectives. This document does not define screen layout, visual style, a server API, an account, a scheduler, or a release approval.
>
> **Input contract:** ARC-02B content, learner-projection, and evaluator schemas v1.2.0, accepted at `e4bb163e9d55449a264e2cd32fb939dee8593602`. Exact source pins are in [`artifacts/ARC-03/README.md`](../../artifacts/ARC-03/README.md).

## 1. Static contract and boundaries

An edition's puzzle instance declares a stable `templateRef` (`id` and integer `version`), a `learningLocale`, and steps. Each step declares one typed `interaction`, two ordered hints, localized feedback messages, and response routes in the source pack. ARC-02B validates that payload and produces two separate runtime inputs:

```text
v1.2 source pack ──allowlist──> learner projection ──text by ID──> renderer
          │                                  ▲
          └──typed response routes──> evaluator result
                                      accepted | rejected | unmatched
```

The renderer submits a response matching the template's typed shape. The evaluator returns only `{outcome, feedbackRefId}` for a routed response or `{outcome:"unmatched"}`. The renderer resolves the reference against feedback in the same pinned projection. It never receives a response route, answer variant, decision, rationale, or workflow status. The evaluator is shipped static client data; learners can inspect it, so it is not an anti-cheat boundary.

The machine-readable source of the four contracts is [`content/templates/puzzle-template-contracts.v1.0.0.json`](../../content/templates/puzzle-template-contracts.v1.0.0.json). Its schema pointers refer to the accepted [`content.schema.v1.2.0.json`](../../content/schema/content.schema.v1.2.0.json), keeping the JSON field shapes authoritative in one place. The fixtures at [`content/templates/arc03/v1.0.0/conformance-cases.json`](../../content/templates/arc03/v1.0.0/conformance-cases.json) use synthetic data from the pinned ARC-02B conformance pack.

## 2. Template contracts

| Template ID / version | Learning objective | Interaction and response | Identity and normalization | Keyboard semantics |
|---|---|---|---|---|
| `situation-register.v1` / 1 | Choose an option that fits the situation, audience, relationship, and intended register. | Interaction: `situation-register-choice` with 2–6 stable option IDs and labels. Response: `{kind, optionId}`. Submit one offered ID. | Exact option ID. Never compare its visible label or trim, translate, case-fold, or otherwise normalize it. | One labelled semantic radio group. Arrow keys move, Space selects, Tab enters/leaves; expose selection without relying on color. |
| `word-form-meaning.v1` / 1 | Match the displayed form to the intended meaning in the current prompt context. | Interaction: `word-form-meaning` with one form and 2–6 meanings. Response: `{kind, formId, meaningId}`. Submit both IDs together. | Exact ordered ID pair. Visible text is not an evaluation key. | Keep the fixed form in the labelled prompt; expose meanings as a labelled radio group. Preserve focus and selection on validation errors. |
| `sentence-ordering.v1` / 1 | Arrange all supplied segments into the intended sentence sequence. | Interaction: `sentence-ordering` with 2–10 items. Response: `{kind, orderedItemIds}` containing every offered item exactly once. | Exact sequence. Order is meaningful; do not sort IDs or compare/normalize visible text. | Provide Move up / Move down controls and keyboard operation without drag. Announce the moved item and its position. |
| `context-expression-matching.v1` / 1 | Pair every context with one fitting expression. | Interaction: `context-expression-matching` with 2–5 items on each side. Response: `{kind, pairs}` covering every left and right ID exactly once. | Exact directed ID pairs; pair-record order is irrelevant. Pair direction and membership matter. | Label both sides; support keyboard pairing, prevent item reuse, and announce created/removed pairs and remaining count. |

Each template uses the same evaluator result and learner-feedback routing from v1.2.0. A matched response is `accepted` or `rejected` with one `feedbackRefId`; an unmatched response has no reference. Incomplete input is not submitted. Unknown IDs, malformed shapes, extra fields, reused match items, or absent routes resolve to `unmatched` and generic renderer-owned recovery copy. A pack whose declared template ID/version or interaction kind disagrees is malformed and must not partially render.

## 3. Hint, feedback, and retry behavior

Both hints are available in level order. Asking for hint 2 does not replace hint 1 in the authored pack; the local attempt records which hint was shown. The interaction remains answerable after either hint. Each hint and each feedback message uses the puzzle's declared `learningLocale`; there is no fallback to pack locale, authoring locale, or a different translation.

| Journey point | Contract behavior | Learner-visible result |
|---|---|---|
| Step opens | Load the exact puzzle/template reference and both hints from the pinned projection. | Prompt, input controls, and available hint actions. |
| Input incomplete | Keep it as an unsubmitted draft; do not call the evaluator or count a try. | A clear prompt to finish the selection, if needed. |
| Submit accepted route | Resolve the returned feedback ID in this projection. | Accepted feedback, followed by the defined debrief/Spark or next-step action. |
| Submit rejected route | Resolve the rejected feedback ID; retain the attempt and allow a changed response. | Rejected feedback with retry, optional next hint, and exit choices. |
| Submit no route / malformed response | Return `unmatched`; never imply correctness or disclose route internals. | Generic recovery copy and retry/exit choices. |
| Missing reference or malformed pack | Do not guess, use rationale, substitute another locale, or render a partial puzzle. Preserve a valid attempt reference and surface an internal integrity finding outside learner content. | Generic unavailable/recovery copy with a safe exit. |
| Reload or offline interruption | Keep the draft/result and the exact pack, puzzle, and template references. | Resume the same version when available; otherwise explain that the saved version is unavailable. |

The intended dynamic path is `step-ready → input-in-progress → submitted → accepted | rejected | unmatched`. Rejection can continue to `retry-or-exit`; acceptance can continue to `debrief-or-exit`; interruption can resume the pinned attempt. These are engine states, not editorial workflow states. `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released`, and all reviewer, rights, source, or release metadata stay outside the learner projection, DOM, and accessibility tree.

## 4. Versioning, replay, and portability

An attempt records at least: pack schema version, pack content-version ID and checksum, puzzle ID/content-version ID/checksum, `templateRef.id`, `templateRef.version`, step ID, typed response, and UTC submission time. The complete field list is machine-readable as `attemptSnapshotRequired` in the contract JSON. It is a future attempt-storage requirement; ARC-03 does not add an attempt database or local-storage format.

The tuple `(templateRef.id, templateRef.version)` is immutable. A semantic change to inputs, accepted response identity, normalization, pair/order meaning, or result behavior requires a new template version and conformance cases. It must not reinterpret a stored response. Replay uses the referenced content snapshot and template implementation if available. If it is unavailable or rights-restricted, report that limitation and preserve only permitted attempt data; never silently replay under current content. A rights withdrawal creates a new content snapshot and redacts restricted text under ARC-02B's documented rules; it does not replace historical wording with newer copy.

Contracts use UTF-8 JSON, plain strings, stable provider-neutral IDs, BCP 47 locale tags, and exact input/output fields. They contain no framework, browser, cloud-host, Figma, or database types. The static evaluator can be inspected by clients and provides no secrecy or tamper resistance.

## 5. Recovery and accessibility handoff

All four interactions must be completable by keyboard. Focus stays visible and predictable after submission, retry, hint reveal, and malformed-content recovery. Announcements identify selection/reordering/pairing changes and accepted/rejected/unmatched status with text; color, sound, animation, or position alone cannot convey meaning. A renderer must support reduced motion and responsive reflow, but screen layout, contrast values, screen-reader output timing, and breakpoint evidence belong to the player UI/design handoff and its own independent review.

The offline conformance runner checks these contracts' data shapes and response routes. It does not simulate assistive technology, prove WCAG conformance, judge Malay copy, establish source rights, or measure learner comprehension. Those remain explicit later gates.

## 6. Reproduction

```sh
pnpm template:fixtures:arc03
pnpm template:conformance:arc03
pnpm schema:validate
pnpm unit
```

The evidence packet records the exact input/output SHA-256 values, case counts, command results, independent findings and rechecks, and scoped limitations. Fixture generation must be idempotent. `pnpm template:conformance:arc03` fails if any v1.2.0 input pin, template ID/version, interaction schema, evaluator result, feedback resolution, or committed expected case differs.
