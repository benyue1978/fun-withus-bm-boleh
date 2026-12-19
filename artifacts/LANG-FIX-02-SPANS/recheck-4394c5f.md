# #387 Unicode boundary recheck

Reviewed revision `4394c5f4f68022a757f0f62558b41a57a17d7096`. **Accept scoped correction.**

The helper now checks both original and destination code-point boundaries. Its Unicode letter, mark, number and hyphen classification matches the reading-gloss token rule. A surface embedded in a longer word is rejected on either side of the edit. Tests cover accented text, compounds, punctuation, digits and old/new embedded surfaces. An additional read-only probe rejected Caféteria, adjacent astral letters and a hyphen suffix, and accepted Café followed by a comma.

The real pinned-story test still passes for all three approved stories and verifies unchanged surface, IDs and target. Full canonical source/proposal pins and the existing overlap checks remain intact. This boundary check establishes token integrity for the pinned edits, with semantic review and fresh gloss decisions remaining separate.

`pnpm exec vitest run tests/lang-fix-02-spans.test.ts` passed 5 tests. Focused ESLint and `git diff --check` passed. CI already invokes this test through Vitest and explicitly lints the helper.
