# PILOT-PREP-02 independent review

Issue #331, source Issue #231. Reviewer role host_final_review, independent of author. Reviewed 8d50ac12d508ea6293026f58091b3b785d42d0e9 and clarification revision d955066b70576d72b90e085facf2679bef7dc421.

## Findings and recheck

- S2, original packet imposed 30 complete observations as a requirement. #231 says recruit at least 30 real target learners and observe 30 days. Resolved in d955066. Recruitment minimum and observation window are explicit, while coverage sufficiency and any additional recruitment remain owner decisions. Actual completion and attrition must be reported.
- S2, original public evidence wording allowed participant-derived aggregates. Resolved in d955066. Participant-derived counts, themes and metrics remain restricted, with only non-identifying operational receipts and decisions public.

## Scope checked

The existing protocol retains its 20–30-person, 14-day primary beta and separately consented optional day-30 reporting. The packet distinguishes complete, missing and censored windows, preserves metric denominators and version separation, and addresses withdrawal, restricted storage and deletion. Decision and result fields remain unapproved and empty. No recruitment, participant evidence or launch authorization is claimed.

`node --test tests/pilot-prep-02.test.mjs tests/pilot-metrics/metrics.test.mjs` passed (8 tests). Automated checks verify pins and synthetic metrics, not consent or actual research. No remaining blocking findings in this preparation packet.

## CI pin fix recheck

S2, package.json modification broke the historical QA-01 byte pin. Resolved at 294dd1d. The restored package hash matches QA-01 SHA256SUMS and the baseline. The unit CI job now runs both pilot test files explicitly. `node --test tests/pilot-prep-02.test.mjs tests/pilot-metrics/metrics.test.mjs tests/content-audit-qa01.test.mjs` passed all 37 tests. Hosted CI remains subject to the required PR checks.
