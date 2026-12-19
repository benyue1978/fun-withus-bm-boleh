# RIGHTS-03 independent review

Reviewed `a2debbde33306ddfc1e592fecd168942e5e0ece0` for #355 as `val_independent_review`. This is an evidence check and does not constitute legal clearance.

## Binding checks

The candidate, RIGHTS-02 observations and inventory SHA-256 values match README. Compared each usage.json source object, rights records and source-filtered evidence links against the candidate pack. All matched. There are eight source records across five URL groups, with 20 evidence links total. The README says nine source records. The zero-link b06 record is present. Correct the count in the README.

## Source checks

* [Nomoto PDF](https://tufs.repo.nii.ac.jp/record/1598/files/aall016003.pdf) downloaded directly with HTTP 200. Extracted opening pages explicitly state CC BY 4.0 and describe meN-/di- and reduplication. This supports the general grammar account used by b01/b02/b04, not every derived expression or its naturalness. Check exact constructions separately.
* [MJSSH publisher policy](https://www.msocialsciences.com/index.php/mjssh/copyright) confirms CC BY attribution and third-party permission conditions. UPM direct request timed out. The [indexed article PDF](https://psasir.upm.edu.my/id/eprint/125585/1/125585.pdf#page=1) displays a CC BY 4.0 notice and contains temu janji in hospital context. Indexed evidence is not direct retrieval. Confirm the cited page 6 locator against the actual page before relying on it.
* Ramli direct request failed DNS. [UiTM record](https://ir.uitm.edu.my/id/eprint/147466/) confirms authors and pages and uses tawar in its abstract for taste. The proceedings license and table-specific rights remain unverified directly. Do not extend the taste lookup to other senses without review.
* Asad direct request failed TLS hostname verification. [DBP journal page](https://jurnal.dbp.my/index.php/jurnalbahasa/en/article/view/4106) confirms copyright transfer and permission requirements for excerpts. Its abstract discusses garam, not masin. The claimed p. 211 salted-food locator and article-specific CC notice remain unverified here. Obtain a valid copy and confirm that passage and grant before treating it as evidence for masin.
* Shellabear [Commons record](https://commons.wikimedia.org/wiki/File:A_practical_Malay_grammar_(IA_practicalmalaygr00sheliala).pdf) is a US public-domain assertion. [MyIPO](https://www.myipo.gov.my/copyright-basic/?lang=en) describes Malaysian duration rules, including separate published-edition treatment. Neither establishes clearance in all distribution territories. Verify edition, scan and territorial status with qualified counsel.

## Findings and disposition

RIGHTS-REV-01, S3, open. README overcounts source records by one. Correct nine to eight. RIGHTS-REV-02, S3, open. The Asad passage and MJSSH page locator require direct or page-specific confirmation. Preserve the access limitations and avoid implying lexical proof from general source context.

The [CC BY 4.0 legal code](https://creativecommons.org/licenses/by/4.0/legalcode) supports attribution and change notices when sharing licensed material. The proposed [TALPCo](https://github.com/matbahasa/TALPCo) alternative remains a lead until a pinned sense, grant and attribution are checked. Original examples still need independent authorship and qualified review. No candidate status changes or public approval are established. #230 remains the qualified decision gate.

## Independent correction recheck

Reviewed fix `974fc15ec2d9f459a5a4b30c80e9a66a81b82d04`. RIGHTS-REV-01 is resolved by the README count of eight, independently confirmed against usage.json. RIGHTS-REV-02 is resolved as a documentation correction only. The README explicitly marks the MJSSH page 6 locator and Asad page 211 locator and article-specific grant unverified. Direct access and passage verification remain outstanding. No legal clearance or candidate evidence changes are implied.
