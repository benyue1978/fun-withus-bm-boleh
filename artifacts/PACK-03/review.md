# PACK-03 independent review

The reviewer used the provisional PACK-01 label. Issue #281 was renumbered to avoid the existing production-bundle and local-candidate packets. The reviewed code revisions are unchanged.

Reviewed b7097df947a29191a4f73a6c958e2a9c433f913e by /root/game_synthesis_author, content-review role. Run ID unavailable. Internal candidate scope only.

## Findings

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| PACK-F1 | S2 | Ordering conversion retains word-form hints. In accepted L07 step 2, the hint says D and one word while the correct sentence is “Kami mahu dua tempat duduk bersebelahan.” L21 step 6 says M and two words for “Boleh kita menukar masa temu janji itu?” The converted ordering journey can misdirect learners. | Open. Rebuild both hints from the selected sentence and assert first letter and word count for every converted step. |
| PACK-F2 | S2 | The ordering converter can select the second transfer model when the first is too short or lacks the target, but always displays the first transfer context. The sentence and displayed situation may then describe different actions. | Open. Select a prompt/model pair together or reject the input. Add a regression for the fallback and context binding. |

## Five lenses

Language and sources: the tested L02 and L09 choices retain the authored forms and glosses. Converted sentence segmentation preserves the selected model. The L07/L21/L35/L49 examples need independent semantic review of naturalness and distractors. The conversion assigns neutral option labels while authored target registers remain unreviewed. No qualified approval is established.

Static graph: ordered batch pins, receipts, dependencies, source and rights namespacing, descriptor bindings, full candidate structure and audit are checked. Synthetic rejection and assembly tests pass. The candidate remains blocked on per-subject editorial review.

Temporal safety: this change does not alter runtime clocks. Existing edition metadata is retained. The generated ordering sentence and displayed situation must remain paired.

Learner journey: F1 and F2 affect hints and task context. The generated adaptation report records before/after checksums and requires independent semantic review. Interactive recovery and screen-reader behavior were not manually exercised in this code review.

Process and portability: the CLI takes coordinator pins and produces an internal candidate. It does not establish who performed a review or grant launch permission. The synthetic tests exercise two conversion patterns. Recheck actual adapted content and evidence after fixes.

## Verification

Passed `node --test tests/public-candidate-assembly.test.mjs` (2 tests). Inspected actual L02/L07/L09/L21/L35/L49 conversions using the normalizer against available draft packs. Full real-batch assembly awaits all accepted inputs. Findings remain open.

## Independent recheck of f1cff007744247291effe7cb9683aaf0dd312c8e

PACK-F1 verified. Ordering hints now use the selected sentence's first word and refer to the three segments. An independent check covered 32 available converted steps, including L07 and L21.

PACK-F2 verified. The converter selects the complete prompt/model record and uses its transfer context. The new fallback regression passed.

Passed the three assembly tests and focused ESLint. The full real-batch candidate remains subject to independent semantic review and public gates.
