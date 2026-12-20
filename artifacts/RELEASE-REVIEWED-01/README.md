# Release reviewed internal candidate

Issue #437 binds the independent successor review to three changed gloss occurrences and the L50 starting choice. The source candidate and its internal credits are preserved. Existing uncertain decisions remain uncertain. The reviewed projection is regenerated from the 1.3.6 core. The L50 rationale and choice hash remain in the pinned review evidence.

Run `node scripts/build-release-reviewed-01.mjs --check` and `node --test tests/release-reviewed-01.test.mjs` from the repository root. The builder verifies the pinned successor manifest and review, all declared input and file hashes, and exact span and choice hashes. Without `--check` it writes new files exclusively.

The support file remains separate at `content/learner-copy/lesson-support.release-successor-01.v1.json` with SHA-256 `5b695410e9166339335ec9812110cf5bd9570de61b2464ef4a3fe9df17dc9d5b`.

This is an internal candidate. Credits retain their original internal format and do not satisfy the public loader's reviewed-display requirements. Agent editorial decisions cover the recorded subjects. Public rights and release authorization remain absent. Learner testing is optional.
