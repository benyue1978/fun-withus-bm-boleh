# Independent CONTENT-02D review

Reviewed 6a66a606e6b9c42fed0b1b6327e0731842a930ea for issue #252. Reviewer /root/game_synthesis_author, content-review role. Run ID unavailable. Scope is bounded internal draft suitability. Qualified Malay approval, public rights clearance and learner validation remain outstanding.

## Findings

| ID | Severity | Evidence and disposition | Fix and independent recheck |
| --- | --- | --- | --- |
| D01 | S2 | L31 t08 teaches nombor yang betul, the correct number. Both models ask for the correct number, whereas the blueprint asks for “exactly” in specific requests. Correctness does not teach exactness. Open. | Pending author fix and recheck. |
| D02 | S2 | The L33 kurang/kurangkan and L34 barang/barang-barang comparisons are presented in prompts, but build-content-02d.mjs initializes grammarEvs and rootEvs to empty arrays. The pack links neither comparison to grammatical source evidence. L34 t02 also combines repetition and rosak with component evidence only. Open. | Bind appropriate grammar evidence with explicit contextual inference and recheck the relevant forms. |
| D03 | S2 | lexeme-evidence.json lists CC0 Wikidata senses for baju, kasut, cuba and buku, but the builder creates only the TALPCo source and rights record. No pack evidence link resolves these lexemes. The ledger's extra lemma support cannot be traced through the learner content graph or rights gate. Open. | Bind pinned lexeme sources and rights to the applicable target evidence, or remove the unbound claim and provide equivalent eligible sense evidence. Recheck graph and hashes. |
| D04 | S2 | L29 t03 berapa besar asks how big, while the clothing-shop size function calls for size. The model asks physical dimensions of a shirt or bag, which can differ from clothing size. Open. | Teach a supported clothing-size question and recheck both transfer contexts. |

## Five lenses

Static relationships: graph and exact draft challenge bindings pass. The source-locator verifier establishes corpus component occurrence, not whole-expression senses. D02 and D03 leave the claimed morphology and supplemental sense evidence unbound.

Temporal safety: stories use ordinary sequence, dates and prices without runtime timing changes. L32 price and currency contexts are original; the cash and number examples require independent language assessment.

Learner journey: typed choices, matching and ordering are structurally valid. D01 and D04 affect assessed functions. L35 t06's question uses a quantity limit, with original wording requiring review.

Production process: handoff identifies the author and dependencies and marks review pending. Its supplemental CC0 evidence is not bound to the pack, as D03 records. No qualified review or public rights clearance is asserted.

Portability: bounded build, clean projection and exact descriptor bindings pass. Descriptors must be rebound when assembling the pack. Supplemental source records must travel with the graph for portable traceability.

## Checks

Passed `node scripts/check-content-02d.mjs`, `node --test tests/content-02d.test.mjs` (3 tests), `node scripts/verify-content-02d-source.mjs /tmp/talpco-data_zsm.txt /tmp/talpco-data_eng.txt` and focused ESLint. These checks do not establish naturalness, source rights or semantic fit.

## Independent recheck of 9ca0533b7d3bc5565620b7a30e41ab11e370ecd3

D01 resolved for the internal draft. L31 t08 now asks the exact price using tepatnya in both transfer models. Hussin p. 519 attests tepat; the suffix and context remain original inferences.

D02 resolved for the bounded comparison. L33 t01 links the derived reduce verb to Roslan p. 193. L34 t02 links barang-barang to Aye section 9, which explicitly describes plurality and variety. Aye describes Singapore Bazaar Malay, so Malaysian usage remains unverified and requires qualified review.

D03 resolved. Pack sources, rights records and target evidence now bind the four pinned Wikidata lexemes for baju, kasut, cuba and buku. Tests verify source and rights links. The evidence supports lemma senses only.

D04 resolved. L29 t03 now asks clothing size with saiz in both transfer models. TALPCo 3190 uses saiznya in a trousers context, although its English alignment omits the size noun. Original request naturalness remains unverified.

The deterministic build, bounded check, five focused tests, pinned corpus verifier and focused ESLint passed. These checks do not establish qualified language approval or public rights clearance.
