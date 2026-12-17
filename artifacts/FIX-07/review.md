# FIX-07 independent review

Reviewer /root/game_synthesis_author reviewed `1b9fd054cd17b55ea75769e04c9857763b51c6ea` against issue #273. Internal bounded validation only.

| ID | Severity | Evidence and disposition |
| --- | --- | --- |
| FIX07-TRACE-01 | S2 | Open. `bounded-batch-v1.1.mjs` pins `trace.artifact` but never parses or compares its contents with the actor, scope, issue or content hash. The passing observed-batch fixture uses arbitrary `{synthetic: kind}` bytes. An unrelated handoff or review can therefore be presented as the observed artifact. Validate a defined author-handoff and review-report shape and their identity/scope/hash bindings, with reviewer verdict, lens and finding checks. Add swapped, stale and unrelated artifact tests. |

The trace envelope checks role, actor, issue, scope, content hash, distinct coordinator/actor identity and separate trace/artifact paths. It cannot establish that a model actually performed the recorded work. The v1.0 validator is unchanged and the CLI selects the legacy validator for v1.0. The v1.1 rights checks retain the legacy status, reference and permitted-use checks. Synthesis rejects nested synthesis and requires a validated daily batch and matching accepted receipt, including the reviewer trace hash for v1.1. Full public release and coordinator contracts remain separately versioned work.

The legacy and observed focused suites passed 8 tests, and targeted ESLint and diff whitespace checks passed. These tests do not resolve TRACE-01. No source changes were made.
