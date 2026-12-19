# Independent recheck of REVIEW-QA-06

Reviewer B, independent of /root/blind_a and the LANG-FIX-01 author. Frozen report commit b84bcf9, source candidate commit 13be8b5cef9746e448b656c66e0a754375e96246. Issue #366. Recreated with `langFixDraft(process.cwd())` after `pnpm install --frozen-lockfile`. Pack version 1.3.1, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. SHA256 of JSON.stringify(pack) d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc, matching the frozen report.

## Finding dispositions

All IDs refer to b84bcf9:artifacts/REVIEW-QA-06/README.md. Accepted findings remain open for the content author. Suggested wording is subject to independent recheck after edits.

| Finding | Decision | Reproduction and disposition |
|---|---|---|
| QA06-A01 | Accept S3 | l45-transfer-2 says “Ada hujan di luar sejak pagi” without bag cover or the causal relation. “Saya bawa sarung beg kerana hujan sejak pagi” supplies both. |
| QA06-A02 | Accept S3 | l46-transfer-3 “Kita boleh berkumpul di dalam dewan” proposes gathering, without moving the festival. “Kita pindahkan acara itu ke dalam dewan” preserves the event. |
| QA06-A03 | Accept S4 | l47-transfer-5/6 “ambil rehat minum air” is an awkward calque. Use “Boleh kita berehat sebentar untuk minum air?” / “Mari kita berehat dan minum air dahulu.” The story repeats “mengambil rehat minum air”. Review l47-t03 in context, where “rehat minum air” can function as a noun phrase. |
| QA06-A04 | Accept S3, narrow | l48-transfer-1 asks about lost property but “Di mana saya boleh laporkan barang-barang hilang?” asks where to report it. “Saya mahu bertanya tentang barang yang hilang” matches. Reject the proposed blanket concern about l48-step-5: “boleh bantu” is valid conversational wording in a meaning-recognition task, though a full request would be useful. |
| QA06-A05 | Accept S3 | l50-step-1 asks how much luggage, while “bagasi” supplies no amount. “Saya ada dua beg” supplies an amount. Other steps similarly offer lexical cues. Clarify recognition prompts or change the task and answer together. Matching tasks may legitimately match cues, so review l58/l59 against each instruction rather than treating every fragment as wrong. |
| QA06-A06 | Accept S3 | l50-transfer-8 “Boleh semak tempahan atas nama Lina?” asks for verification. “Saya ingin mengesahkan tempahan atas nama Lina” expresses confirmation intent. |
| QA06-A07 | Accept S4 | l51-transfer-10 “Saya tersalah masuk ke bilik yang salah” repeats the error; “Saya tersalah masuk bilik tadi” is clearer. |
| QA06-A09 | Accept S3 | l55-step-7 “betul-betul begitu” is a fragment and lacks the visit. “Betulkah lawatan itu berlaku begitu?” supplies the event; alternatively ask for the phrase meaning. |
| QA06-A10 | Accept S3 | l55-transfer-1 “dengan awak” changes the traveller to the listener. “Siapa sebenarnya yang berjumpa dengan pengembara itu?” restores the referent. |
| QA06-A11 | Accept S4 | l58-spark “Rina berkata, saya pesan nasi untuk dua orang” needs direct-speech punctuation. Use “Rina berkata, ‘Saya pesan nasi untuk dua orang.’” Informal “saya pesan” suits the stall conversation. |
| QA06-A12 | Accept S4 | l59-step-2 “mencari” identifies the verb only. “Saya sedang mencari resit itu” supplies the utterance, or narrow the prompt to identifying the verb. |

## Independent clean-area checks

- l52-step-4 orders “Apa yang berlaku di stesen?” and l52-transfer-7 asks the same question. The story’s mother asks about the visit, making the past narrative context clear. The question is distinct from the declarative “Saya melihat burung di stesen” in step 7.
- l53-step-6 distinguishes “sejak” (starting point) from “selama” (duration). Transfer 11 “Saya menunggu sejak tengah hari” and 14 “Saya menunggu selama sejam” preserve that distinction. The story gives a twenty-minute duration before the bus arrives.
- l54-step-4/5 distinguish “selepas itu” from “akibatnya”. Transfer 9 “Kami terlepas bas. Akibatnya, kami tiba lewat” establishes a consequence. The story’s side-door opening likewise causes easier access.
- l45-step-7 “Apakah ramalan cuaca untuk esok?” asks about tomorrow, while story checks the forecast before departure. The question and time reference are intact.
- l51-step-6 matches the help desk and replacement cues; transfer 11 “Boleh saya minta tiket pengganti?” is a complete request. This is a counterexample to treating all short matching labels as faulty utterances.

## Additional observations

| ID | Severity | Evidence and recommendation |
|---|---|---|
| QA06-B01 | S3 | l46-step-6 “Ask someone to notify guests” → “maklumkan” omits guests, and l46-step-7 uses the same word. If full requests are intended use “Tolong maklumkan perubahan ini kepada tetamu”; otherwise phrase the prompt as identifying a word. The complete l46-transfer-13 already supplies the guest reference. |
| QA06-B02 | S3 | l47-step-5 “Ask for an appointment at reception” → “minta janji temu” is a colloquial fragment. For a service-desk request use “Boleh saya membuat janji temu?” or explicitly identify it as a phrase-meaning task. Story uses “mahu meminta janji temu”; register can be made consistent. |

## Boundaries and next action

No S1/S2 identified in this bounded recheck. Findings are open, including the added observations. Route confirmed defects to a separate content fix issue and independently recheck revised prompts, responses, hints, feedback and story occurrences. Generic feedback and lexical evidence links cannot demonstrate semantic accuracy. Original source texts and rights were not independently verified. No qualified Malay-editor approval, rights clearance or learner validation is claimed.
