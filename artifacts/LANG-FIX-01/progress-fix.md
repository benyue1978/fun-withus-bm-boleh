# LF-R7 progress compatibility

LF-R7 remains open pending independent recheck. This change addresses the reported loss of visible progress and due reviews on the internal 1.3.0 to 1.3.1 transition.

The registry in `src/domain/lang-fix-compatibility.json` pins the source pack checksum `2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c` and target checksum `de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565`, plus each puzzle's old and new checksum, template and step IDs. Both pack identities and every puzzle binding are recomputed and checked against the actual artifacts in the targeted test. Review prompts are checked for exact equality across the projections. The bounded change plan preserves step IDs, target IDs and answer routes.

Original attempts, story opens, review events and checkpoints remain intact. The route credits old attempts and opens only with a matching source checkpoint. A compatible unfinished checkpoint supplies a draft in the target version, or advances from an accepted step. The next write creates a separately identified target checkpoint. Old and new checkpoint IDs retain the pinned pack and puzzle checksums, allowing the relationship to be reconstructed from the registry. Historical submissions are never relabeled. Due schedules retain their original prompt version and use the unchanged prompt only with a matching source checkpoint for its introduction. Practice errors retain the historical checksum when applied to an eligible historical schedule.

Verification covered `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm build`, targeted progress and practice tests, and a Chromium IndexedDB import, resume, save, review answer and practice-error export test repeated three times. The browser test uses synthetic progress, the actual historical and corrected content, and a separate local Vite server.

The compatibility policy applies only to the exact internal target checksum above. A separately authorized public pack with different bytes needs a separately reviewed and tested registry entry. No qualified Malay review, public rights clearance or launch approval is established by these tests. Browser coverage exercises the persistence boundary and helpers, with route status covered by unit tests.

## LF-R8 public candidate

LF-R8 remains open pending independent recheck. After the public authorization gate validates the finalized pack, the build derives a registry from the pinned historical PACK-04 source and the exact LANG-FIX-01 transformation. It compares all content except separately reviewed editorial and rights metadata, checks every content-version checksum, and compares all evaluator routes and review prompts. The public build injects only that candidate's hash and ID bindings. Unrecognized candidates and unconfigured runtimes have no compatibility mapping. The test configuration explicitly injects the internal mapping.

Synthetic public authorization tests cover a fresh candidate, a changed and rehashed puzzle, a forged version checksum, a relabeled version and an unconfigured runtime. A Chromium test builds the authorized synthetic public candidate, imports an old file, resumes a partial lesson, checks a completed eight-step lesson and answers an old due review. No real authorization or public launch is established.
