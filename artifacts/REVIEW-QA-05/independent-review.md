# Independent recheck of REVIEW-QA-05

Reviewer /root/blind_a, independent of report author blind_b. Report frozen at e88682041629c496b50b835c2402f5f11685d277. Candidate source 13be8b5cef9746e448b656c66e0a754375e96246, generated with langFixDraft after pnpm install --frozen-lockfile. Pack 1.3.1, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. SHA256 of JSON.stringify(pack) d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc.

## Finding dispositions

- QA05-B01 accept S3. l31-step-3 and transfer-5 say “Saya mahu mencari baju yang lebih kecil,” assigning the search to the speaker. “Tolong carikan baju yang lebih kecil” requests the seller to search.
- QA05-B02 accept S3. l32-step-6/7 use “tawaran harga” for duration. “Tawaran harga ini sah hingga bila?” in transfer-13 demonstrates the missing time element. Replace the cue with “sah hingga bila” and adjust matching/hints.
- QA05-B03 accept S3. l34-transfer-4 “Pekerja itu sedang memeriksa barang-barang rosak” reports an inspection. “Beberapa barang yang saya terima rosak” reports arrival condition.
- QA05-B04 accept S3. l37-transfer-5 “Peperiksaan itu pada hari Isnin” answers the question. “Bilakah peperiksaan itu berlangsung?” asks it.
- QA05-B05 accept S3. l31-transfer-6 “Saya sedang mencari alat ganti itu” describes the speaker searching. “Tolong carikan alat ganti itu” requests help.
- QA05-B06 reject as a defect. l32-step-4 is a matching task and “lima puluh sen” correctly names the amount. “State a price” could be clarified to “Identify the amount fifty sen” as optional wording polish.
- QA05-B07 reject as a defect. l31-spark explicitly asks about the fitting room for customers buying clothes in the adjacent section and later visits that section. The detour is unusual but explained. A lamp-related detour is an optional editorial choice.
- QA05-B08 accept S4. l39-transfer-7 “Saya akan menelefon nanti” gives an indefinite future time. “Saya akan menelefon selepas mesyuarat” answers when more precisely.

## Additional findings

- QA05-R01 S3 — l32-transfer-5 “Harga dalam ringgit untuk kad ini ialah lima” omits the unit after lima and has awkward order. Use “Harga kad ini lima ringgit.”
- QA05-R02 S3 — l39-transfer-2 asks about a weekend study plan, but “Apakah rancangan belajar awak?” omits the weekend. Use “Apakah rancangan belajar awak hujung minggu ini?”

## Independent clean-area checks

- l30-step-3/8 distinguish lebih murah from paling murah. The story compares prices before selection. l30-transfer-1 “Beg merah itu lebih besar daripada beg hijau” preserves the comparative and both referents.
- l33-step-2/5 distinguish harga berpatutan from bersetuju dengan harga. The story asks for a reduction before agreeing. l33-transfer-1 “Boleh kurangkan harga ini sedikit?” is a natural spoken request in a market.
- l36-step-3/6 identify tugasan and tarikh akhir. The story checks duplicate names before deleting anything. l36-transfer-3 “Ini rakan kerja saya” introduces a colleague.
- l40-step-1/2 distinguish kerana and oleh itu. The story links a reason to a proposed action. l40-transfer-2 “Saya tidak hadir kerana saya kurang sihat” supplies a reason.
- l41-step-2/6 distinguish individual responsibility and punctuality. The story allocates tasks before checking progress. l41-transfer-3 “Kami masing-masing bertanggungjawab atas tugas sendiri” preserves distributive meaning.
- l44-step-4/5 distinguish declining from uncertainty. The story checks availability before accepting. l44-transfer-1 “Kami ingin menjemput awak ke jamuan itu” is an appropriate invitation to a familiar person.

## Disposition and limits

Accept the five S3 findings, the S4 refinement and two additional S3 findings for a separate fix issue. No S1/S2 found in the sampled recheck. Recheck corrected models, affected steps, hints and feedback after revision. Generic feedback is intelligible but offers limited specific guidance. Matching answers can legitimately be lexical fragments. This recheck reproduces all eight reported findings and samples six clean areas; it does not repeat the full audit. No original-source rights verification, qualified Malay-editor approval or learner validation is claimed.
