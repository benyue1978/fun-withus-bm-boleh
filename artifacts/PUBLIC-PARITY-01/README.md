# PUBLIC-PARITY-01

Issue [#404](https://github.com/benyue1978/fun-withus-bm-boleh/issues/404) addresses the mismatch between the current candidate and legacy public runtime sidecars.

## Release contract

Version 2 public authorization adds `assetManifestPath` and `assetManifestSha256` to the subject. The subject hash is SHA-256 of the JSON array of content path/hash, report path/hash, bindings path/hash, build hash, then manifest path/hash, in that order. Version 1 remains supported for historical fixtures. Public release and hosted launch remain disabled in the checked-in configuration.

The manifest pins the complete candidate directory. The loader checks exact pack bytes, base and reviewed projections, word challenges, morphology, dialogue and reading gloss decisions. The pinned `credits.json` must use the v2 display contract. It contains reviewed display text, source/rights bindings, and format changes. The loader validates public-distribution eligibility and emits only allowlisted display fields. Internal rights IDs and permission records stay out of the client. The rights evidence binds the exact credits file bytes. The display review reference and text require genuine qualified review. Gloss evidence hashes the ordered plan and decisions bytes using `readingGlossEvidenceHash`. Morphology and dialogue approvals bind the respective file hashes.

The existing LANG-FIX-03 candidate is an internal parity fixture. Its legacy credits and rights do not permit the v2 public path. Its rights do not permit public distribution. After qualified review and rights clearance, construct and pin a new final pack, projections and sidecars against that exact pack. Record genuine observed review, rights history, all separate approvals, and launch authorization for the exact build and project. Changing the build or candidate invalidates the corresponding approvals.

## Verification

Run `node --test tests/candidate-public-assets.test.mjs tests/candidate-public-authorization.test.mjs`, the existing public release tests and the repository CI checks. Synthetic approvals exist only in temporary test directories and confer no release authority.
