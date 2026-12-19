# #380 evidence verifier review

Reviewer `adjudicator`. Runtime baseline
`543739293a2d793edafe3525a82d19c95beef91d`.

- `verify.mjs` SHA-256 `fdacdeb9a65349b67d5d362cdfe37e788dc94e8ec9f628ce624d81a3bd0a308d`
- `evidence.json` SHA-256 `143a667ebfcd1f8d08ff718bf4c6000f18dc3d953d85543d61fd69cfa9d67097`

**Accepted.** The verifier checks tracked changes against the baseline,
excluding the #380 artifacts and new browser spec. It checks candidate file
hashes, built projection and evaluator bytes, evaluator content checksum,
all listed offline file hashes, lesson/step counts, clean projection and null
public/launch authorizations. The generated record includes the current
browser spec and config hashes. A smoke build with the same build ID was
rejected by the pack-format assertion during review.

`node artifacts/VERIFY-380/verify.mjs`,
`pnpm exec eslint artifacts/VERIFY-380/verify.mjs` and
`git diff --check` passed after the candidate rebuild.

**Limits.** Build ID is a supplied label. Reproduce with the pinned runtime
and `BUILD_ID=543739293a2d pnpm build` before running the verifier.
The tracked diff excludes untracked and ignored files and does not attest the
local toolchain. The verifier hashes the browser spec but does not execute it;
browser results are separate evidence. `--write` regenerates the record, so
reviewers must compare the recorded hashes and test results independently.
No external editorial, rights, learner or launch approval follows.

## Commit recheck

At `372dc63fa3806143a74c249dead9edbf1d7a16f9`, `git show` confirms
the verifier and evidence hashes above. The committed browser spec SHA-256 is
`36bc78d519cd209346a2bae279eb2da21545290065eb4b2a7f68a6f55c046f43`,
matching the evidence. The read-only verifier passed against the rebuilt
candidate at this revision.

## Final pointer-test recheck

At `b7c35b9a3bfa0e48b6944a942b70b4b2ba2a8ecf`, the committed hashes are

- verifier `fdacdeb9a65349b67d5d362cdfe37e788dc94e8ec9f628ce624d81a3bd0a308d`
- evidence `90e3ea3cd09c3cf64c959affc7a9e9349bd3c4c1314dffef7a619eb20448fe0d`
- browser spec `f2e8110a02282d0c40d52d1c9dcc7722a7f474d8db10a008db548582be8e35f4`

The story test replaces focus/Enter during asynchronous focus restoration with
a pointer click after the control is enabled. It still checks the expanded
state and exact contextual gloss. Keyboard coverage must be established by
the separate keyboard tests. `BUILD_ID=543739293a2d pnpm build` and
`node artifacts/VERIFY-380/verify.mjs` passed on the rebuilt candidate.
The verifier does not execute the browser suite.
