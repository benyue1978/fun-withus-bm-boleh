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
