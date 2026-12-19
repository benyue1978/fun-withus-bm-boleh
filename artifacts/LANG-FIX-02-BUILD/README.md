# LANG-FIX-02-BUILD

Issue #378. This is an internal candidate, version 1.3.2. The manifest binds the exact A–E proposal files, #388 occurrence decisions, credit baseline, and generated output bytes. The checked-in candidate is reproducible from the repository inputs. Original artifacts remain unchanged.

## Reproduce

Run `pnpm install --frozen-lockfile`, then `node scripts/build-lang-fix-02.mjs --check`. This rebuilds in memory and checks the manifest and every candidate file. To inspect a fresh copy, run `node scripts/build-lang-fix-02.mjs /tmp/new-lang-fix-02` with a directory that does not already exist. Run `node --test tests/lang-fix-02-build.test.mjs` for the real-candidate and negative transition tests.

## Binding and scope

The builder checks each proposal against the same pinned LANG-FIX-01 source and checks their combined paths for collisions. It uses the A-only story helper for existing highlights, updates the l55-t07 usage note and proposed gloss claim while preserving component and historical evidence limits, and recalculates the versioned puzzle and pack checksums. The source and rights records remain unchanged.

The projection, evaluator, word challenges, practice sidecars and credit metadata bind to the new checksum. The reviewed projection adds only explicitly accepted occurrence highlights after checking their body and span hashes. The 19 revised-story decisions come from #388. Unchanged occurrences retain their historical FB-02 decisions only where both hashes match. The base projection remains available separately.

The structural audit passes. The candidate status remains blocked by the recorded editorial-review status (REVIEW-STATUS-001). This build does not grant editorial or rights approval, validate learners, activate a runtime candidate, or authorize public distribution. Source credits and license records retain their original scope. No production deployment is enabled.

## Review scope

Independent reviewers should check static content and version identities, relative dates and time language, story/lesson journey alignment, portable reconstruction and negative guards. The build does not change runtime navigation or release authorization. The tests exercise stale preimages, duplicate paths, unsafe paths, changed source claims and stale story bindings. Human language and rights gates remain separate.

## Author verification

Local `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build` and `pnpm browser-smoke` passed. Vitest reported 56 files and 214 tests, and browser smoke reported 217 passed. The default browser build and smoke tests exercise the existing runtime, with no activation of this candidate. The build emitted the existing large-chunk warning.

The focused build test passed 3 cases. The generated candidate has 476 planned occurrence decisions across 60 stories and 11 version records at 1.3.2. Its structural audit passed with no structural errors. The recorded editorial blocker remains open. Independent review and hosted CI are pending.
