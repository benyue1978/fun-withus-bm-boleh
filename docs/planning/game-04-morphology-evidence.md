# Supplemental morphology practice

The source file is `content/morphology-practice.v1.json`. Its edition IDs and pack checksum bind it to the PACK-04 word-challenge registry. Each of the 15 editions has two optional examples linked to its lesson theme. The activity appears on the first step and has no effect on the existing scored response, progress, hints, or resume state. A learner can close it or continue the lesson at any time.

## Evidence and limitations

The source records link each form to a Dewan Bahasa dan Pustaka PRPM lookup and a reference for Malay morphology. The PRPM lookups include dictionary and corpus results. Some repeated forms appear as corpus search results rather than independent dictionary entries. The examples, Malay context sentences, and English glosses are original instructional selections. Their contextual suitability, roots, affix analyses, and Malay usage require qualified editorial verification. The abstract affix notation uses N and R for variants and does not imply that the visible spelling is a simple concatenation of the root and affix.

Nomoto and Soh, *Malay*, provides the discussion of whole reduplication and its varied interpretations. Quah, *Table 4.2: Classification of Native Malay Affixes*, provides the affix inventory. Source URLs are in the data. Repetition can express different meanings and the examples do not establish a universal plural rule.

The data is internal-review-pending. No dictionary definitions or example sentences are reproduced. The source links and the structural validator do not establish legal clearance or linguistic accuracy. Public use requires separate qualified Malay editorial and rights approval covering the exact supplemental data revision. The build gate must exclude the supplemental module when it is disabled.

## Build and release boundary

The local candidate validates the supplemental data against the exact word-challenge descriptors. The browser receives only learner-facing examples, themes and public reference links. Source IDs and review-status records remain in the repository. The optional activity resets on reload and never changes scored lesson progress.

Public authorization requires separate `morphology-editorial` and `morphology-rights` evidence, each bound to the SHA-256 of this data file and the release subject. The editorial record requires qualified Malay-editor status and the rights record requires public-distribution scope. The build fingerprint includes the file. These records are currently absent; no public approval is asserted.
