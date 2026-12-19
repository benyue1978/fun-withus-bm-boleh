# RIGHTS-HANDOFF-01

The 1.3.3 candidate has learner-projection rights only. This handoff does not grant public rights, approve a release or authorize hosting. Keep the original candidate and its v1 credits unchanged.

## Operator inputs

1. Obtain a qualified rights review of every source and rights record against the exact registered 1.3.3 baseline. Record the source checksum, before/after canonical hashes, decision and evidence path and SHA-256 for every record. The review format is accepted by `prepareRightsHistory` in `scripts/rights-provenance.mjs`. Supply a separately reviewed candidate pack with only permitted provenance changes and updated content checksums. Preserve version identities and all learning content. Never add public permissions without the corresponding evidence.
2. Prepare explicit display entries keyed by `sourceId` and `rightsRecordId`. Each `display` contains title, creator, publisher, license, attribution, sourceUrl, licenseUrl and scopeNotice. Use only reviewed public text and HTTPS links or null URLs. Do not infer mappings from the 177 legacy credit entries. There are 195 source and 195 rights records in the baseline.
3. Obtain separate display approval for the exact subject containing `formatVersion: 2`, `packId`, `packVersion`, `contentChecksum`, `entries` and `formatChanges`. The latter are copied from the pinned legacy credits. Record `formatVersion: 1`, `decision: approved`, reviewer ID, role `rights-reviewer`, qualification `qualified-rights-reviewer`, `subjectSha256` (canonical checksum of that subject), and `evidenceReference` and `evidenceSha256`. The release owner must independently verify the actual reviewer and evidence.
4. Call `buildRightsHandoff` from `scripts/build-rights-handoff.mjs` with the exact candidate content bytes, review, display entries, display approval and a repository-confined evidence resolver returning bytes. It returns the validated v2 credits, learner credit projection and rights history. Write outputs into a new candidate directory after review. Keep evidence and internal history out of learner assets.
5. Rebuild the candidate asset manifest with the new exact hashes, verify candidate projection and evaluator parity, and run the public release gate. Obtain separate editorial, privacy, pilot, QA, rollback and other required release decisions for the exact new subject. A successful handoff does not authorize deployment.

The registry entry pins the original 1.3.3 baseline. Changes to that baseline or its identity require a new reviewed lineage. The synthetic test uses temporary in-memory grants only. Run `node --test tests/rights-handoff-01.test.mjs` for positive and rejection cases. No real approval is recorded by this command.

## Independent review

The reviewer checked baseline identity against the pinned Git revision, synthetic grant and rejection cases, and CI wiring. Three focused tests passed. The initial missing CI wiring was corrected and independently rechecked. No actual rights approval was established.

- `scripts/build-rights-handoff.mjs` — `2d9d3d60b2c5283b594d45220c3461043f4c5fab09aacb2a17f6f8a637ba45f7`
- `scripts/candidate-public-assets.mjs` — `d5c3c22fbd3a9c0edd1a3ba71e0ab0c3fc64c67f88238dee2ae8ab6b7ef8f99f`
- `content/rights-lineages.json` — `cba8cb98427f6d9a9f4b5cfddabfaedee061dbcef5d1ded3785541edf4aee165`
- `tests/rights-handoff-01.test.mjs` — `a1dee1226904550f25d6dbd945f968debe80dfce9c1af96ef03299aa205cc3c3`
