# Independent source catalog review

Reviewed revision `b900a7c7963242bd20494f20f4e1212b14001c1f`, Issue #241, CONTENT-OPS-06. Reviewer role: independent content-source reviewer. Reviewed catalog.json, README.md, check.mjs and check.test.mjs. This review does not constitute qualified Malay-editor approval, legal clearance or learner validation.

## Evidence

- Nomoto article PDF (https://tufs.repo.nii.ac.jp/record/1598/files/aall016003.pdf), p. 45 explicitly states CC BY 4.0 and identifies the SVO, modifier and voice descriptions. Pages 46–47 distinguish task phases and the selected narration. The paper describes six participants overall, with the selected third-person text from a pair. The catalog appropriately limits generalization.
- TALPCo repository (https://github.com/matbahasa/TALPCo) explicitly states CC BY 4.0, supplies 2018 attribution for Malay and English, and lists the Malay addressee annotations and separate 2019 annotation citation. Scope excludes external audio. CC legal terms (https://creativecommons.org/licenses/by/4.0/legalcode) require attribution and indication of modifications when sharing adaptations.
- Directly checked Malay and English corpus lines 1178 (father and teacher), 1305 (asking toilet location), 1320 (pen price), 1349 (school every day), 1408 (spicy Japanese food). All support the bounded descriptions. Sentence 1320 English specifies ballpoint pen where Malay says pen, illustrating the stated alignment caveat. Addressee annotations are contextual evidence, not a universal politeness ranking.
- DBP official directory (https://dbp.gov.my/direktori-sistem-aplikasi-tmk/) links PRPM. No reuse grant established by that directory. Lookup-only status is appropriate.
- Wikibooks lesson (https://en.wikibooks.org/wiki/Malay/Beginner/Lesson_1) displays Attribution-ShareAlike footer with additional terms possible. Unknown status and requirement to inspect history and exceptions before reuse are appropriately conservative.

## Portability and verification

The catalog carries source IDs, locators, limitations, rights scope, attribution and terms without relying on an agent runtime. README explains lookup and independent review boundaries. No lessons or learner projections are introduced. The local validator checks structure and recorded fields only. Ran `node artifacts/CONTENT-OPS-06/check.mjs` successfully and `node --test artifacts/CONTENT-OPS-06/check.test.mjs` with 6 passing tests.

## Findings

No blocking findings. Review is bounded to the listed sources and mappings. No legal or fluency certification is implied.
