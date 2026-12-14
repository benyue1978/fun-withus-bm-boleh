# ARC-02B Versioned Hints and Learner Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add a versioned portable contract that lets the learner projection display two authored hints and answer-specific feedback without carrying answer mappings or decisions.

**Architecture:** Preserve accepted v1.0.0 and v1.1.0 contracts unchanged, then add v1.2.0 schemas selected from an explicit pack version. The source pack/evaluator retain typed response routing and decisions; the allowlisted projection carries only hint and feedback text; the evaluator returns a typed outcome/reference for the renderer to resolve in that projection.

**Tech Stack:** JSON Schema 2020-12, Node.js, Ajv, `node:test`, `pnpm`, Markdown.

**Spec:** GitHub Issue #42 (ARC-02B), dependent on ARC-02 merge `ac7d7c913cad2a41ece45e5e4a3156a99f41261f` and `docs/architecture/content-versioning-and-interactions.md` at that same revision.

## Global Constraints

- Keep v1.0.0 and v1.1.0 schemas, fixtures, routing, and projection behavior immutable.
- v1.2.0 carries exactly two ordered hint records per step at levels 1 and 2; both and all learner feedback use the puzzle's declared `learningLocale` with no content-locale fallback.
- Learner projection exposes only stable feedback IDs, locale, text, and hint data; never include answer-variant IDs, response mappings, accept/reject decisions, source rationale, or workflow metadata.
- Evaluator output is `{outcome: "accepted" | "rejected", feedbackRefId}` for matched variants or `{outcome: "unmatched"}` with no reference. The renderer resolves feedback text from the learner projection.
- The static evaluator manifest is not a secrecy or anti-cheat boundary.
- Attempts retain the exact pack, puzzle-content, and template versions; a new version never rewrites historical hint/feedback text.
- Do not implement learner UI, scheduler, backend, database, or release automation in this task.

## Review Focus

- Wrong or accepted typed responses resolve to exactly one localized projected feedback record; test dangling, duplicate, and conflicting references.
- The projection carries hints and feedback content without answer keys or reviewer/rights/run/release fields; test every forbidden category explicitly.
- Locale mismatch never falls back to another language; test one explicit mismatch and one missing translation.
- A content correction or rights withdrawal creates a new snapshot/redaction outcome and does not silently replace text in a pinned attempt; verify version/checksum and redaction fixtures.
- Hint 1 → hint 2 → submit → rejected feedback → retry → accepted debrief and unmatched recovery have deterministic outcomes; test each branch without implying UI or learner validation.

---

### Task 1: Freeze the v1.2.0 projection and routing contract

**Files:**
- Create: `docs/architecture/learner-feedback-and-hints-v1.2.md`
- Read: `docs/architecture/content-versioning-and-interactions.md`
- Read: Issue #42 and the pinned v1.1.0 content, projection, and evaluator schemas

**Interfaces:**
- Consumes: ARC-02 v1.1.0 input/response types and projection/privacy rules.
- Produces: exact v1.2.0 fields and a typed matched/unmatched evaluator result.

- [ ] Define source step `hints[]`, source feedback-message records, answer-variant feedback references, projection allowlist, and evaluator-only response/outcome mapping.
- [ ] Specify locale parity and no-fallback behavior, plus all four template routes including unordered matching-pair identity and significant sentence order.
- [ ] Define hint/submit/feedback/retry/unmatched/re-entry, versioned attempt replay, malformed-content recovery, and rights-redaction boundaries.
- [ ] Self-check every example field against the proposed strict JSON shapes; do not use browser, cloud, Figma, or workflow types.

### Task 2: Generate and pin immutable v1.2.0 schemas

**Files:**
- Create: `scripts/build-arc02b-fixtures.mjs`
- Create: `content/schema/content.schema.v1.2.0.json`
- Create: `content/schema/learner-projection.v1.2.0.schema.json`
- Create: `content/schema/evaluation-manifest.v1.2.0.schema.json`
- Create: `content/schema/fixtures/v1.2.0/`
- Modify: `package.json`

**Interfaces:**
- Consumes: v1.1.0 accepted schemas/generator source and Task 1's field contract.
- Produces: deterministic v1.2.0 schema and synthetic fixture generator command `pnpm schema:fixtures:arc02b`.

- [ ] Generate v1.2.0 schemas without editing v1.0.0/v1.1.0 files.
- [ ] Generate a complete positive pack/projection/evaluator set covering both hint levels and accepted/rejected feedback routing for all four interaction kinds.
- [ ] Generate focused negatives for hint cardinality/order, feedback identity/reference/locale, projection leakage, and invalid routing/versions.
- [ ] Add deterministic checksum, attempt-reference, and rights-withdrawal/redaction fixtures.
- [ ] Run the generator twice and verify the second run has no diff; directly compare all v1.0.0/v1.1.0 schema and fixture pins to the accepted ARC-02 merge.

### Task 3: Route and validate v1.2.0 artifacts

**Files:**
- Modify: `scripts/schema-validate.mjs`
- Modify: `scripts/learner-projection.mjs`
- Modify: `scripts/evaluation-manifest.mjs`
- Modify: `tests/content-schema/validator.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: Task 2 v1.2.0 schemas/fixtures.
- Produces: schema-version-selected validation and projection/evaluator checks that preserve the intended information boundary.

- [ ] Register v1.2.0 explicitly while leaving v1.0.0/v1.1.0 dispatch and historical fixture outcomes unchanged.
- [ ] Project only `{id, level, locale, text}` hints and `{id, locale, text}` feedback records; prove all answer/workflow mappings are excluded.
- [ ] Build evaluator-only response/decision/feedback-reference records and validate their closure to learner-visible text.
- [ ] Expose and test the typed result union: matched accepted/rejected outcome with one reference; unmatched outcome with no reference.
- [ ] Include v1.2.0 schema/fixture validation in the existing stable `schema:validate` and `unit`/CI paths without renaming required GitHub check contexts.
- [ ] Run `pnpm schema:validate`, `pnpm unit`, and direct v1.0.0/v1.1.0 regression fixtures.

### Task 4: Update the portable MVP dependency plan

**Files:**
- Modify: `docs/planning/03-task-backlog.md`
- Modify: `docs/planning/02-12-week-roadmap.md`

**Interfaces:**
- Consumes: accepted ARC-02 v1.1.0 and this ARC-02B dependency/acceptance evidence.
- Produces: explicit ARC-02B → ARC-03 → QA-01/VS-02 hard gates and a reforecastable W3/W4 plan.

- [ ] Add the ARC-02B size M row, the updated ARC-03 and QA-01 hard dependencies, and ARC-02B → VS-02.
- [ ] Distinguish accepted ARC-02 v1.1.0 from new v1.2.0 work in W3; require ARC-02B acceptance before ARC-03.
- [ ] State that the W4 template-dependent slice moves at reforecast if ARC-02B/ARC-03 are not accepted; allow independent shell/storage/design work to continue.
- [ ] Keep the 12-week target described as a hypothesis, not a capacity guarantee.

### Task 5: Record verification and independent findings

**Files:**
- Create: `artifacts/ARC-02B/README.md`
- Read: all Task 1–4 outputs and Issue #42 dependency pins

**Interfaces:**
- Consumes: exact source/output hashes, deterministic reports, and review results.
- Produces: a portable acceptance packet with exact lineage, limitations, findings, dispositions, fixes, and rechecks.

- [ ] Record all ARC-02, schema, tool, contract, and fixture input/output blobs and SHA-256 values.
- [ ] Run generator, schema validation, lint, typecheck, unit, content audit, build, browser smoke, and `git diff --check`; record exact outputs without claiming unrun checks.
- [ ] Request independent static, temporal, learner-journey/process, and portability/access review at the exact candidate revision.
- [ ] Fix every finding, request independent rechecks, update Issue #42 pins, and only then prepare the protected PR.

