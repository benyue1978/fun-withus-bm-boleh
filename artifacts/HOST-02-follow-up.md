# HOST-02 follow-up findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| HOST-F1 | S3 | Review link pointed at an earlier revision | Update independent recheck reference in the review record |
| HOST-F2 | S2 | Identical application sources could produce the same cache identity for different approved content | Bind build ID to source fingerprint and learner asset metadata, test distinct projection digest |
| HOST-F3 | S2 | Empty base or CLI override could bypass the root-path condition | Check explicit environment value and resolved Vite base; exercise both in synthetic builds |

Independent recheck pending for the fix revision. Synthetic tests do not establish a public release.
