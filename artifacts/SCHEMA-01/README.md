# SCHEMA-01 evidence

Issue #234. The v1.3 contract supports 60 editions, 400–500 targets, 7–9 steps per lesson and two distinct normalized transfer contexts per target. The generated fixture contains 448 targets and 896 prompts. It remains synthetic and release-blocked.

## Review

- Independent reviewer `/root/schema_review` inspected the initial and final trees. Final tree `c6d478d87823fed8b59f11bfafbb009675b3a0af` is commit `044435d485d5f8381972441a27dc74a2aa677ac7`.
- Initial tree `8bbadcd651114578384a8eb06c1585abc3721cba` is archived as commit `7794d744baf57d00a7afec6a4e1d60db95b1a4b6`.
- The reviewer also verified the subsequent one-line Node Buffer import for lint. No S1/S2 findings remain after the versioned-module change and negative gate test.

| ID | Severity | Evidence | Disposition | Fix and recheck |
|---|---|---|---|---|
| SCHEMA-01-F1 | S2 | Initial full unit run failed QA-04 and PACK-02 with STALE-DEPENDENCY after pinned legacy projection and manifest tools changed. | Resolved | Restored pinned modules byte-for-byte; added versioned public modules. Independent reviewer confirmed legacy checks and pins. |
| SCHEMA-01-F2 | S3 | Public gate lacked a dedicated negative integration test. | Resolved | Added malformed request and synthetic-rights rejection test; reviewer confirmed at final tree. Positive real-release integration remains unverified. |

## Verification

- Local lint, typecheck, unit, content-audit, schema validation, ARC-03 conformance and build passed.
- Browser smoke passed 149 tests. Dedicated QA-04/PACK-02 and production-pack checks passed in independent review.
- Synthetic strings do not establish semantic transfer diversity, Malay accuracy or rights. Variable-length learner runtime is tracked separately in #236.

### CI pin correction

At commit 13099c643df39dcc03e81606e7a0bd99aba772ac, the independent reviewer `/root/language_research` verified that package.json and QA-01 remain byte-identical to main, the CI jobs explicitly invoke the new checks, and coordinator, unit and public schema checks pass. The prior hosted failure was STALE-ARTIFACT from the pinned QA-01 report. No new finding was identified in this correction.
