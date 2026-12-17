# HOST-02 follow-up findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| HOST-F1 | S3 | Review link pointed at an earlier revision | Update independent recheck reference in the review record |
| HOST-F2 | S2 | Identical application sources could produce the same cache identity for different approved content | Bind build ID to source fingerprint and learner asset metadata, test distinct projection digest |
| HOST-F3 | S2 | Empty base or CLI override could bypass the root-path condition | Check explicit environment value and resolved Vite base; exercise both in synthetic builds |

| HOST-F4 | S2 | PR #261 NODE_ENV=development disables PWA runtime checks | Reject nonproduction resolved Vite configurations and test the build |

Synthetic tests do not establish a public release.

## Independent recheck

Reviewer /root/game_synthesis_author reviewed `e8640f03ba84304651884e256d342e4eb570849e`. This follow-up supersedes the revision reference in the [earlier independent review](HOST-02-independent-review.md), which covered `9674837ecb6b0d1c5a8e229cb42ee000f3262a05`.

| ID | Severity | Independent disposition |
| --- | --- | --- |
| HOST-F1 | S3 | Resolved. This record identifies the current fix revision and links the prior review for history. |
| HOST-F2 | S2 | Resolved. The public build ID hashes the application fingerprint and learner metadata, including projection and evaluator digests. The distinct-digest test passes. |
| HOST-F3 | S2 | Resolved. The environment rejects an empty or non-root base and Vite configResolved rejects a non-root CLI override. Both synthetic build failures are tested. |

Ran `node --test tests/content-release/gate.test.mjs tests/public-release.test.mjs tests/public-release-build.test.mjs` with 6 passing tests. Synthetic builds verify offline file and service-worker manifest hashes. No public launch approval is inferred.

## HOST-F4 independent recheck

Reviewer /root/story_discovery_author inspected revision `521c57d0a695f431f8d8e0aa1ed7a9c5a5f93cfc`. HOST-F4 (S2) is resolved. The public-v1 build rejects a resolved nonproduction Vite runtime. The synthetic build test sets NODE_ENV to development and verifies the rejection message. `node --test tests/public-release-build.test.mjs` passed. This verifies the guard and synthetic build only.
