# Independent oracle review — LANG-FIX-02-BUILD

Reviewer /root/blind_a. Reviewed author revision 1ae8fcc1161e34b1da19d4128d16661ade2fd7b0. Scope is the integrated internal candidate and its transformation, independent of the implementation. No qualified Malay-editor, rights or learner approval is claimed.

## Evidence and disposition

- Reconstructed all 66 A–E edits directly from the five manifests, checking each original string and entity ID. Compared the complete pack against this independently constructed expected content, with the explicit version and l55-t07 usage-note/evidence-claim updates. All match. Sources, rights records, editorial reviews, unchanged entities and IDs remain unchanged.
- Checked every content-version checksum against its actual entity or pack, and checked changed versus unchanged entity versions. Verified every highlight's body checksum, scalar-offset surface, target membership and unchanged identity. All pass.
- Compared projection, evaluator, gloss plan, reviewed projection, all historical and 19 fresh scoped gloss decisions, and source credits. Checked manifest file hashes. All pass. Credits retain baseline entries and rights while rebinding version and checksum.
- Exercised stale source metadata, stale preimages, forbidden paths, duplicate cross-proposal paths, NUL and unpaired surrogate inputs. All rejected without source mutation. Author's three focused tests passed.
- No S1–S3 finding in the checked scope. Internal candidate remains review-required. Public authorization, legal clearance, qualified fluency review and learner validation remain separate gates.

## Reproduction and limits

From the frozen checkout, run `node scripts/build-lang-fix-02.mjs --check` and `node --test tests/lang-fix-02-build.test.mjs`. Both passed locally. The independent oracle in /tmp/probe378.mjs and /tmp/check378.mjs was run with `node /tmp/check378.mjs artifacts/LANG-FIX-02-BUILD/candidate/pack.json`; it passed all checks above. The temporary probe is not a tracked artifact. It compares semantic records and bindings and uses existing projection/gloss APIs for consistency checks. It does not independently prove linguistic accuracy, legal rights, runtime migration, browser behavior or human accessibility. Full CI remains required.
