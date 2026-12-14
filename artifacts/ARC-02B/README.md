# ARC-02B acceptance packet

**Issue:** [#42 — Versioned hints and learner feedback projection](https://github.com/benyue1978/fun-withus-bm-boleh/issues/42)  
**Status:** Implementation candidate; waiting for protected PR checks and merge.  
**Base:** ARC-02 accepted at `ac7d7c913cad2a41ece45e5e4a3156a99f41261f`.  
**Author role:** `/root` (ARC-02B author).  
**Review boundary:** ARC-02B is a portable data contract and deterministic artifact check. It does not implement learner UI, a backend, a database, content-agent orchestration, or a release.

## Delivered contract

- Additive `1.2.0` content, learner-projection, and evaluator-manifest JSON Schemas at [`content/schema/`](../../content/schema/).
- Deterministic generator: [`scripts/build-arc02b-fixtures.mjs`](../../scripts/build-arc02b-fixtures.mjs), run with `pnpm schema:fixtures:arc02b`.
- Portable contract: [`docs/architecture/learner-feedback-and-hints-v1.2.md`](../../docs/architecture/learner-feedback-and-hints-v1.2.md).
- Synthetic positive/negative fixtures: [`content/schema/fixtures/v1.2.0/`](../../content/schema/fixtures/v1.2.0/), including a versioned rights-withdrawal and historical-redaction example.
- Explicit projection and evaluator routes in [`scripts/learner-projection.mjs`](../../scripts/learner-projection.mjs) and [`scripts/evaluation-manifest.mjs`](../../scripts/evaluation-manifest.mjs); semantic/schema validation in [`scripts/schema-validate.mjs`](../../scripts/schema-validate.mjs).
- Consumer-facing evaluator result is `{outcome: "accepted" | "rejected", feedbackRefId}` for a matched typed response, or `{outcome: "unmatched"}` with no feedback reference. The renderer resolves the referenced text only in the same pinned learner projection.

Each step has two ordered hint records at levels 1 and 2. Hints and feedback use only the puzzle's declared `learningLocale`; there is no fallback. The projection rebuilds the hint and feedback records through exact field allowlists and excludes answer IDs, typed response routes, decisions, feedback references, rationale, and workflow/review/rights/run/release data. The evaluator manifest has strict routing records and is static client data, so this boundary does not provide secrecy or anti-cheat protection.

## Lineage and reproducibility

The generator consumes the accepted ARC-02 v1.1.0 content schema, learner-projection schema, and synthetic positive fixture. Those inputs remain unchanged. A direct comparison against base commit `ac7d7c913cad2a41ece45e5e4a3156a99f41261f` showed no diff for the v1.1.0 schemas or `content/schema/fixtures/v1.1.0/`.

[`SHA256SUMS`](./SHA256SUMS) records SHA-256 hashes for the pinned v1.1.0 generator inputs, v1.2.0 schemas and fixtures, implementation scripts/tests, plan, and dependency backlog/roadmap. It excludes this README and itself to avoid a recursive digest. Verify it from the repository root with:

```sh
shasum -a 256 -c artifacts/ARC-02B/SHA256SUMS
```

The immutable response shapes remain those of v1.1.0: choice uses an option ID; word/form/meaning uses two IDs; sentence ordering preserves sequence order; matching treats the set of left/right pairs as order-insensitive. The v1.2 evaluator compares exact typed shapes and returns only an outcome/reference, never the matched route or submitted answer.

## Verification evidence

| Command/evidence | Result |
|---|---|
| `pnpm schema:fixtures:arc02b` twice, comparing generated SHA-256 lists | Pass; second generation produced no hash changes. |
| `pnpm schema:validate` | Pass; all 73 discovered legacy and v1.2 positive/negative fixture outcomes matched their expected result and stable error IDs. |
| `pnpm unit` | Pass; Vitest 9/9 and Node tests 9/9, including v1.2 projection, evaluator, version/redaction, and all-fixture assertions. |
| `pnpm lint` | Pass. |
| `pnpm typecheck` | Pass. |
| `pnpm content-audit` | Pass: `smoke-pack@smoke-pack-1`. |
| `pnpm build` | Pass; Vite production build completed. |
| `pnpm browser-smoke` | Pass; 2/2 neutral-shell offline smoke tests. |
| `git diff --check` | Pass. |
| v1.0.0/v1.1.0 compatibility | Pass; legacy positive fixtures remain green, v1.1 answer isolation/safe-integer tests remain green, and accepted v1.1 files compare unchanged to the ARC-02 base. |

The aggregate `ci` check and protected branch settings are still authoritative for merge. Local browser smoke exercises the neutral shell only; it does not claim game UI, Figma parity, or learner experience.

## Independent reviews and findings

Authors did not review or close their own findings.

| Artifact/revision | Independent role | Result |
|---|---|---|
| Contract `fb94f25` | `/root/arc02b_contract_review` | No findings across static references, time/version, journey/process, and portability/access. The later §6 redaction clarification was included in the reviewed Task 2 fix. |
| Schemas/fixtures `ea1b604` | `/root/arc02b_schema_review` | Found `ARC02B-R1` (S2): redacted history dropped the original feedback reference. No other findings. |
| Fix/recheck `45f6eac` | `/root/arc02b_schema_review` | `ARC02B-R1` independently closed: retained `feedbackRefId`, added `feedbackRefStatus: "redacted"`, preserved old pack/puzzle pins, and verified no substitution from the new snapshot. No regression/additional findings. |
| Runtime integration `d617ed7` | `/root/arc02b_schema_review` | No findings. Confirmed exact v1.2 routing/projection, all four typed interactions, rights history behavior, and v1.0/v1.1 coverage; reviewer reran `pnpm schema:validate` and `pnpm unit`. |
| Backlog/roadmap `78096a6` | `/root/arc02_issue_plan_review` | No findings. Confirmed ARC-02B → ARC-03 → QA-01/VS-02 gates, W4 reforecast, independent work, and 12-week hypothesis. |
| Whole branch and packet `310d6e4e98f5485c952a838d269a056ca6b1dbe6` | `/root/arc02b_schema_review` | No findings. Verified all entries in `SHA256SUMS`, prior finding disposition, lineage/limitations claims, and reran `pnpm schema:validate` and `pnpm unit`. |

The S2 disposition is recorded in the independent review ledger above and in the SDD progress file under `.superpowers/sdd/2026-12-15-arc-02b-hints-feedback/progress.md` (local, git-ignored execution record). The code review was conducted after the fix and no open blocking finding remains.

## Rights, time, and attempt boundary

The positive fixture records pack, puzzle, and template references used by an attempt. Changing authored hints or feedback changes immutable pack/puzzle snapshots and checksums. The rights-withdrawal example removes restricted copy from a new projection; a historical attempt keeps its old version pins and message attribution reference, marks that reference `feedbackRefStatus: "redacted"`, and has no restricted text. It never resolves the old attempt against newer wording.

This is an example of a future portable attempt/history boundary, not an implemented progress schema or storage engine. The deterministic validator proves checksum/reference structure; it does not establish rights to retain or redistribute any real copy.

## Limitations and release gates

- Fixtures use synthetic text. No qualified Malay-editor review, real-world rights clearance, accessibility conformance, or learner validation is claimed.
- Agent review proves only that a separate agent inspected the pinned artifacts and recorded a result. CI validates structure and the recorded packet; it never starts model agents or proves review performance.
- A public static client can expose its evaluator manifest to a technically capable learner. This design is not anti-cheat or server-authoritative scoring.
- `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` remain internal process states and do not appear in the projection or learner bundle.
- ARC-03 Issue #28 remains blocked until ARC-02B is accepted/merged and its exact v1.2 schema, projection, evaluator, generator, contract, and packet revisions are pinned. Merge does not approve content or authorize product release.
