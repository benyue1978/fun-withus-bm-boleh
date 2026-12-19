# Independent semantic review — LANG-FIX-02-GLOSS

Reviewer /root/blind_a, independent of the occurrence reviewer and plan author. Reviewed frozen ca6b58ee8feae076636277017cdace72f5a5e39e (including 8f0459b167436ae917eda27f1fe2a1a15beea936). Decisions file SHA256 f5c1184cadf4f82ca5c45da241a5c59dfcaa40f7802521fd6386cfe6db0d0a9d. The recorded source revision bcfa3ee273e20df02c0e9fb92662430d25dfc447 is the input tree, and source commit 13be8b5cef9746e448b656c66e0a754375e96246 identifies LANG-FIX-01. Reviewed all 19 decisions against the complete corrected stories in decisions.json and their target glosses. These are provisional contextual readings.

## Per-occurrence decisions

| ID | Verdict | Context evidence and limits |
|---|---|---|
| l56-spark-gloss-192 | Accept | “Berdasarkan pengalaman saya, perjalanan lebih lancar…” grounds Mei’s travel advice in her own experience. “In my experience” is a natural contextual rendering. |
| l56-spark-gloss-347 | Accept | “Bagaimana pula dengan awak?” follows Mei addressing the neighbour. “What about you” turns the question to the interlocutor. Awak fits this conversational setting. |
| l56-spark-gloss-896 | Accept | “Boleh jelaskan bagaimana peserta akan pulang selepas pertemuan?” asks for an explanation of the return journey. “Could you explain” captures the request; boleh alone can also express ability or permission. |
| l57-spark-gloss-230 | Accept | “ruang yang boleh digunakan” means spaces that can be used. The passive context supports can/may, not a request addressed to a visitor. |
| l57-spark-gloss-339 | Accept | “sama ada dia boleh membawa rakannya” is an indirect question about permission to bring a friend. The visitor asks, and boleh conveys may. |
| l57-spark-gloss-367 | Accept | “pada minggu depan” locates the proposed visit next week. It is relative to the conversation, with no fixed date asserted. |
| l57-spark-gloss-428 | Accept | “pendaftaran dibuat di kedai kecil sebelah dewan” identifies a small shop as the registration location. Kedai means shop here. The unusual venue is explicit in the fictional story. |
| l57-spark-gloss-490 | Accept | “Dia bercakap perlahan-lahan sambil menunjukkan pintu masuk” describes Nadia speaking slowly. The reduplicated adverb fits the manner of speaking. |
| l57-spark-gloss-524 | Accept | “menunjukkan pintu masuk pada peta” identifies the entrance on a map. The phrase refers to the entrance, not the whole building. |
| l57-spark-gloss-676 | Accept | Nadia asks them to “menyimpan beg-beg di situ” after indicating the shelf. The plural is appropriate for the visitors’ bags. |
| l57-spark-gloss-1175 | Accept | “jadual aktiviti minggu depan” refers to next week’s activities. This second occurrence has its own schedule context and binding. |
| l60-spark-gloss-105 | Accept with limit | “Dia tiba lewat kerana perlu menukar kereta di stesen sebelumnya” describes a friend arriving late. Lewat is temporal. The vehicle type is not established; the rationale’s broad “changing vehicles” avoids inferring a train or car. |
| l60-spark-gloss-199 | Accept | “Saya mencadangkan supaya kami bertemu lebih awal pada hari berikutnya” proposes an earlier meeting on the following day. Earlier is relative to the proposed schedule, not a completed meeting. |
| l60-spark-gloss-280 | Accept | “Dulu kami selalu merancang perjalanan melalui panggilan telefon, tetapi kali ini…” contrasts the former habit with the present case. Formerly fits. |
| l60-spark-gloss-448 | Accept gloss, revise rationale S4 | “Seorang ahli kumpulan tersalah membaca nombor bilik. Akibatnya, dia menunggu…” links a misreading to a consequence. As a result fits. The rationale says “wrong room number” and should say “misreading the room number” to avoid implying the number itself was wrong. |
| l60-spark-gloss-563 | Accept | “Dengan kata lain” introduces a restatement of checking the card’s room number before going upstairs. The second sentence adds practical detail while preserving the restatement. |
| l60-spark-gloss-726 | Accept contextually, S4 gloss caveat | “Saya kurang bersetuju dengan masa itu kerana…” conveys mitigated disagreement about the proposed time. “I disagree politely” describes the pragmatic use here; politeness is not an inherent meaning of kurang bersetuju. Consider “I do not entirely agree” in a future target-gloss review. |
| l60-spark-gloss-888 | Accept gloss, revise rationale S4 | “memilih masa yang membolehkan semua orang mengambil bagasi dahulu” refers to collecting luggage first. Luggage fits bagasi. The rationale implies completed collection; the group is choosing a time to allow it. |
| l60-spark-gloss-1134 | Accept | “sukar untuk menentukan tempat berkumpul kerana dua stesen mempunyai nama yang hampir sama” describes difficulty choosing a meeting point. Difficult fits the predicative use. |

## Findings and disposition

G388-R01 S4 and G388-R02 S4 concern rationale precision for l60-448 and l60-888 respectively. G388-R03 S4 records the pragmatic caveat for l60-726. The gloss decisions remain contextually supportable. Route rationale polish and any future target gloss change to the content author for independent recheck. No S1–S3 semantic blocker identified in these 19 occurrences.

## Evidence and limits

The recorded evidence and rights IDs resolve to eligible records in the draft for these decisions. This verifies recorded links and statuses only. Lexical component evidence does not establish every contextual phrase, legal permission or qualified approval. No source-text rights clearance, qualified Malay-editor approval, or learner validation was performed. Historical FB-02 decisions remain bound to their original hashes. The deterministic check does not independently establish semantic truth.

## Reproduction

From the frozen checkout run `pnpm install --frozen-lockfile`, `node scripts/review-lang-fix-02-gloss.mjs --check`, and `node --test tests/lang-fix-02-gloss.test.mjs`. The check passed and both Node tests passed locally. The latter exercises stale, missing and altered decision records. The review above additionally compares the surface and gloss to the full story context, including the temporal and referential caveats.
