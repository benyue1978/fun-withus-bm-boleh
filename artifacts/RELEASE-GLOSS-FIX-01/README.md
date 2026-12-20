# RELEASE-GLOSS-FIX-01 · #437

This internal successor overlay changes the English gloss for pendek to “short” and baru sahaja to “had just”. It restores the two previously withheld occurrences and updates the shared pendek gloss at its other occurrence. The original candidate and core pack remain unchanged.

The builder applies a temporary target gloss overlay to the pinned core and projection, then regenerates the plan and applies the recorded decisions. The two corrected decisions and the related shared gloss decision are author proposals. Independent recheck remains pending. The original source revision fields retain the baseline review revision.

Run `node scripts/build-release-gloss-fix-01.mjs --check` and `node --test tests/release-gloss-fix-01.test.mjs` from the repository root. The manifest records input and output hashes. This overlay grants no public release approval.
