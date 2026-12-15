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

Pending independent game journey and portability review. Review exact implementation revision above and record findings, evidence, disposition, fix revision and independent recheck here before merge.
