# Independent migration oracle review — LANG-FIX-02-MIGRATE

Reviewer /root/blind_a. Reviewed revision 0138f919ecc03bf047186d9347e226db2129c865, including the migration implementation at 0e35f8881bd128ec246428304618bd18c4438921. The later revision adds CI checks and lint-only changes to the script and tests.

## Findings and disposition

No S1–S3 finding in the checked scope. The independent oracle exercised 3,840 real-content step/phase/exit cases across 1.3.0 and 1.3.1. It independently compared source and destination target, prompt and interaction to determine credit, and compared complete steps to determine draft safety. It verified the first changed task is revisited, safe drafts are retained, unsafe drafts are cleared, submissions are not rewritten, and the resulting state resumes against the corrected evaluator.

Altered pack/puzzle/template/step identity, forged accepted response, altered submission reference, inconsistent phase and duplicate historical session cases were rejected. Journey checks for l01, l38 and l55 compared credit against independently computed task equality for both historical versions. Corrupt and duplicate sessions received no historical credit. The focused repository tests additionally cover mixed-version history, scheduling and conflict handling.

For both historical versions, a scheduled review retained its original checksum and due schedule, while mismatched target, prompt and missing or corrupt checkpoint were rejected. A portable export/import round trip preserved the file, repeated import was classified as duplicate, and a forked review chain was rejected. The registry generator checks the candidate manifest and all referenced hashes; its checked-in output matched. Public builds exclude the local migration registry.

## Reproduction and limitations

On the reviewed checkout, run `node scripts/lang-fix-02-compatibility.mjs --check`, `pnpm exec vitest run tests/lang-fix-02-migrate.test.ts tests/lang-fix-02-runtime.test.ts`, and `pnpm exec eslint scripts/lang-fix-02-compatibility.mjs tests/lang-fix-02-migrate.test.ts tests/lang-fix-02-runtime.test.ts`. All passed locally, with six Vitest tests. The independent temporary oracle also passed using Vite SSR and real pack data. It is not a tracked artifact.

The oracle checks domain behavior and recorded identities. It does not establish browser persistence under real interruption, human accessibility, public authorization, rights clearance or qualified Malay approval. Browser and full CI checks remain required.
