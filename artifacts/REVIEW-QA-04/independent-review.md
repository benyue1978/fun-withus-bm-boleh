# Independent review of REVIEW-QA-04 — #364

Frozen revision `f4f112317dba02acd57037bc106ad298b507469f`. Frozen README SHA256 `dd541366955840dd32301175f90edd4dc329b1eca7cedfd223690d115311e5ee`. Working README SHA256 `360e217ff4c935e23d13a06b61341ddd3336868a34e284c56e0c75d32954be1c` includes a concurrent B07 wording correction. Frozen B07 proposed “Sekarang pukul kurang suku lapan”; prefer the revised order pending editorial review. Reproduced candidate with `langFixDraft(process.cwd())`, JSON.stringify(pack) SHA256 `d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc`. Content source revision reported as 13be8b5cef9746e448b656c66e0a754375e96246.

## Findings

| Finding | Decision | Evidence and route |
|---|---|---|
| B01 l16-transfer-3 | Accept with revision S3 | Kaunter di sebelah kanan pintu locates counter to right of door. Prompt points to right side of counter. Report's Di sebelah kanan kaunter itu means to the right of the counter, potentially outside it. Prefer Bahagian kanan kaunter itu when pointing at its right-hand portion, with a pointing phrase if needed. Clarify intended spatial relation. |
| B02 l17-transfer-15 | Accept S3 | Kereta api itu di platform dua states location; prompt asks which platform to use. Use Saya perlu ke platform mana? |
| B03 l22-step-8 | Accept S3 | Describe floor accepts lantai and rejects rumah. A noun identifies the object without describing it. Change prompt to name the floor or supply descriptive options; hint L and one word fit noun version. |
| B04 l23-transfer-12 | Accept S3 | Itu ibu bapa saya answers who is in photo. Siapa dalam gambar itu? asks as required. |
| B05 l29-transfer-3 | Accept S3 | Boleh saya cuba sepasang kasut di tingkap itu asks to try shoes on; prompt asks to see them. Use lihat and clarify displayed shoes if needed. |
| B06 l24-step-7 | Accept with revision S4 | Accepted ordered parts are Rambutnya / pendek / . . The source has a separate punctuation token, not a literal space inside a part. A space arises if parts are joined with spaces. Check rendering before classifying visible output; attach the period to pendek or handle punctuation in presentation. |
| B07 l19-transfer-8 | Accept S3 | Bas tiba kurang suku pukul lapan refers to bus arrival, while prompt asks to tell current time 7:45. This is a task mismatch, more than a minor wording issue. Use Sekarang pukul lapan kurang suku, subject to editorial verification. |

## Unreported controls

- l20-step-1: form hari ini, accepted today versus rejected tomorrow, hints H and two words. l20-transfer-1 says Janji temu itu hari ini, matching the appointment prompt. Story anchors today, yesterday and tomorrow against library closure and date selection. Clean for relative time in this context.
- l26-step-2: membasuh maps to wash, rejected be washed. l26-transfer-1 Saya bangun pada pukul enam answers when you wake. Story describes Haziq waking at six and washing his face. Clean for these meanings.
- l27-step-3: sebelum makan tengah hari maps to before lunch, rejected finally; hints S and four words match. l27-transfer-1 Mula-mula, saya membasuh muka introduces first task. Story uses sebelum makan tengah hari to locate cleaning before lunch. Clean for sequence.
- l24-step-7 punctuation is a presentation concern; comparison expressions in the lesson should be rechecked if affected by any edit.

## Scope and limitations

The report detects several genuine speech-act and reference mismatches. B01's proposed correction needs spatial clarification and B06 needs a rendering check. B07 warrants S3 because the model adds an unrelated bus and does not state the current time. The controls above are sampled and cannot establish exhaustive coverage. Generic feedback can limit diagnostic value without invalidating the accepted answers. No qualified Malay-editor approval, rights clearance or learner validation is established. No external source verification of the proposed time idiom was conclusive. Route accepted findings to the content author and independently recheck changed prompts, models, targets, hints and alternatives before closure.
