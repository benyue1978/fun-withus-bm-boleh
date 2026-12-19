# LANG-FIX-02-ENGINE independent code review

Issue #377. Reviewer B, independent of implementation author. Reviewed frozen commit cfcde183bf0368e563c40b2d4115a91de43ef22c. Source generated with langFixDraft, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565.

## Checks performed

- `pnpm install --frozen-lockfile` succeeded.
- `pnpm exec vitest run tests/lang-fix-02-transition.test.ts` passed 4 tests.
- `pnpm exec eslint scripts/lang-fix-02-transition.mjs tests/lang-fix-02-transition.test.ts` passed.
- `pnpm unit` passed 55 Vitest files and 207 tests plus the Node test commands. The CI unit job invokes pnpm unit. vitest.config.ts includes tests/**/*.test.{ts,tsx}, so the new test is collected. The lint job explicitly invokes ESLint for both new files.
- Read supportedPath and locate. The allowlist permits step prompts, hint/feedback text, rationale, and explicitly named interaction text or labels. Review prompts permit context/model, sparks body, targets gloss text. Array indices must be nonnegative safe integers and own properties must exist. IDs, decisions, rights and source records are not writable through the allowlist. Prototype keys are rejected. Duplicate entity/path changes and conflicting deferred findings are rejected.
- Tests exercise stale checksums, wrong commit, wrong preimages, unsafe and missing paths, duplicates, blank values, unchanged text, malformed lists, and clone preservation. Validation occurs before cloning and writing. The result preserves sources, rights, highlights and version records. No runtime imports of the new module were found outside its test and CI lint command in this revision.
- Additional in-memory runs against available proposal B, D and E working-tree files succeeded with 8, 13 and 23 changes respectively. A and C files were unavailable at their worktree paths during this check. These are structural applications only, without activation or rebinding.

## Findings

| ID | Severity | Evidence and disposition |
|---|---|---|
| ENG377-R01 | S3 | `after: "\\ud800"` passes nonempty and is returned in the clone. The canonical checksum implementation rejects this lone surrogate, so the transition can return text that cannot be canonically bound. Reject ill-formed Unicode in proposed text using the existing containsIllFormedUnicode helper and add a negative test. |
| ENG377-R02 | S3 | Mutating `source.contentVersions[0].checksum` to 64 zeroes still passes: packContentChecksum deliberately excludes contentVersions. The manifest's commit is checked against a constant, while the input version metadata is carried through unchanged. If exact source identity includes version metadata, pin the full draft identity or validate version records against the pinned source. Keep version recomputation in the integration issue. |

Both findings are open for author disposition and independent recheck. No S1/S2 identified. The engine is isolated and does not establish semantic correctness, editorial approval or a release authorization.

## Limits

CI configuration and local commands were checked. Hosted check execution on this commit was not independently observed. The adversarial checks used in-memory JSON-shaped data. Story offsets, occurrence glosses, provenance updates and activation remain integration work.
