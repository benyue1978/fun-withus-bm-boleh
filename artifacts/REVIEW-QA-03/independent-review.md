# Independent review of REVIEW-QA-03 — #363

Frozen report revision `c02bc0fa60a8cc5d887b7ad7f0803f9b8474623d`. README SHA256 `72aac36322b712c77d681b459689caea3324a9d01d87355f4250258c8705bf65`. Candidate generated with `langFixDraft(process.cwd())`. JSON.stringify(pack) SHA256 reproduced as `d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc`. Source commit reported as 13be8b5cef9746e448b656c66e0a754375e96246.

## Finding disposition

Each decision uses the candidate prompt and model or accepted parts. Accepted findings go to the content author for correction and independent recheck of linked prompts, targets and hints.

| Finding | Decision | Reproduction and disposition |
|---|---|---|
| A01 l07-transfer-10 | Accept S3 | Count five pencils → Ada lima batang pen di dalam kotak. Pen is a different object. Replace pen with pensel. l07-step-6 counts six people and is unaffected. |
| A02 l09-transfer-4 | Accept S3 | Offer tea → Tetamu itu mahu teh asserts the guest wants tea. Use an offer such as Mahu teh? with appropriate address. |
| A03 l05-transfer-5 | Accept with revision S3 | Ask the guide to repeat the room number → Bolehkah cikgu mengulang nombor bilik itu? Cikgu addresses a teacher. Use an appropriate guide address, e.g. Bolehkah tuan mengulang nombor bilik itu? where appropriate. Anda alone does not identify the guide. |
| A04 l13-transfer-2 | Accept S3 | Ask which order is meant → Pesanan yang mana untuk awak? asks which is for you. Use Pesanan yang mana yang dimaksudkan? |
| A05 l15-transfer-11 | Accept S3 | Direct friend to shop selling envelopes → Kedai alat tulis itu di sebelah bank identifies stationery shop only. Specify Kedai yang menjual sampul surat itu di sebelah bank. |
| A06 l11-transfer-7 | Revise to S4 | Saya mahu separuh roti itu conveys half the bread; the loaf unit is implicit. For explicit half a loaf use Saya mahu separuh daripada sebuku roti itu. Ambiguity is contextual and the original is not categorically wrong. |
| A07 l10-transfer-8 / l10-step-4 | Revise to S4 | Boleh beri lebih nasi? and Saya mahu lebih sayur convey more food. Lebih banyak nasi/sayur is clearer in teaching material. Treat as fluency preference; preserve the target lebih and update parts and hints if changed. |
| A08 l04-step-4 / l04-step-5 / l04-transfer-9 | Accept with revision S3 | Matching contexts say Decline a question about needing a receipt, paired with tidak. Transfer repeats that context and models Tidak, saya tidak perlukan resit. The model answers the question correctly. Change context to Say you do not need a receipt or Answer no when asked if you need a receipt. Do not change the accepted polarity. |
| A09 l02-spark | Reject as defect, retain optional S4 suggestion | Siti … berkata bahawa dia gembira berkenalan follows introductions with other participants. The counterpart is recoverable from context. Adding dengan mereka is optional clarification. Direct dialogue would change narration and should not be required. |

## Independent controls

- l02-step-4: nama saya means my name, distinct from nama awak at step 5. Initial N and two-word hints match both, and the story introduces Amir and Siti. Clean for meaning.
- l05-step-2: tidak memahami negates memahami at step 1. Story contrasts understanding the first part with not understanding instructions. Clean for polarity and context.
- l07-step-6: Enam orang sedang menunggu tiket orders the supplied parts into a count of people; the story's ticket count concerns a different example. Clean for quantity.
- l10-step-7: Saya mahu kopi tanpa susu contrasts omission with step 6's dengan; story identifies tea without milk. Clean for the targeted distinction.

## Limits and routing

The report identifies genuine task/model mismatches, but A06–A07 overstate the severity of understandable wording and A09 overlooks the preceding social context. A08 needs prompt repair only. Generic hints can be weak instructional support without constituting an incorrect answer. Sampled controls do not establish exhaustive coverage. No independent qualified Malay-editor approval, rights clearance or learner validation is established.

[DBP PRPM pensel](https://prpm.dbp.gov.my/Cari1?d=73980&keyword=pensel) defines the graphite writing instrument, supporting A01. Other decisions rely on contextual reading; consult a qualified Malay editor for disputed idiom and register. Recheck changed objects independently before closing findings.
