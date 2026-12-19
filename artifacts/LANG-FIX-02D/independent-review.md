# LANG-FIX-02D independent review — #374

Reviewed frozen proposal `b003230096bb21a8686d567071901a8533a37de2`, file `content/overrides/lang-fix-02-d.json`. Base candidate generated with `langFixDraft` from source 13be8b5cef9746e448b656c66e0a754375e96246, checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. Compared with accepted REVIEW-QA-05 independent recheck.

## Disposition

**Request changes** before acceptance. Most model edits resolve the identified speech-act or reference mismatch. B02 changes the task away from the accepted duration finding.

| Preimage / finding | Decision | Evidence and required action |
|---|---|---|
| l31-step-3 items 2 and 1 / B01 | Accept with recheck | Saya mahu mencari + baju yang lebih + kecil. becomes Boleh tolong saya mencari baju yang lebih kecil? This asks the seller for help and retains mencari. Ordering IDs still form the accepted sentence. Hint M / one word refers to target mencari, not the first sentence word. Consider explicitly saying target word in hint. Check old rationale and punctuation on regeneration. |
| l31-transfer-5 / B01 | Accept | Same original speaker-search statement becomes Boleh tolong saya mencari baju yang lebih kecil? Seller request and target preserved. |
| l31-transfer-6 / B05 | Accept | Saya sedang mencari alat ganti itu becomes Boleh tolong saya mencari alat ganti itu? Correctly requests worker help. |
| l32-step-6 context-2 and l32-step-7 context-1 / B02 | Reject as complete fix, S3 remains | Both original contexts ask duration and match tawaran harga. Identify a price offer makes the lexical pairing plausible but removes the duration task explicitly accepted by QA05. The story asks sampai bila tawaran tersebut sah and l32-transfer-13 asks Tawaran harga ini sah hingga bila? Keep duration by changing the relevant expression to sah hingga bila / tempoh tawaran with matching target, hints and evidence, or obtain explicit scope disposition for removing it. Preserve the other pairs potongan harga and harga tetap. Recheck both accepted/rejected pair IDs, rationales and P/T hints if changed. |
| l34-transfer-4 / B03 | Accept | Inspection becomes Beberapa barang yang saya terima rosak, reporting received damaged items. Target is barang-barang rosak; revised sentence conveys the concept without exact plural form. If literal form is required, reconcile with target policy without redundant plurality. |
| l37-transfer-5 / B04 | Accept | Peperiksaan itu pada hari Isnin becomes Bilakah peperiksaan itu berlangsung? Asks when and retains peperiksaan. |
| l32-transfer-5 / R01 | Accept | Harga dalam ringgit untuk kad ini ialah lima becomes Harga kad ini lima ringgit. Unit follows amount. Target harga dalam ringgit is expressed semantically; check literal-form requirements if applicable. |
| l39-transfer-2 / R02 | Accept | Apakah rancangan belajar awak? gains hujung minggu ini, restoring the weekend and retaining rancangan. |

## Deferred boundaries

B06 remains correctly rejected as a defect: l32-step-4 matches lima puluh sen as an amount. B07 remains correctly rejected: l31-spark explicitly connects the fitting room to the adjacent clothing section and returns to the lamp counter. B08 is accepted S4 in the prior recheck. The proposal defers it without a fix. Nanti is indefinite and the prompt asks when; either supply a plausible time while retaining the taught nanti or record explicit acceptance of the open S4 before closing it. No independent recheck has occurred for these proposed edits.

## Source, story and rights

No story or gloss text is changed, so no new story span or reading-gloss offsets should be generated solely from these model edits. l31-spark already explains the fitting-room detour, and l32-spark contains the duration question. The target evidence for mencari is a candidate TALPCo occurrence, while tawaran harga and potongan harga have component-only harga evidence. Do not describe these as source verification of complete phrases or changed sentences. Existing source/rights and editorial statuses remain unchanged. No new clearance or qualified Malay approval is established. Check generated hashes and linked evidence after any final correction.

## Clean boundaries

l31-step-3's accepted ordering still uses all three IDs. l32-step-6's price-reduction pair and l32-step-7's fixed-price pair must remain distinct. l32-transfer-13 already asks duration; retain it. l31-spark and l32-spark remain unchanged. The unrelated QA05-B06/B07 boundaries above should not trigger broad rewrites. Recheck the actual corrected candidate and affected hints, answers, feedback and source bindings independently before acceptance.
