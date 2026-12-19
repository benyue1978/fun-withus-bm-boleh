# REVIEW-QA-05 — Independent semantic audit

Issue #365. Reviewer role: independent language/task reviewer B, distinct from LANG-FIX-01 author. Source revision 13be8b5cef9746e448b656c66e0a754375e96246. Candidate generated in memory with `langFixDraft(process.cwd())` from scripts/export-lang-fix-01.mjs after `pnpm install --frozen-lockfile`. Pack bm-boleh-public-candidate-v1, version 1.3.1, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. Dependency #353.

## Coverage and clean controls

Reviewed all 96 steps, including alternatives, accepted responses, hints and feedback, all 12 stories and 192 transfer models. Compared English instructions with Malay meaning, register and temporal context. Generic feedback is understandable but rarely explains a specific mistake. Initial-letter and word-count hints often reveal the answer in binary choices.

| Lesson | Evidence |
|---|---|
| l30 | Steps 1–8 compare size, price, quality and shape. “lebih murah” versus “paling murah” distinguishes comparative and superlative. Story contrasts basket sizes and prices before selection. |
| l31 | Steps 1–8 order requests and statements. “Di manakah bilik persalinan?” is natural formal questioning. Story distinguishes lamp counter and clothing section, though fitting-room detour is contrived. Step 3 and transfer 5 have agency issues. |
| l32 | Steps 1–8 match amounts and pricing expressions. “seratus” and “seribu” distinguish 100 and 1,000. Story separates ringgit and sen and the offer validity. Steps 6–7 cannot distinguish the duration question from price terminology clearly. |
| l33 | Steps 1–8 distinguish reasonable, excessive, final and lower prices. Story negotiates before agreeing. “bersetuju dengan harga” matches agreement; spoken “kurangkan harga” is plausible in dialogue. |
| l34 | Steps 1–8 distinguish exchange, refund, damage and receipt copy. Story tests a replacement before choosing an exchange. “Lampu gantian ini masih berfungsi” is understandable, although “masih” can imply continued operation. Transfer 4 changes the speech act. |
| l36 | Steps 1–8 cover workplace, colleague, task, meeting, email, deadline, help and completion. Story has Nabila check duplicate names before changing records. “Bilakah tarikh akhir laporan ini?” asks a deadline naturally. |
| l37 | Steps 1–8 distinguish class activities and exam vocabulary. Story checks a missing step before discussing answers. “membaca” and “menulis” correspond to reading and writing. Transfer 5 asserts the exam time instead of asking. |
| l39 | Steps 1–8 match plan, future, intention, later, urgency, period, readiness and hope. Story separates next month from next week and pending room confirmation. “akan” and “berniat” distinguish future and intention in context. |
| l40 | Steps 1–8 distinguish cause, consequence, purpose, importance, necessity, possibility and difficulty. Story uses “Oleh itu” after a reason and distinguishes assumptions from established information. |
| l41 | Steps 1–8 cover task responsibility, checking, updating, progress, punctuality, delay and support. “masing-masing bertanggungjawab” distributes responsibility. Story checks the current list before registration. |
| l43 | Steps 1–8 cover community event roles and participation. Story places the volunteer work after the event as well as before it. “mengambil bahagian” conveys participation. Step 3 uses “pesta” while the story describes a reading event. |
| l44 | Steps 1–8 distinguish inviting, accepting, declining, uncertainty and availability. Story changes Lina’s availability after checking with her sister. “Maaf sekali, saya tidak dapat hadir” is a polite decline. |

## Findings

S1 critical, S2 major, S3 moderate, S4 minor. Findings remain open for author disposition and independent recheck. Route confirmed defects to a separate fix issue.

| ID | Severity | Object | Evidence, impact and proposed correction |
|---|---|---|---|
| QA05-B01 | S3 | l31-step-3, l31-transfer-5 | “Tell a seller to look for a smaller shirt” → “Saya mahu mencari baju yang lebih kecil” makes the speaker search. Use “Tolong carikan baju yang lebih kecil.” |
| QA05-B02 | S3 | l32-step-6, l32-step-7 | “Ask how long an offer lasts” → “tawaran harga” names a price offer without duration. Use “hingga bila” or “tempoh tawaran” with a corresponding target and revise matching and hints. Story “sampai bila tawaran tersebut sah” demonstrates the intended meaning. |
| QA05-B03 | S3 | l34-transfer-4 | “Tell a worker several items arrived damaged” → “Pekerja itu sedang memeriksa barang-barang rosak” describes inspection. Use “Beberapa barang yang saya terima rosak.” |
| QA05-B04 | S3 | l37-transfer-5 | “Ask when the exam takes place” → “Peperiksaan itu pada hari Isnin” answers instead of asking. Use “Bilakah peperiksaan itu berlangsung?” |
| QA05-B05 | S3 | l31-transfer-6 | “Ask a worker to look for a spare part” → “Saya sedang mencari alat ganti itu” states the speaker is searching. Use “Tolong carikan alat ganti itu.” |
| QA05-B06 | S4 | l32-step-4 | “State a price of fifty sen” → “lima puluh sen” gives an amount rather than a complete statement. If sentence production is intended, use “Harganya lima puluh sen”; otherwise clarify “Identify fifty sen.” |
| QA05-B07 | S4 | l31-spark | The fitting-room detour interrupts a lamp search. The explanation that the clothing section is next door makes it possible, but the story would be more coherent with an explicit reason for the detour or a lamp-related replacement. |
| QA05-B08 | S4 | l39-transfer-7 | “Say when you will call later” → “Saya akan menelefon nanti” gives only an indefinite later time. Use “Saya akan menelefon selepas mesyuarat” if a specific time reference is expected. |

## Boundaries and disposition

No S1/S2 identified in this bounded review. No independent source-text or rights verification was performed. Evidence links identify recorded support and do not establish every contextual usage or legal permission. Structural checks do not establish semantic correctness. This review confers no qualified Malay-editor approval, rights clearance or learner validation. Recheck affected response variants, distractors, hints, feedback and transfer models after fixes.
