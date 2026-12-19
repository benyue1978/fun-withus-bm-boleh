# #379 independent migration review

Reviewed `0138f919ecc03bf047186d9347e226db2129c865` and its implementation parent `0e35f8881bd128ec246428304618bd18c4438921`. **Accept scoped migration** with the coverage limitation below.

## Findings and disposition

- Exact pack, puzzle, template and step identities are generated for 1.3.0 and 1.3.1 to 1.3.2. The generator verifies candidate artifact hashes and unchanged evaluator routes. Runtime rejects conflicting or unrecognized references. The local bundle requires the pinned manifest and rejects Vercel environments. Public mode does not inject the local compatibility map.
- Credit is limited to steps whose target, prompt and visible interaction agree, with accepted route identity checked. Changed tasks return to the earliest changed step at or before the checkpoint. Draft and hint retention additionally requires an unchanged full step and recognized draft. Historical records remain intact. This protects changed meaning even where answer IDs remain the same.
- Review schedules keep their original version, stage and due dates. Corrected prompt and model identities are checked against the generated mapping and a matching historical checkpoint. Practice errors retain the historical checksum. Existing high-water clock and optimistic persistence paths remain in use. Mixed historical versions are supported without rewriting prior records.
- Portable export/import retains the existing format. The focused tests exercise validation and import planning with mixed historical sessions and review events. Existing IndexedDB and offline browser tests cover persistence and recovery; the focused tests do not independently exercise a live cross-tab upgrade plus export/import while offline. This remains a useful browser regression scenario for follow-up. No live cross-tab migration result is claimed here.
- Revision 0138f91 adds explicit CI lint and registry regeneration checks. The candidate remains local and internally scoped. No qualified editorial, rights or learner approval is implied.

## Verification

`node scripts/lang-fix-02-compatibility.mjs --check`, focused Vitest migration/runtime tests (6/6), focused ESLint, `pnpm typecheck` and `git diff --check` passed. Full hosted CI remains required.
