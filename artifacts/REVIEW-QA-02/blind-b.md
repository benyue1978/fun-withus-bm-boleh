# REVIEW-QA-02 — Blind review B

Role ID: blind-b (independent language and task-alignment review). Issue #362.
Input: sample.json SHA256 b9b81a90086cda72335b767c31928be1c914f47c68d443de0ecfccfe3d288c12
Source commit: 13be8b5cef9746e448b656c66e0a754375e96246

## Scope and controls

Read the sample independently. Reviewed all 12 stories, all 96 steps (including accepted ordering or matching responses, alternatives and hints), and the 160 supplied transfer models. The two recap lessons have no transfer entries in this sample. Judgments concern natural Malaysian Malay, English task intent and answer alignment. This is an agent review, without qualified Malay-editor approval, learner validation or rights clearance. Evidence IDs in the sample identify links only. Source texts and rights records were not supplied in the sample, so lexical support and rights cannot be independently established from these IDs.

## Lesson coverage

Each range below includes all eight steps, their hints and the story, plus the supplied transfers.

| Lesson / steps | Judgment and evidence |
|---|---|
| l01 step 1–8 | Clean control: step 2 accepts “jumpa lagi” for leave-taking; step 6 “terima kasih” matches thanking. Story’s evening greeting fits the setting. Initial-letter and word-count hints are useful but often give the answer away in binary choices. |
| l03 step 1–8 | Step 6 “orang ramai” conveys many people; hint initial R and two words conflict with sentence order. Story introduces people coherently. Transfer 10 answers a question with an assertion. |
| l14 step 1–8 | Step 4 cash is expressed as “wang tunai”; hint points to tunai, not sentence start. Steps 1, 2, 6, 8 have question wording with full stops. Restaurant story distinguishes bill and receipt. |
| l21 step 1–8 | Step 6 “Boleh kita menukar masa temu janji itu?” matches rescheduling; hints identify initial sentence words. Story’s Wednesday/Thursday change is clear. Transfer 16 requests confirmation from the friend instead of confirming the time. |
| l28 step 1–8 | Step 5 “Saya tidak pernah tidur di dapur” is grammatical but an unusual habit; story gives more natural “tidak pernah menyimpan semua nota dalam satu fail.” Frequency hints describe target expressions. Transfer 15 lacks the after-work detail. |
| l35 step 1–8 | Step 3 “Boleh saya tempah buku ini?” matches reservation in conversational Malay. Story separates delivery and collection. Step 6 and transfer 11 are awkward and ambiguous about the offer limit. |
| l38 step 1–8 | Step 7 “Berapakah tempoh syif ini?” asks duration. Story clearly distinguishes shifts and break. Transfer 10 asks who chooses the shift rather than who covers it. |
| l42 step 1–8 | Step 2 “Saya belum menyemak fail itu” matches not yet; story distinguishes completed and outstanding tasks. Step 7 is grammatical but learning outcomes are tangential to handover. |
| l49 step 1–8 | Step 4 names a meeting point naturally; story identifies the same place. Step 5–6 use “Apakah masa mula/tamat” understandable but less natural than “Pukul berapakah …” for clock times. |
| l56 step 1–8 | Matching 1–8 consistently connects discourse expressions to functions. Story uses awkward unmarked reported speech (“bertanya bagaimana pula dengan awak kepada seorang jiran”; “Boleh jelaskan …, tanyanya”). Transfer 3 has less idiomatic “bas boleh lewat”. |
| l57 step 1–8 | Matching 3 links “boleh” to permission and “perlahan-lahan” to speaking slowly; generic hints fit matching. Story’s “pendaftaran … di kedai kecil” is possible but needs contextual explanation. “beg-beg” is understandable plural; “beg” with quantity is often more natural. |
| l60 step 1–8 | Matching 4 links “dulu” to past habit and “akibatnya” to consequence; story’s room-number error supports consequence. “dulu” also means first/before, so context matters. Story “dengan kata lain” introduces a new instruction without a preceding equivalent statement. |

## Findings

Severity S1 critical, S2 major, S3 moderate, S4 minor. Findings are proposed for author disposition and independent recheck.

| ID | Severity | Object | Evidence, reason and suggested correction |
|---|---|---|---|
| BB-01 | S2 | l03-transfer-10 | “Ask who the person in a blue shirt is” → “Orang yang berbaju biru itu ketua kumpulan.” This answers the question. Model “Siapakah orang yang berbaju biru itu?” |
| BB-02 | S3 | l14-step-1, l14-step-2, l14-step-6, l14-step-8 | Accepted sentences end “ini.”, “bil.”, “resit.”, “semuanya.” despite asking questions. Replace terminal periods with question marks. |
| BB-03 | S3 | l21-transfer-16 | “Confirm the time … with a friend” → “Boleh awak mengesahkan masa mesyuarat itu?” asks the friend to confirm. Model “Jadi, kita jumpa pukul tiga, betul?” |
| BB-04 | S3 | l35-step-6, l35-transfer-11 | “membeli tidak lebih daripada dua buku” / “tawaran ini untuk tidak lebih daripada dua buku” obscure whether two is a maximum. Use “Adakah tawaran ini terhad kepada dua buku bagi setiap pelanggan?” if that is the intended limit. |
| BB-05 | S3 | l38-transfer-10 | “Ask who covers the afternoon” → “Siapa memilih kerja syif petang?” asks who chooses it. Use “Siapa yang bertugas pada syif petang?” |
| BB-06 | S4 | l28-transfer-15 | “Describe what you usually do after work” → “Biasanya saya pulang awal” omits after-work context. Use “Selepas kerja, biasanya saya pulang awal.” |
| BB-07 | S4 | l49-step-5, l49-step-6 | “Apakah masa mula acara itu?” / “Apakah masa tamat aktiviti itu?” are intelligible. For a clock-time question use “Pukul berapakah acara itu bermula?” / “Pukul berapakah aktiviti itu tamat?” and update target mapping accordingly. |
| BB-08 | S3 | l56-spark | “dia bertanya bagaimana pula dengan awak kepada seorang jiran” embeds a direct question without marking it. Use “Kemudian dia bertanya kepada seorang jiran, ‘Bagaimana pula dengan awak?’” Likewise mark “Boleh jelaskan …?” as direct speech. |
| BB-09 | S3 | l60-spark | “Saya berkata, dengan kata lain, kita perlu menyemak nombor …” introduces a recommendation without restating an earlier instruction. Add an initial equivalent instruction before the reformulation or use “Oleh itu” for the consequence. |

## Boundaries

No external source verification was performed. The review does not establish provenance, legal rights, native-editor approval or real learner outcomes. No S1 identified in the sampled material. Findings remain open pending author disposition and independent recheck.
