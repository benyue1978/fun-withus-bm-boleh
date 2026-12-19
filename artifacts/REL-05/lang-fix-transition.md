# REL-05 historical pin transitions

The original eligibility ledger and its SHA256SUMS remain unchanged. The original configuration bytes are preserved in `local-assembled-candidate.original.json` and match the ledger's SHA-256 `2590e3d1ba65cb454bc43729a11cafcb822e74b1f1939368938cae9a2d40cbcc`. The current configuration adds only the pinned LANG-FIX-01 overlay. Its SHA-256 is `72bd1e5189ef05115890e9659bfbe44466a3c534435b9ef510ced9250bad2b1b`.

The player now supplies the ordered step IDs to the checkpoint loader. The transition verifier reconstructs the original player bytes by reversing that single call-site change and checks the original ledger hash. The current player hash is `21cf061af5d66470bd6f36cefd22e0d0eeeee0f09f09555f266dbe853faff87b`. All other working-tree pins remain strict. The optional Git verification still checks the original revision's bytes against the original ledger.

The guard rebuilds the original pre-overlay projection and checks its recorded assets, then checks the current corrected candidate checksum and hosted guard. The transition tests reject modified baseline, config, overlay, player and ledger pins. Further edits require a separately reviewed transition.
