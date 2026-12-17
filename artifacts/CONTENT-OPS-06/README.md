# CONTENT-OPS-06 source catalog

Issue [#241](https://github.com/benyue1978/fun-withus-bm-boleh/issues/241) covers research for the 60-lesson public candidate. [catalog.json](catalog.json) is a portable research index. It contains no authored lessons. Domain tags are research buckets, not a complete syllabus or a claim of exhaustive coverage.

## Using the catalog

1. Find a claim by domain and kind, then follow its source and locator. TALPCo sentence IDs align the Malay and English files. Check the actual pair, as translations can diverge.
2. Separate lexical meaning, grammar and pragmatic use. Seek independent evidence for register, region and cultural assumptions. The narrative is elicited Malaysian speech from two speakers and cannot establish population-wide norms.
3. Check the rights scope before using any material. Eligible means the recorded license supports the bounded use subject to attribution and other terms. Preserve attribution, license link and changes with any adaptation. Exclude media and external assets. Unknown sources remain lookup-only and cannot enter a candidate pack without a documented decision.
4. Write original material and record claim-specific evidence and uncertainty. Refer unverified conversational choices to independent review. Qualified Malay-editor review, rights clearance and learner validation remain outstanding.

## Rights evidence

The Nomoto article explicitly identifies CC BY 4.0 on page 45. Its picture stimuli and supplementary materials are outside this catalog's permission assessment. TALPCo's repository explicitly identifies CC BY 4.0; this assessment covers the Malay text only. The license terms are at [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode). The catalog records the attribution for each.

DBP's official directory identifies PRPM as a language reference portal. No permission to reproduce entries was established. Wikibooks displays a share-alike footer, but page history, exact license version and exceptions require checking before any reuse. Neither is approved for inclusion. No unlicensed definitions or examples are reproduced here.

## Verification

From the repository root run:

```sh
node artifacts/CONTENT-OPS-06/check.mjs
node --test artifacts/CONTENT-OPS-06/check.test.mjs
```

Checks validate IDs, references, HTTPS links and recorded rights fields offline. They cannot verify live link availability, semantic support, legal rights or actual independent review. The independent content-source reviewer must check a sample and all rights claims against original terms at the exact revision. Author role is source catalog author; independent review remains pending.
