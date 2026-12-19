# LANG-FIX-02 story span helper — #387 independent review

Reviewed `c64a2a406f9c5dcd6b229c1968be2629fdb19d89`. **Accept scoped helper.**

- `rebindLangFix02StorySpans` checks canonical hashes of the entire source and raw proposal, including version metadata and rights. The test reconstructs the raw 02A changes against the real LANG-FIX-01 draft and exercises both pins. Unexpected story edits and rights mutations fail the proposal pin. Only the three specified stories are rebound.
- `rebindStoryHighlights` checks unchanged non-body story fields, original reference ownership, body checksum, code-point bounds, unique target and original surface. It requires exactly one exact surface occurrence in both bodies and rejects overlapping references. It clones returned records and preserves IDs and targets. NFC and well-formed Unicode checks prevent silent normalization or UTF-16 offset drift.
- The real-story test verifies surface preservation for all three stories. The Unicode fixture includes astral characters and accented text. Negative tests cover stale checksums, missing and duplicate references, wrong offsets, repeated or missing surfaces, non-NFC text, mismatched story IDs, missing targets and overlapping spans.
- The helper changes highlight references only. Rights and sources remain unchanged, and no reading-gloss decisions or approvals are created. Integration must separately regenerate and review affected gloss plans and bind version identities. The helper's unique-substring rule is intentionally limited to pinned stories; it does not establish semantic truth for arbitrary text.
- CI adds explicit ESLint coverage. The unit job invokes `pnpm unit`, whose Vitest run includes `tests/**/*.test.{ts,tsx}` under `vitest.config.ts`.

## Verification

After `pnpm install --frozen-lockfile`, `pnpm exec vitest run tests/lang-fix-02-spans.test.ts` passed all 4 tests. `pnpm exec eslint scripts/lang-fix-02-spans.mjs tests/lang-fix-02-spans.test.ts` and `git diff --check` passed. Full CI remains a separate required check.
