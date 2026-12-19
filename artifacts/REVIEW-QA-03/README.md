# REVIEW-QA-03 independent semantic audit

Issue #363, dependency LANG-FIX-01 #353. Reviewer role independent blind reviewer A, /root/blind_a. Source commit 13be8b5cef9746e448b656c66e0a754375e96246. Candidate generated using langFixDraft(process.cwd()) after pnpm install --frozen-lockfile. Pack bm-boleh-public-candidate-v1 version 1.3.1, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. SHA256 of JSON.stringify(draft.pack) d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc.

## Findings and proposed disposition

- QA03-A01 S3 — l07-transfer-10 asks to count five pencils, but “Ada lima batang pen di dalam kotak” counts pens. Replace pen with pensel. l07-step-6 remains a valid count of people.
- QA03-A02 S3 — l09-transfer-4 asks to offer tea to a guest; “Tetamu itu mahu teh” states that the guest wants tea. Use “Awak mahu teh?” or “Sila minum teh ini” depending on intended offer.
- QA03-A03 S3 — l05-transfer-5 asks a guide to repeat a room number, but “Bolehkah cikgu mengulang nombor bilik itu?” addresses a teacher. Use “Bolehkah anda mengulang nombor bilik itu?” or name the guide appropriately.
- QA03-A04 S3 — l13-transfer-2 asks which order is meant; “Pesanan yang mana untuk awak?” asks which order is for you. Use “Pesanan yang mana yang dimaksudkan?”
- QA03-A05 S3 — l15-transfer-11 directs a friend to a shop selling envelopes; “Kedai alat tulis itu di sebelah bank” gives a stationery shop location without identifying envelopes. Use “Kedai yang menjual sampul surat itu di sebelah bank.”
- QA03-A06 S3 — l11-transfer-7 “Saya mahu separuh roti itu” is ambiguous for half a loaf. Use “Saya mahu separuh daripada sebuku roti itu” if a loaf is intended.
- QA03-A07 S3 — l10-transfer-8 “Boleh beri lebih nasi?” is understandable conversationally, but “Boleh beri lebih banyak nasi?” is clearer for a learner. l10-step-4 “Saya mahu lebih sayur” can likewise use “lebih banyak sayur”.
- QA03-A08 S3 — l04-step-4 and l04-step-5 use “Decline a question about needing a receipt.” A question is answered; the intended refusal concerns the receipt. Use “Say you do not need a receipt.” l04-transfer-9 has the same issue.
- QA03-A09 S4 — l02-spark “dia gembira berkenalan” leaves the counterpart implicit. Consider “dia gembira dapat berkenalan dengan mereka” or direct dialogue “Seronok berkenalan dengan awak.” Avoid prescribing one greeting as the only natural form.

Route confirmed defects to a separate fix issue. Authors should revise affected prompts/models and an independent reviewer should recheck. No S1/S2 identified in this bounded review. S3/S4 remain open for disposition.

## Coverage

Each row below covers the accepted response, prompt and hints. All 16 transfer context/model pairs per lesson and the story were read. Generic feedback is shared across steps and gives limited diagnostic detail. Rejected choices were checked where present.

### l02
Clean control: saya versus awak distinguishes speaker and addressee; story “Nama saya Amir. Awak boleh guna pen ini dahulu” preserves roles. Casual peer address fits; formal contexts may call for different address.
- l02-step-1 — saya | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l02-step-2 — awak | Perhatikan huruf pertama: A. / Bentuk yang dicari mempunyai 1 perkataan.
- l02-step-3 — nama | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 1 perkataan.
- l02-step-4 — nama saya | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 2 perkataan.
- l02-step-5 — nama awak | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 2 perkataan.
- l02-step-6 — dari | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 1 perkataan.
- l02-step-7 — negara | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 1 perkataan.
- l02-step-8 — seronok berjumpa | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l02-spark and l02-transfer-1–16 reviewed.

### l04
Clean control: boleh requests permission, ya affirms, tidak declines. Story distinguishes borrowing a pen from requesting a room booking. Bare sila/tolong are lexical cues, with fuller models in transfers.
- l04-step-1 — Invite a visitor to sit at the library desk. → sila / Ask a librarian to lift a box of books. → tolong | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l04-step-2 — Ask a librarian to lift a box of books. → tolong / Ask permission to borrow a pen. → boleh | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 1 perkataan.
- l04-step-3 — Ask permission to borrow a pen. → boleh / Confirm that you have a library card. → ya | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l04-step-4 — Confirm that you have a library card. → ya / Decline a question about needing a receipt. → tidak | Perhatikan huruf pertama: Y. / Bentuk yang dicari mempunyai 1 perkataan.
- l04-step-5 — Decline a question about needing a receipt. → tidak / Ask a library visitor to wait briefly. → tunggu sekejap | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 1 perkataan.
- l04-step-6 — Ask a library visitor to wait briefly. → tunggu sekejap / Apologise for interrupting a library visitor. → minta maaf | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 2 perkataan.
- l04-step-7 — Apologise for interrupting a library visitor. → minta maaf / Confirm you will check a library booking. → sudah tentu | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 2 perkataan.
- l04-step-8 — Confirm you will check a library booking. → sudah tentu / Invite a visitor to sit at the library desk. → sila | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l04-spark and l04-transfer-1–16 reviewed.

### l05
Clean control: memahami versus tidak memahami marks polarity; story “Dia faham bahagian pertama, tetapi tidak faham arahan…” makes the contrast explicit. Repetition and slow delivery are distinct requests.
- l05-step-1 — memahami / understand | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-2 — tidak memahami / do not understand | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 2 perkataan.
- l05-step-3 — mengulang / repeat | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-4 — perlahan-lahan / slowly | Perhatikan huruf pertama: P. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-5 — apa / what | Perhatikan huruf pertama: A. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-6 — maksud / meaning | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-7 — lagi / again | Perhatikan huruf pertama: L. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-step-8 — betul / correct | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l05-spark and l05-transfer-1–16 reviewed.

### l06
Clean control: ini/itu distinguish the pointed-to book and distant bag in models. Story supplies physical pointing context. Reduplicated nouns express plurality; number words or context can also mark it.
- l06-step-1 — ini / this | Perhatikan huruf pertama: I. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-2 — itu / that | Perhatikan huruf pertama: I. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-3 — buku-buku / books | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-4 — pen-pen / pens | Perhatikan huruf pertama: P. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-5 — beg-beg / bags | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-6 — kerusi-kerusi / chairs | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-7 — meja-meja / tables | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-step-8 — benda-benda / things | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l06-spark and l06-transfer-1–16 reviewed.

### l07
Clean control: satu tiket versus dua tempat duduk correctly changes quantity. Story counts two siblings plus Amir as three tickets. Review pencil/pen discrepancy below.
- l07-step-1 — Saya mahu satu tiket. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-2 — Kami mahu dua tempat duduk bersebelahan. | Ayat bermula dengan perkataan Kami. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-3 — Ada tiga tiket di sini. | Ayat bermula dengan perkataan Ada. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-4 — Ada empat kerusi di meja itu. | Ayat bermula dengan perkataan Ada. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-5 — Kami mahu lima tiket. | Ayat bermula dengan perkataan Kami. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-6 — Enam orang sedang menunggu tiket. | Ayat bermula dengan perkataan Enam. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-7 — Saya mahu tujuh tiket untuk kelas. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-step-8 — Ada lapan tiket dalam timbunan ini. | Ayat bermula dengan perkataan Ada. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l07-spark and l07-transfer-1–16 reviewed.

### l08
Clean control: nasi is cooked rice and roti bread; story uses nasi with fish. Food nouns in models align with the specified dishes in most contexts.
- l08-step-1 — nasi | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-2 — daging | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-3 — roti | Perhatikan huruf pertama: R. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-4 — sayur | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-5 — buah | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-6 — telur | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-7 — ikan | Perhatikan huruf pertama: I. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-step-8 — ayam | Perhatikan huruf pertama: A. / Bentuk yang dicari mempunyai 1 perkataan.
- l08-spark and l08-transfer-1–16 reviewed.

### l09
Clean control: cawan and gelas distinguish cup and glass; story places tea in a cup and water in a glass. Offer model issue below.
- l09-step-1 — air | Perhatikan huruf pertama: A. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-2 — teh | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-3 — kopi | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-4 — susu | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-5 — sejuk | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-6 — panas | Perhatikan huruf pertama: P. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-7 — cawan | Perhatikan huruf pertama: C. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-step-8 — gelas | Perhatikan huruf pertama: G. / Bentuk yang dicari mempunyai 1 perkataan.
- l09-spark and l09-transfer-1–16 reviewed.

### l10
Clean control: dengan and tanpa distinguish additions and omissions. Story places sauce separately and identifies tea without milk. Casual pesan and bawa pulang suit the food counter setting.
- l10-step-1 — Saya ingin makan nasi. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l10-step-2 — Saya pesan nasi. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l10-step-3 — Saya mahu satu hidangan nasi. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l10-step-4 — Saya mahu lebih sayur. | Perhatikan huruf pertama ungkapan sasaran: L. / Ungkapan sasaran mempunyai 1 perkataan.
- l10-step-5 — Saya mahu makanan yang kurang pedas. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 1 perkataan.
- l10-step-6 — Saya pesan nasi dengan ikan. | Perhatikan huruf pertama ungkapan sasaran: D. / Ungkapan sasaran mempunyai 1 perkataan.
- l10-step-7 — Saya mahu kopi tanpa susu. | Perhatikan huruf pertama ungkapan sasaran: T. / Ungkapan sasaran mempunyai 1 perkataan.
- l10-step-8 — Saya mahu bawa pulang makanan ini. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 2 perkataan.
- l10-spark and l10-transfer-1–16 reviewed.

### l11
Clean control: kilogram measures weight; helai daun and batang serai use appropriate classifiers. Story uses one kilogram of fish and counts oranges. Check half-loaf wording in transfer.
- l11-step-1 — At a produce stall, ask for nine oranges. → sembilan / At a stall, request ten eggs. → sepuluh | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-2 — At a stall, request ten eggs. → sepuluh / At a market, request twenty eggs. → dua puluh | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-3 — At a market, request twenty eggs. → dua puluh / At a stall, request half a loaf. → separuh | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 2 perkataan.
- l11-step-4 — At a stall, request half a loaf. → separuh / At a market, request a kilogram of fish. → kilogram | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-5 — At a market, request a kilogram of fish. → kilogram / At a market, count three leaves. → helai | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-6 — At a market, count three leaves. → helai / At a market, count three stalks of lemongrass. → batang | Perhatikan huruf pertama: H. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-7 — At a market, count three stalks of lemongrass. → batang / At a stall, count three slices of bread. → keping | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-step-8 — At a stall, count three slices of bread. → keping / At a produce stall, ask for nine oranges. → sembilan | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l11-spark and l11-transfer-1–16 reviewed.

### l12
Clean control: lebih suka X daripada Y expresses preference; masin and tawar contrast salty and bland. Story uses different preferences without treating them as universal.
- l12-step-1 — menyukai / like a particular thing | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l12-step-2 — tidak menyukai / do not like | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 2 perkataan.
- l12-step-3 — lebih suka / prefer | Perhatikan huruf pertama: L. / Bentuk yang dicari mempunyai 2 perkataan.
- l12-step-4 — manis / sweet | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l12-step-5 — masin / salty | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l12-step-6 — pedas / spicy | Perhatikan huruf pertama: P. / Bentuk yang dicari mempunyai 1 perkataan.
- l12-step-7 — tawar / bland | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 1 perkataan.
- l12-step-8 — paling suka / like best | Perhatikan huruf pertama: P. / Bentuk yang dicari mempunyai 2 perkataan.
- l12-spark and l12-transfer-1–16 reviewed.

### l13
Clean control: mengesahkan confirms a number, menggantikan replaces a slip. Story checks order numbers before handing over food; past/present reference is contextual.
- l13-step-1 — yang mana / which one | Perhatikan huruf pertama: Y. / Bentuk yang dicari mempunyai 2 perkataan.
- l13-step-2 — berapa / how much or how many | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-3 — banyak / many or much | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-4 — nombor-nombor / numbers | Perhatikan huruf pertama: N. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-5 — barang-barang / items | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-6 — menggantikan / replace | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-7 — mengesahkan / confirm | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-step-8 — menukar / change or exchange | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l13-spark and l13-transfer-1–16 reviewed.

### l15
Clean control: di sini/di sana and dekat/jauh distinguish locations; story supplies map and physical landmarks. Di is separated in locative forms.
- l15-step-1 — di mana | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 2 perkataan.
- l15-step-2 — di sini | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 2 perkataan.
- l15-step-3 — di sana | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 2 perkataan.
- l15-step-4 — dekat | Perhatikan huruf pertama: D. / Bentuk yang dicari mempunyai 1 perkataan.
- l15-step-5 — jauh | Perhatikan huruf pertama: J. / Bentuk yang dicari mempunyai 1 perkataan.
- l15-step-6 — kedai | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l15-step-7 — stesen | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 1 perkataan.
- l15-step-8 — klinik | Perhatikan huruf pertama: K. / Bentuk yang dicari mempunyai 1 perkataan.
- l15-spark and l15-transfer-1–16 reviewed.

## Limits and provenance

Review of candidate language in context, including temporal cues and register; story events are fictional. Lexical evidence links identify candidate senses, not proof of contextual correctness. Source and rights records were not independently cleared against original publications. Structural audit in langFixDraft does not establish semantic truth, fluency, legal rights, or actual learner performance. No qualified Malay-editor approval, rights clearance, or learner validation is claimed. Internal candidate only.
