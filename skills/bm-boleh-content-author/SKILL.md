---
name: bm-boleh-content-author
description: Use whenever an agent drafts or revises source-backed BM Boleh Malay-learning content from a bounded GitHub Issue. This skill creates schema-bound content candidates and a portable provenance, rights, uncertainty, and hash handoff; it is required even when the requested output sounds like a small copy edit. It does not perform independent review or authorize learner release.
---

# BM Boleh content author

Skill version: `1.0.0`.

Create bounded, portable content candidates for BM Boleh. Work from accepted repository contracts and preserve evidence limits. A valid draft is not necessarily linguistically correct, rights-cleared, independently reviewed, or eligible for learner release.

## 1. Check the work request

Before authoring, read the source GitHub Issue and identify:

- Its canonical backlog ID, required output paths, acceptance checks, and independent reviewer role.
- The batch boundary: edition, target IDs, puzzle steps, Spark, review prompts, or other explicitly named records.
- Exact accepted schema, template, source-fixture, and prior-content revisions. Verify that the referenced paths and hashes exist in the checkout; an Issue being closed is not proof that its output is usable.
- The declared schema version and the consumer that will validate the output.
- Required locale, audience, register/region evidence, source-use constraints, and output hash/report locations.

If a required dependency or source is missing, stale, or ambiguous, stop authoring and return a blocked handoff naming the exact missing path/revision. Do not invent an ID, schema field, template, permission, source, or reviewer.

## 2. Research only the bounded claims

1. Start with primary or authoritative sources appropriate to the claim: for example, an official dictionary for a lexical sense or a source that documents the relevant conversational use.
2. Record each source as data: stable source ID, creator/publisher, title, direct URL or locator, access date, relevant claim, and what the source does **not** establish.
3. Separate lexical meaning from pragmatic use, register, region, grammar, frequency, and cultural context. A dictionary definition does not prove that a phrase is natural in a specific conversation.
4. Paraphrase source evidence. Do not copy dictionary definitions, examples, articles, or learner material unless the exact reuse permission and attribution terms are recorded.
5. Search within the Issue's stated limits. Record unsuccessful searches as “no support located in this bounded search,” never as proof that a phrase is invalid.
6. Keep conflicting or thin evidence visible. Do not smooth uncertainty away to make a clean answer key.

## 3. Record rights and editorial state separately

For every source and reused asset, record the rights/usage basis and the exact status supported by the declared schema. In v1.2.0, `RightsRecord.status` is one of:

- `eligible` — recorded evidence supports the exact proposed use;
- `pending` — a permission or consent decision is unresolved;
- `unknown` — terms or permitted uses have not been established;
- `revoked` or `expired` — a prior use basis no longer applies.

Unknown, pending, revoked, and expired rights block candidate inclusion. If terms expressly prohibit a use, record the restriction and `permittedUses: []` in the author sidecar; do not invent a `restricted` enum that the content schema does not define. Do not infer permission from public access, a search result, or a factual paraphrase. If the source is unsuitable, request or find a suitable source and re-author the claim; retain the old source record and reason.

Record editorial review as `not-reviewed` until a real independent review record exists. Agent-authored text may say `agent-authored`; it must not say human-reviewed, native-speaker-approved, or qualified Malay-editor-approved unless that specific evidence exists. Agent research does not establish semantic truth, Malay fluency, rights, or learner comprehension.

## 4. Draft against the declared contract

- Use one explicitly declared, accepted content schema version. Never mix fields across versions or silently migrate a previous pack.
- Preserve stable IDs for the same entities. Use the repository's ID namespace and canonical relationships; do not reuse an ID for a changed meaning or unrelated item.
- Use the accepted template contract's typed input and response shapes. Do not encode structured answers as delimiter strings or derive identity from displayed labels.
- For each answer candidate, record the exact response identity, provisional decision/rationale, source support, and uncertainty. Keep evaluation routes and internal rationales in the internal authoring/evaluator artifacts; never put answer keys or author workflow data in learner projections.
- Keep learner copy in the declared locale. Record placeholder or translation status explicitly in the sidecar handoff rather than appending editorial fields to the content schema.
- For Spark content, use NFC-normalized text and the required 180–250 word range under `unicode-word-token-v1`. Bind each highlight to its target ID, exact scalar-value offsets, and UTF-8 body checksum. Recompute all offsets and checksums after any text edit.
- Keep hints ordered and complete under the selected schema. Give feedback stable IDs and make every learner-visible reference resolve in the projection.
- Model a new-context transfer prompt as a separate review-prompt record linked to the same target; state when its answer set is still unverified.

When a source cannot substantiate a candidate phrase, you may retain it as a clearly marked internal draft only if the Issue asks for a provisional design candidate. Do not mark it as an accepted answer or eligible content. If the Issue asks for releasable content, stop and report the evidence gap.

## 5. Validate the handoff

1. Run the exact schema validator and deterministic content audit required by the Issue. For a standalone v1.1/v1.2 pack, the portable command is:

   ```sh
   pnpm content-audit -- --pack <pack.json> --projection <learner-projection.json> --evaluator <evaluation-manifest.json> --write-report <report.json>
   ```

2. Record structural validity separately from candidate blockers. An audit can confirm shapes, references, hashes, and recorded fields; it cannot prove language quality, actual independent review, source rights, or learner suitability.
3. Recompute SHA-256 for every output, source snapshot, schema/tool dependency, and manifest. Never report a hash copied from a different revision.
4. Check every relationship from source/evidence through target, puzzle step, answer variant, Spark/highlight, saved-target link, and review prompt. Check that time/version information is explicit and no content is silently rebound.
5. Inspect the learner projection. It must contain only allowlisted learner-facing content; exclude editorial/review status, rights records, agent identities, run IDs, source notes, internal rationale, and candidate eligibility metadata.
6. Keep the authoring packet, audit report, and workflow metadata under the Issue's internal evidence paths. Do not copy these sidecars into learner packs, browser storage, DOM, accessibility tree, or client assets.

If the recorded rights or editorial status is unresolved, the structurally valid output must remain blocked. Do not relabel the result as `release-eligible` or `released`.

## 6. Produce a reproducible author packet

Use the Issue's requested output format. At minimum, provide a portable JSON or Markdown handoff with:

- Source Issue and bounded batch/output scope.
- Author actor/role ID and the exact author-skill revision used.
- Accepted schema/template/source-fixture dependency paths and revisions.
- Output record IDs and paths, exact content hash, schema version, and content-version reference.
- Source citations, claim-to-source mapping, rights/usage state, attribution, and uncertainty.
- Provisional answer/rationale status, editorial state, and required follow-up review role.
- Reproducible commands and actual results, including structural errors/blockers.
- Explicit claim limits and a statement that a different agent must independently review the exact output hash.

Do not fabricate a model-run ID. If the execution environment exposes an agent actor ID but no run ID, record the actor ID and say the run ID is unavailable. Do not include secrets, private learner data, raw research notes unrelated to the claim, or unlicensed source text.

## Example boundary

For the DES-02 Day 08 fixture, the DBP/PRPM source supports the general wrapped/packaged meaning of `bungkus`; it does not establish that `Bungkus, ya.` is a natural takeaway-drink reply. The candidate remains unreviewed and its source-use status remains unknown. A schema-valid draft may preserve that uncertainty, but it is not an accepted Malay answer or release-eligible content. See [`artifacts/DES-02/README.md`](../../artifacts/DES-02/README.md) for the exact source and dependency pins.
