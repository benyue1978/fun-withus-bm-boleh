# #393 CI test review

Reviewer `adjudicator`. Exact code revision
`c00789d7768e6e326be576945d7c11387d6e4ecc`. Reviewed the two
changed test files and their production validation paths.

- **Local candidate / accepted.** The test uses the actual configured pin
  before mutating an isolated temporary root. It separately checks unsafe
  configuration, wrong hash, symlink escape, changed manifest bytes, changed
  artifact bytes and each hosted-environment marker. Expected errors identify
  the intended rejection stage. Temporary files and environment are restored.
- **Coordinator / accepted with coverage limitation.** The historical run
  fails closed on the changed pinned dependencies. The test confirms two
  actual mismatches and checks stale-artifact rejection for intake and final
  validation. Missing capability, wrong dependency revision and actor
  separation still have distinct assertions. The historical record can no
  longer reach the missing-dispatch check, so the previous empty-events
  assertion now demonstrates stale-artifact rejection only. A current valid
  synthetic run would be needed to independently exercise the missing-dispatch
  branch without altering historical evidence. No production gate was relaxed.

`node --test tests/local-assembled-pack.test.mjs tests/content-operations/coordinator.test.mjs tests/rel-05-config-transition.test.mjs`
passed 7 tests. This is a focused test review. Full hosted CI remains separate
evidence, and synthetic checks do not establish editorial or release approval.

## Final recheck

Code revision `79f43da0c6923f3a027882847a3502b15e16d961` replaces
the earlier coordinator test disposition. The final-stage event-count check
now runs before dependency hash verification, after contract, capability,
issue and dependency-count checks. Intake still validates dependencies without
requiring events. All event pins, actor separation, handoff, review and gate
checks remain required for a final run. A missing event list is rejected early
and cannot authorize a run.

The focused coordinator test now reaches `DISPATCH-EVIDENCE-MISSING`.
The separate historical test still checks stale dependencies on intake and on
the intact final record. `node --test tests/content-operations/coordinator.test.mjs`
passed 3/3. The previous local-candidate review remains applicable without
changes. No successful current non-fixture release is established by these tests.
