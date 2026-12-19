# Author response to LF-R3

The original 195 records authorize learner projection only. No public rights
are inferred from those records. The finalizer now requires a separately
supplied rights review and preserves source and rights snapshots in
`rights-history.json`. Source identities, titles, record IDs and subject links
remain fixed. Source metadata and rights terms may change only with matching
before/after hashes and referenced evidence.

The review JSON contains `formatVersion`, `sourceChecksum`, `intendedUse`,
`reviewer` with id, role and qualification, and `records`. Each record
contains kind, id, beforeSha256, afterSha256, decision, evidenceReference and
evidenceSha256. The role is `rights-reviewer`, qualification is
`qualified-rights-reviewer`, and intended use is `public-distribution`.
Record hashes use canonical JSON checksums. Evidence references point to
repository-local redacted files. Reviewers must verify the actual grants,
restrictions, attribution and intended distribution for each source and
rights record. The tool verifies the recorded assertions and file hashes.

The public gate requires both learner-projection and public-distribution
permission, the pinned rights history, and separately reviewed public credits
covering every source. The rights authorization binds the history and credits
hashes. Public credits must be supplied by the release operator and reviewed
against the updated grants. The checked-in public credits are empty and no
public authorization is present.

Synthetic tests exercise revised records, missing public scope, changed source
identity, stale evidence, changed credits and history, and a fresh authorized
test build. The synthetic grant and reviewers establish no real permissions.
Independent recheck of LF-R3 remains required.
