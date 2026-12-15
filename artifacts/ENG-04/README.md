# ENG-04 — Portable puzzle attempts

Issue [#73](https://github.com/benyue1978/fun-withus-bm-boleh/issues/73). Implementation revision `3dca21f8e3f45f78d4847e8345312c9d10394c99`, based on main `0546409`. Accepted dependencies are ARC-03 `d347e20cfdf3d53803bf9c190b1d0baea0be5e14` and ENG-01 `0546409a4afa62989c6961a71f2480a9ca60bb34`.

## Boundary

`openAttemptContext` binds the evaluator and matching learner projection. The caller validates source schemas and pack integrity first. `initialAttempt`, `transitionAttempt`, and `resumeAttempt` operate on JSON data without storage, network, or UI. The caller injects submission IDs and UTC timestamps, persists record-attempt effects, and resolves feedback IDs against the pinned projection. An interrupted state requires the same content, puzzle, template and step references. An unavailable snapshot produces an explicit exit intent. The caller owns durable writes and deduplication across sessions.

Typed announcement and focus effects describe future renderer behavior. Browser tests inspect those intents, not actual screen-reader output. No learner screen or release gate is accepted here. Synthetic fixtures do not establish language accuracy, rights or learner validation.

## Verification

| Command | Observed result |
|---|---|
| `pnpm lint` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm unit` | Passed, Vitest 24 tests plus Node suite |
| `pnpm content-audit` | Passed |
| `pnpm build` | Passed |
| `pnpm browser-smoke` | Passed, 33 tests |

The [hash list](SHA256SUMS) pins source, tests and input fixtures. Run `shasum -a 256 -c artifacts/ENG-04/SHA256SUMS` from the repository root.

## Independent review

Independent game journey and portability reviewer /root reviewed `3dca21f` and raised ENG04-R1 (S2). Exit marked the state exited without preserving the phase, so resume returned a state that could not continue. Fix `78633aa8c9ffbfe0f741692974257fb82e0586f9` records the prior phase and restores it through the same snapshot validation, rejecting inconsistent exit snapshots. The regression covers hinted and rejected states and retry after recovery. /root independently rechecked that exact revision and returned PASS, closing ENG04-R1. The author did not perform the recheck.

All six verification commands above were rerun after the fix and passed. Browser smoke passed 33 tests.

## Integration with ENG-03

Merged main `7b357854` into this task branch. The backlog retains both ENG-03 and ENG-04, and their live backlog checksum references are refreshed. The integrated tree passed lint, typecheck, unit, content-audit, build and browser-smoke (34 tests). /root independently rechecked the integration record at `fd2fb97efcabeb298261b864bfc6c9b6fc982cfc` and returned PASS. Source and tests were unchanged from `9030182`, the ENG-03 row was preserved, and diff-check and ENG-04 hashes passed. Existing scoped ENG-04 review remains bound to `78633aa8c9ffbfe0f741692974257fb82e0586f9`.

The branch also merged main `23ca0589` to incorporate the accepted design packets. ENG-04 source, tests and hashes are unchanged. All six checks passed again, including 34 browser tests. This merge record awaits independent consistency recheck.
