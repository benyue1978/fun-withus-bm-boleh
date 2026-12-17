# RUNTIME-01

Issue #236 depends on SCHEMA-01 (merged at 8db3e71). Runtime dispatch binds v1.2 and v1.3 independently. The portable v1.5 envelope permits both pack versions while older formats retain their restrictions. Existing progress remains bound to its original checksums. The legacy evaluator, attempt module and template components remain unchanged.

Verification on Node 24.21.0 and pnpm 12.9.1

- `pnpm typecheck` and `pnpm lint` passed.
- `pnpm unit` passed before the final portable-schema regression test was added. `pnpm exec vitest run tests/runtime-public.test.ts` passed with that test.
- `pnpm content-audit` and `pnpm build` passed. Build emitted a chunk-size warning.
- `pnpm browser-smoke` passed 154 tests before the legacy template components were restored and equivalent runtime copies introduced. Browser smoke covers existing synthetic paths; it does not establish public content release readiness.
- Synthetic v1.3 fixture binds 60 lessons. Focused tests cover version mismatch, invalid count, story unlock and portable progress. Independent migration, timing, journey, process and portability review remains required.
