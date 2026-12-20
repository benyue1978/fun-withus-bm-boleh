# Independent rights gate recheck

Reviewer: /root/malay_01. Author: /root/malay_02. Run ID unavailable.

## Reviewed bytes

- `scripts/rights-provenance.mjs` — `65c5aeeae8de30be3e22bbe43699361813d06b1f3c7192bee0fd7b3bf2e2a42d`
- `scripts/build-rights-handoff.mjs` — `3a5a8e146f30dbe792f98a913393bb9a0eb51a74ba583baf390f8870bc12721d`
- `tests/rights-handoff-01.test.mjs` — `26174485e028cb35aa6d2ee16927929de9898cda160222b4559acb5e2cd4810b`
- `tests/public-release.test.mjs` — `a7158ca16cba3ce6d976ee8a8ffd320f3971520519da7c3dbde38f0cbd2acb76`
- `tests/synthetic-public-authorization.mjs` — `70114da8baec1843aafc9b578234f85830ef160a87388ed7db4da3ea52b06831`

## Result

No blocking finding in the reviewed change. The qualification allowlist adds agent-rights-reviewer while preserving the existing qualified reviewer value. Source and rights before/after hashes, registered lineage, evidence byte hashes, approved decisions, attribution, unexpired status, and learner-projection plus public-distribution permissions remain required. Display approval remains bound to its subject and evidence.

`node --test tests/rights-handoff-01.test.mjs tests/public-release.test.mjs` passed 10/10, including synthetic agent rights evidence and missing permission rejection. The tests establish structural checks, not the validity of a license or permission. Actual evidence must be reviewed; no rights are granted by this recheck.

## CI lint follow-up

Reviewed tests/synthetic-public-authorization.mjs SHA256 `55c1ac7c071b2e3cc035728d45b37116fa94a3517a0ca85e7508e7455e2fbc3f`.

The added node:url URL import resolves the no-undef finding. The CI lint command containing this fixture passed, as did pnpm lint.

## Final lint cleanup recheck

- `scripts/rights-provenance.mjs` — `ca64fbf882d6e0ffcec2dc4a27f81b82aae267e379f3cb87c06433d1fe212c3f`
- `scripts/build-rights-handoff.mjs` — `678f577794cb49b18519d2d316ee338d601a6b345711addb46fb228ed4e44ee2`
- `scripts/build-agent-edit-01.mjs` — `b0988e08adc3f5e17e91e14fe326fa5bc550f4aa725cc450b562709b070f3221`
- `scripts/summarize-agent-edit-01.mjs` — `a99667e68365ef7f1ed3f2a3af4f9bdb18ca0a4067e746fd52960f579701cf32`
- `tests/public-release.test.mjs` — `6abcc9a21b584f6d085c000596bcb32748e455481593373014cd3ed38b785d32`
- `tests/rights-handoff-01.test.mjs` — `26174485e028cb35aa6d2ee16927929de9898cda160222b4559acb5e2cd4810b`
- `tests/synthetic-public-authorization.mjs` — `55c1ac7c071b2e3cc035728d45b37116fa94a3517a0ca85e7508e7455e2fbc3f`

The explicit node:url import and globalThis.structuredClone calls preserve the Node runtime operations. Filtering the checksum key from version entries preserves the prior object-rest identity comparison for JSON records. Explicit ESLint on the listed files passed, as did the CI lint command containing the synthetic fixture and pnpm lint.
