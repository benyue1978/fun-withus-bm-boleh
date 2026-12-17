# PACK-06 findings

- P06-F1, S2, resolved in the local candidate selection. The previous
  default selected the 30-lesson compatibility pack. The new pinned
  local-assembled mode selects 60 lessons, rejects stale pins and hosted
  environments, and keeps the legacy test explicit. Evidence is in
  `tests/local-assembled-pack.test.mjs` and
  `tests/browser/assembled-candidate.spec.ts`.
- P06-F2, S3, resolved in the mobile header and route presentation.
  The context label previously pushed navigation onto another row and
  route labels crowded together. The narrow layout now keeps five
  navigation actions in one row and separates stop names and states.
  Evidence is in the four-width captures and keyboard browser tests.

Independent recheck is recorded separately against the reviewed revision.
