# BM Boleh agent content authoring guide

This guide pairs with the portable [`bm-boleh-content-author` skill](../../skills/bm-boleh-content-author/SKILL.md). It describes how an agent creates a bounded draft and hands it to a distinct reviewer. It does not treat a structurally valid pack as approved content.

## Authoring boundary

Content work starts from an open GitHub Issue with a canonical backlog ID, bounded output, accepted dependency revisions, source constraints, and an independent reviewer role. The author agent creates repository artifacts and reports evidence. The skill does not require a particular model provider, hosted CMS, API, paid service, or content backend.

The internal states `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` belong in repository and CI evidence. They must not appear in a learner pack, client bundle, learner copy, browser storage, rendered DOM, or accessibility tree. A merge is not a product release.

## 1. Intake and pin inputs

Before research, the author records the Issue ID, batch boundary, expected paths, reviewer role, and exact source/schema/template/skill revisions. Verify each path and hash against the checkout. If a dependency is missing, stale, or only described in prose, return a blocked intake with the missing evidence; do not guess.

Choose the declared content version from the Issue. The currently accepted history includes ARC-01 v1.0.0, ARC-02 v1.1.0, and ARC-02B v1.2.0. New output must declare one exact version. Do not merge version fields or rewrite historical content implicitly.

## 2. Research and provenance

Keep research narrow: gather only what supports the current target, answer candidates, feedback, and transfer prompt. Prefer primary sources and map each factual claim to one or more source IDs. For each source record capture:

- Creator/publisher and title.
- Stable URL or precise locator, access date, and the relevant page/entry.
- The exact claim it supports and the claim boundary it does not support.
- Attribution and the recorded permitted-use basis.
- Rights state according to the selected schema: ARC-02B v1.2.0 uses `eligible`, `pending`, `unknown`, `revoked`, or `expired`.

Separate a word's general meaning from how a speaker might use it in a particular conversation. A dictionary can support lexical meaning without validating naturalness, register, region, or pragmatics. If a bounded search finds no source, record that as a search limitation, not proof that the language is wrong.

Do not reproduce source definitions, examples, or copyrighted learning content without an exact permission record. Unknown, pending, revoked, or expired rights block a candidate pack even if the JSON schema accepts it. When terms explicitly prohibit a use, record `permittedUses: []` and the restriction in the internal handoff; do not add a non-schema `restricted` status.

## 3. Draft stable content records

Write only the records in scope. Use accepted stable IDs and preserve graph links:

| Record | Authoring check |
|---|---|
| Target | Stable ID, locale, forms, gloss, register/region evidence, and source-backed claims. |
| Puzzle and step | Declared template ID/version, typed interaction, prompt, stable option IDs, and exact typed answer responses. |
| Answer variants | Provisional accept/reject route, internal rationale, evidence, and editorial state. A route in an evaluator manifest is not proof a Malay editor approved it. |
| Hints and feedback | Correct order/levels, stable IDs, locale tags, and resolvable feedback references. Keep provisional wording marked in the sidecar packet. |
| Spark and highlight | NFC body, required word count, target link, Unicode scalar offsets, and checksum of exact UTF-8 body bytes. |
| Review prompt | New-context prompt linked to the same target, with its answer model and evidence state explicit. |
| Source and rights records | Claim-to-source closure, attribution, permitted-use basis, and unknown/restricted blockers. |

Do not add workflow metadata to schema-constrained learner records. Put source notes, editorial state, rights state, uncertain alternatives, agent identity, and run evidence in the internal author packet.

## 4. Distinguish candidate copy from validated copy

An author may draft a provisional answer candidate when an Issue explicitly calls for a design/example fixture. Label the candidate and its evidence gap. Keep the evaluator route out of any learner projection until the answer contract has independent review; if the schema needs a route for structural validation, document that it is a draft route and keep the candidate blocked.

Example: the accepted DES-02 fixture uses `bungkus` in a proposed kopitiam takeaway exchange. Its cited DBP/PRPM entry supports a general wrapped/packaged meaning but not the conversational reply in that scene. The fixture therefore retains an unverified claim, unknown source-use rights, and `not-reviewed` editorial state. It is a handoff sample, not validated teaching copy. See [`artifacts/DES-02/README.md`](../../artifacts/DES-02/README.md).

## 5. Validate and report honestly

Run the declared-version validator and content audit from the repository root. For a standalone v1.1/v1.2 pack, use:

```sh
pnpm content-audit -- --pack <pack.json> --projection <learner-projection.json> --evaluator <evaluation-manifest.json> --write-report <report.json>
```

Report structural validity separately from content eligibility. Record the stable error/blocker IDs. A passing structure check does not prove source rights, Malay accuracy, actual agent review, learner comprehension, accessibility, or release authorization.

Before handoff:

1. Recompute SHA-256 for the pack, projection, evaluator, author packet, skill revision, source snapshot, and schema/tool dependencies.
2. Check graph/reference closure and template version selection.
3. Check content version snapshots and highlight offsets/checksum after every text change.
4. Inspect the learner projection for internal status, rights notes, source data, rationales, actor IDs, or other non-learner fields.
5. Keep workflow evidence only under internal artifact paths. Do not place these fields in learner assets or bundle output.

## 6. Handoff to an independent reviewer

The author packet should let another agent reproduce the work without access to the author's private context. Include the source Issue, bounded record IDs, exact dependency paths/revisions/hashes, author role/actor ID and skill revision, source claims/rights/uncertainty, output paths/hash, declared schema version, commands/results, and explicit re-review owner.

The reviewer must be a distinct agent actor and review the exact content hash using the five required lenses defined by CONTENT-OPS-02 when that task is accepted: source/language evidence; static graph and answer integrity; temporal/version/review state; learner journey/transfer/recovery; and process/portable handoff. Until then, record the required reviewer role and do not claim a review has occurred. The author does not close their own findings.

If the run environment exposes no run identifier, record the available actor identity and state that no run ID was exposed. Never invent one. CI validates deterministic records; it does not dispatch an agent or prove that a review occurred.

## Portable output checklist

- [ ] Source Issue and bounded IDs are explicit.
- [ ] Accepted schema/template/source pins match the checkout.
- [ ] Source facts and unsupported inferences are separated.
- [ ] Rights and editorial states are explicit; unresolved status blocks candidate use.
- [ ] IDs, typed answers, feedback, highlights, and transfer links resolve.
- [ ] Structural validator and content audit results are reproducible.
- [ ] Output and dependencies have exact hashes.
- [ ] Learner projection excludes all author/review/release workflow metadata.
- [ ] A different agent is named as the required reviewer; no approval is claimed in advance.
