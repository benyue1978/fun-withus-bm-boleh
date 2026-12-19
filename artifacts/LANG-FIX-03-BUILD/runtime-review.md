# LANG-FIX-03 runtime integration review

Reviewer role: independent runtime integration reviewer (non-author). Issue #395.
Candidate manifest SHA-256 `c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e`.

## Reviewed revision

Working-tree tracked diff (`git diff --binary`) SHA-256 `6eb52b8051371740f4a7ff57c2fb3f1d0f6423df9b6ca6c839af83ad5fd957b6`. New browser test `tests/browser/contextual-matching-corrections.spec.ts` SHA-256 `cc9507ecf4720198bfab8942f2356b6b436ac87954b644c65ec1a58b0df3b001`. New build test SHA-256 `6832b4a1c814e0301ddb53efabf237c0cbfa72ed584ec4a58def9557b1ea6982`.

## Findings

- R03-01 (informational, verified). The local configuration and production-pack loader pin the same manifest and checksum. The loader verifies all allowlisted file hashes, clean projection and evaluator bindings before bundling. Vercel environment guards remain in place. No fallback to an earlier candidate was added.
- R03-02 (informational, verified). Existing progress and attempt validation code is unchanged. Current test fixtures bind to the new candidate; no progress migration was added. The REL-05 transition retains historical pins and updates only the current config pin. Source credits and beginner scaffolding update their candidate binding.
- R03-03 (informational, verified). The new browser test opens both archive lessons, checks corrected strings and completes matching steps while offline. It uses the local production preview on port 4189, covered by the browser-smoke discovery pattern. CI adds build and focused tests while retaining historical checks.
- R03-04 (informational, verified). Test and vector fixture changes point at the current candidate. The generated pack diff is limited to four matching texts and version metadata.

## Disposition and limitations

No blocking runtime integration findings identified from static review. Browser execution and hosted CI remain separate verification evidence. This review does not establish Malay fluency, rights clearance, learner validation or launch approval.

## Browser test recheck

Updated test SHA-256 `d2bba48022ad6332cc8a70e1048fdc6cd054f1e3b3e367391d96511926e9d593` supersedes the browser test hash above. The test now runs both lessons at 320, 390, 768 and 1440 pixels, verifies horizontal document overflow and enabled matching controls at both corrected steps, and optionally captures four representative screenshots via `LANG_FIX_03_CAPTURE=1`. Offline continuation remains covered. No blocking issue found in this static recheck. Screenshot capture and execution results require separate run evidence.
