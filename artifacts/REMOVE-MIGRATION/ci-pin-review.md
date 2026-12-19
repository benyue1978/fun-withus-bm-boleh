# Independent CI pin review

Reviewed code revision `c00789d7768e6e326be576945d7c11387d6e4ecc`. Reviewer `blind_a` did not author the REL-05 or coordinator changes. The local-assembled test was authored by this reviewer and is excluded from independent approval.

## Findings and disposition

- **CIP-01 · S4 · REL-05 pin handling accepted.** The five explicitly listed paths require both the historical ledger digest and the independently pinned current bytes. The original config is also checked against the historical digest. Other ledger paths retain the original working-tree check. With `--git`, historical revision bytes are checked for every revision-bearing pin. The player’s historical bytes are no longer reconstructed from current source. The current pin check alone does not prove a minimal semantic transition.
- **CIP-02 · S4 · coordinator test coverage narrowed.** The changed test confirms that changed pinned dependencies reject both intake and final validation with `STALE-ARTIFACT`. This is appropriate for the historical record. Capability, dependency revision and actor-separation checks remain exercised. The empty-events case now reaches the stale-artifact guard before dispatch validation, so it no longer demonstrates the dispatch-evidence check. A fresh independently pinned fixture would be needed to exercise that later branch.
- **CIP-03 · S4 · local candidate test.** The updated test exercises wrong pins, a symlink escape with a valid config, corrupted manifest and artifact bytes, and hosted markers. This is a description of the author's test and its execution, without independent approval of that file.

## Verification

`node --test tests/content-operations/coordinator.test.mjs tests/local-assembled-pack.test.mjs tests/rel-05-config-transition.test.mjs` passed 7 tests. `node scripts/verify-rel-05.mjs --guard` and `node scripts/verify-rel-05.mjs --git` passed. Source inspection and these local checks found no blocking issue in the reviewed scope. Historical content evidence remains blocked when stale.
