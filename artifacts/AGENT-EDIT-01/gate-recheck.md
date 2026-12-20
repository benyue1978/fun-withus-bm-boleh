# Independent gate recheck

Reviewer: /root/malay_01. Gate author: /root/malay_02. Run ID unavailable.

## Reviewed bytes

- `scripts/public-release.mjs` — `6adf72b43289f3f9eb2ce493466f254fdd0b30d34e94fed301b02e9dad0c4432`
- `vite.config.ts` — `5f4b6e5cbcdb05123d30ec7ff88157509415dc7b8d1cf49049e7be3d0bb3bb0a`
- `tests/public-release.test.mjs` — `9ce277173eb57dabb560fc5bdbd336b641e7b20a02beef23f3e5edfa87d9f18a`
- `tests/synthetic-public-authorization.mjs` — `bd3532dc1e75c75006b65c8730afedff14591d7dfa4a54afd7628788837f8c2e`
- `scripts/validate-lesson-support.ts` — `e0ef7f5a690478b73f007349e41b5969161bf8e5a0d22f1b63008984d4ef1a96`

## Findings and disposition

- S2-GATE-01: Empty scaffold values previously passed. Fixed by support schema validation and exact first-lesson step coverage. Rechecked source and negative tests.
- S2-GATE-02: Per-story review could omit individual glosses. Fixed by requiring the exact planned span IDs. Rechecked source and negative tests.
- S2-GATE-03: Public build previously excluded approved support. Vite now consumes the support returned by the authorized public pack and validates it.
- Fingerprint includes skills and learner-copy inputs; candidate manifest and authorization bind candidate assets. No further blocking finding in the reviewed scope.

## Verification

`node --test tests/public-release.test.mjs` passed 5/5. This is code inspection and synthetic fixture testing. It does not establish that review agents actually performed work, that Malay is correct, or that rights are cleared. The existing support file is bound to 1.3.4 and must be rebound and reviewed for 1.3.5 before public use.

## Follow-up selector recheck

Reviewer: /root/malay_01. Author: /root/malay_02.

- `scripts/select-lesson-support.ts` — `2ef70fe9a036f20ab8db45d5092fd6005ead2fa97348bd7f4e0858c2995b96e8`
- `scripts/public-release.mjs` — `d359597d1341619ba23c315309371e0a38bb488edb1ee69bca98d90e990ab8e8`
- `vite.config.ts` — `e3cf60fe76be9a3fa253e3d367d1bc65c7d5ff78568507e189b82ea9423b8fbb`
- `tests/public-release.test.mjs` — `a18e403978ba1dc66fb0718d12ec398cb80e2aa01cb35538c1635cac233ab584`
- `tests/synthetic-public-authorization.mjs` — `bd3532dc1e75c75006b65c8730afedff14591d7dfa4a54afd7628788837f8c2e`
- `tests/lang-fix-01.test.mjs` — `8c1a981436f25bd70f7d861b961d1c8cea418344e2e14d1a9316be7971594334`
- `content/learner-copy/lesson-support.agent-edit-01.v1.json` — `3a1dc27d42c6d8a0d89c4eec90d1b5735e7ce25cfaac076bc60d75de835c41e3`

Exact pack ID, version and checksum selection rejects missing and duplicate matches. Matching support is structurally validated; malformed JSON or read errors fail closed. Public authorization uses selected bytes for the scaffold evidence hash, and Vite consumes the authorized value. Fingerprint includes both support paths under learner-copy. The old 1.3.4 binding remains separate.

`node --test tests/public-release.test.mjs` passed 6/6, including selection of both versions, stale version/checksum and duplicate rejection. This is a code and fixture review, not evidence of editorial work or rights clearance. No new blocker found in the selector scope.
