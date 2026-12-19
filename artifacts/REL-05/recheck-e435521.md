# Independent recheck of e43552169d23fbb4d4ab096e00c343cf9950fe88

Issue #361. Reviewed the explicit historical configuration and player transitions and the CI lint changes. No blocking finding in the checked scope.

The original configuration at ledger revision 4bd6c64073d94cc97f0d80c7be7e2cb6fa554b78 is byte-identical to the archived original, SHA-256 2590e3d1ba65cb454bc43729a11cafcb822e74b1f1939368938cae9a2d40cbcc. The current configuration hashes to 72bd1e5189ef05115890e9659bfbe44466a3c534435b9ef510ced9250bad2b1b. The player hashes to 21cf061af5d66470bd6f36cefd22e0d0eeeee0f09f09555f266dbe853faff87b. The ledger and SHA256SUMS are unchanged in the fix.

The transition checks both pinned configuration byte hashes, the overlay hash and the exact added field. The player transition verifies the current hash and reconstructs the original hash by reversing the one call-site change. All other working pins remain strict, and --git checks the historical revision bytes. The guard checks historical runtime assets and the corrected candidate separately.

node scripts/verify-rel-05.mjs --git --guard passed. node --test tests/rel-05-config-transition.test.mjs passed 2/2, including changed original, current, overlay, ledger pin and extra player edits. pnpm lint passed. The additional CI ESLint command for the transition, verifier, test and synthetic authorization helper passed. This verifies local commands and pinned evidence; hosted CI must report its own result.
