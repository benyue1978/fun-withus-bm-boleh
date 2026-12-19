# REVIEW-QA-04 — Independent semantic audit

Issue #364. Reviewer role: independent language/task reviewer B, distinct from LANG-FIX-01 author. Source revision 13be8b5cef9746e448b656c66e0a754375e96246. Candidate generated in memory with `langFixDraft(process.cwd())` from scripts/export-lang-fix-01.mjs. Pack bm-boleh-public-candidate-v1, version 1.3.1, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. Dependency #353.

## Coverage

Reviewed all 8 steps per lesson, accepted responses, alternatives, hints and feedback, story and all 16 transfer models per lesson. Checks concern meaning, task alignment, register and time references. Generic accept/reject feedback is understandable but rarely explains the specific error. Letter/count hints often reveal a binary answer. The following controls illustrate the judgments.

| Lesson | Evidence |
|---|---|
| l16 | Steps 1–8 cover directions and landmarks. Kiri/kanan and pintu masuk/keluar are distinct; story routes the group through the corridor. Transfer 3 locates the counter rather than its right side. |
| l17 | Steps 1–8 order transport expressions. “Mari kita berjalan kaki” is natural. Story distinguishes bus and train; transfer 15 answers a where-question without asking it. |
| l18 | Steps 1–8 match route, stop, transfer, arrival, departure, return, destination and direction. Story explains changing buses. “menukar bas” and “tiba” are distinct; bare forms alone do not express when/where. |
| l19 | Steps 1–8 distinguish half past, quarter past/to, noon/midnight and early/earliest. Story anchors half an hour between 7:30 and 8. Transfer 8 gives bus arrival rather than stating the clock time directly. |
| l20 | Steps 1–8 distinguish hari ini/esok and minggu/minggu-minggu. Story establishes relative dates and Sunday choice. Semalam can mean yesterday or last night; context matters. |
| l22 | Steps 1–8 distinguish rumah, bilik, dapur, bilik tidur, bilik mandi, pintu, tingkap and lantai. Story locates rooms; “Di mana bilik mandi?” is natural. Step 8 asks for a description but offers only the noun. |
| l23 | Steps 1–8 identify family terms. Story distinguishes parents and siblings. “Ini pasangan saya” is natural, with relationship context needed for spouse specifically. Transfer 12 answers instead of asking. |
| l24 | Steps 1–8 order descriptions; “lebih pendek daripada abangnya” and “lebih berusia daripada saya” express comparison. Story respects personal information. Step 7 has stray space before punctuation. |
| l25 | Steps 1–8 match possession expressions. “milik kami” excludes the addressee in normal usage; story provides ownership context. “saya punya” is conversational. |
| l26 | Steps 1–8 distinguish action forms, including membasuh/dibasuh and pakaian/berpakaian. Story orders morning actions. “Saya bekerja di pejabat” naturally answers a workplace prompt. |
| l27 | Steps 1–8 distinguish mula-mula, kemudian, sebelum, akhirnya, memulakan, berakhir, terus belajar and terlebih dahulu. Story gives an ordered chore sequence. “Saya mandi, kemudian saya bersarapan” is a clean control. |
| l29 | Steps 1–8 identify clothing and fit expressions. Story contrasts sizes and colours; “Ada saiz lain untuk baju ini?” matches a size availability question. Transfer 3 changes viewing to trying on. |

## Findings

S1 critical, S2 major, S3 moderate, S4 minor. All findings open for author disposition and independent recheck. Route confirmed defects to a separate fix issue.

| ID | Severity | Object | Evidence, impact, proposed correction |
|---|---|---|---|
| QA04-B01 | S3 | l16-transfer-3 | “Point to the right side of a counter” → “Kaunter di sebelah kanan pintu” locates the counter relative to the door. Use “Di sebelah kanan kaunter itu.” |
| QA04-B02 | S3 | l17-transfer-15 | “Ask which platform to use before boarding a train” → “Kereta api itu di platform dua” supplies a location. Use “Saya perlu ke platform mana?” |
| QA04-B03 | S3 | l22-step-8 | “Describe the floor in the hall” accepts only “lantai”. Change prompt to “Name the floor in the hall” or supply a description. |
| QA04-B04 | S3 | l23-transfer-12 | “Ask who is in the photo” → “Itu ibu bapa saya” answers instead of asking. Use “Siapa dalam gambar itu?” |
| QA04-B05 | S3 | l29-transfer-3 | “Ask to see a pair of shoes in the window” → “Boleh saya cuba sepasang kasut di tingkap itu?” requests trying them on. Use “Boleh saya lihat sepasang kasut di tingkap itu?” |
| QA04-B06 | S4 | l24-step-7 | “Rambutnya pendek .” has a space before the full stop. Remove the space. |
| QA04-B07 | S4 | l19-transfer-8 | “Tell a friend it is 7:45” → “Bas tiba kurang suku pukul lapan” adds a bus arrival. Use “Sekarang pukul kurang suku lapan” or the locally verified equivalent for 7:45. |

## Limits and disposition

No S1/S2 identified in this bounded review. No independent source-text or rights verification was performed. Evidence links identify recorded support and do not establish every contextual usage or legal permission. Structural audit in the draft generator does not establish semantic correctness. The report confers no qualified Malay-editor approval, rights clearance or learner validation. Review proposed fixes and affected hints, alternatives and model alignment before closing findings.
