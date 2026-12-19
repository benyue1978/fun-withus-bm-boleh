# Independent blind review A — #362

Role: independent blind reviewer A (agent /root/blind_a). Source commit: 13be8b5cef9746e448b656c66e0a754375e96246. Input SHA256 b9b81a90086cda72335b767c31928be1c914f47c68d443de0ecfccfe3d288c12.

Scope: sample.json, 12 lessons / 96 steps; story and available transfer models. Linguistic judgments are provisional agent judgments. No qualified Malay-editor approval, rights clearance, or learner validation is claimed. Source texts and rights records are outside this sample; provenance and legal status cannot be independently established from it. Hints are evaluated against the target and task; generic matching hints offer little help.

## Findings

- BA01 S3 — l03-t06 / l03-step-6 / l03-step-6-hint-1: target “ramai orang” and hint “R”, accepted sentence “Orang ramai sedang menunggu.” Both constructions can convey many people, but the ordered sentence does not contain the stated target and starts with O. Align the target and hint to “orang ramai”, or change sentence parts to “Ramai orang sedang menunggu.”
- BA02 S3 — l14-step-1, l14-step-2, l14-step-6, l14-step-8: accepted “Berapakah harga makanan ini.”, “Boleh saya minta bil.”, “Boleh saya minta resit.”, “Berapakah jumlah semuanya.” are questions with full stops. Replace terminal punctuation with question marks in the corresponding parts and models.
- BA03 S3 — l03-transfer-10: “Ask who the person in a blue shirt is” → “Orang yang berbaju biru itu ketua kumpulan.” The model supplies an answer. Use “Siapakah orang yang berbaju biru itu?”
- BA04 S3 — l35-transfer-16: “Tell a friend you need a receipt after making a purchase” → “Selepas membuat pembelian, saya perlu menyimpan resit.” This says the receipt needs keeping. Use “Selepas membuat pembelian, saya perlukan resit.”
- BA05 S3 — l21-transfer-7: “Ask for a slot before lunch” → “Boleh kita jumpa sebelum makan tengah hari?” This asks to meet, without clearly requesting an appointment slot. Use “Ada slot temu janji sebelum makan tengah hari?” or “Boleh saya buat temu janji sebelum makan tengah hari?”
- BA06 S3 — l56-story (l56-spark): “Berdasarkan pengalaman saya, katanya, perjalanan lebih lancar…” and “dia bertanya bagaimana pula dengan awak kepada seorang jiran” mix direct-address wording into indirect narration. Use quotation marks for direct speech, or “Mei berkata bahawa berdasarkan pengalamannya, perjalanan lebih lancar…” and “Kemudian dia bertanya kepada seorang jiran tentang pengalamannya pula.”
- BA07 S3 — l57-spark: “Helo, selamat datang ke meja sambutan kami, kata Nadia…” direct speech lacks quotation marks. Mark Nadia’s words as dialogue. Consider “ke kaunter sambutan kami” for the welcome desk.
- BA08 S3 — l60-spark: “Saya berkata, dengan kata lain, kita perlu…” blends direct speech and a discourse marker. Quote the utterance or use indirect narration with “dengan kata lain” introducing a genuine restatement of the preceding point.
- BA09 S3 — l38-transfer-10: “Ask who covers the afternoon” → “Siapa memilih kerja syif petang?” asks who chooses the shift, not who covers it. Use “Siapa yang bertugas pada syif petang?”
- BA10 S3 — l03-transfer-1: “Point out one absent person in a group photo” → “Dia berdiri di sebelah guru itu.” An absent person can mean absent from the photograph; clarify “someone who was absent from the event but appears in the photo” if intended, or change to “Point out one person in a group photo.”

## Coverage

Each step below records the accepted response and hint assessment. Transfer ranges refer to the model/context pairs reviewed. Clean controls are examples of aligned meaning within this sample.

### l01 — Jiran baharu di hujung jalan
Helo contrasts with jumpa lagi; morning/evening greetings distinguish time. Story uses selamat malam on arrival and jumpa lagi on departure.
- l01-step-1 — helo | Perhatikan huruf pertama: H. / Bentuk yang dicari mempunyai 1 perkataan.
- l01-step-2 — jumpa lagi | Perhatikan huruf pertama: J. / Bentuk yang dicari mempunyai 2 perkataan.
- l01-step-3 — selamat pagi | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l01-step-4 — selamat malam | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l01-step-5 — selamat datang | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l01-step-6 — terima kasih | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 2 perkataan.
- l01-step-7 — maaf | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 1 perkataan.
- l01-step-8 — tumpang tanya | Perhatikan huruf pertama: T. / Bentuk yang dicari mempunyai 2 perkataan.
- Transfers l01-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l03 — Gambar di papan kelab
Dia is gender neutral. Orang ramai is natural for a crowd but differs from target ramai orang; see BA01. Story distinguishes nearby and distant referents.
- l03-step-1 — Dia guru saya. | Perhatikan huruf pertama ungkapan sasaran: D. / Ungkapan sasaran mempunyai 1 perkataan.
- l03-step-2 — Kawan saya berdiri di sini. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 1 perkataan.
- l03-step-3 — Guru itu membawa buku. | Perhatikan huruf pertama ungkapan sasaran: G. / Ungkapan sasaran mempunyai 1 perkataan.
- l03-step-4 — Pelajar itu duduk di depan. | Perhatikan huruf pertama ungkapan sasaran: P. / Ungkapan sasaran mempunyai 1 perkataan.
- l03-step-5 — Orang itu sedang menunggu. | Perhatikan huruf pertama ungkapan sasaran: O. / Ungkapan sasaran mempunyai 1 perkataan.
- l03-step-6 — Orang ramai sedang menunggu. | Perhatikan huruf pertama ungkapan sasaran: R. / Ungkapan sasaran mempunyai 2 perkataan.
- l03-step-7 — Orang ini ahli kelab. | Perhatikan huruf pertama ungkapan sasaran: O. / Ungkapan sasaran mempunyai 2 perkataan.
- l03-step-8 — Orang itu membawa beg. | Perhatikan huruf pertama ungkapan sasaran: O. / Ungkapan sasaran mempunyai 2 perkataan.
- Transfers l03-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l14 — Di kaunter bayaran
Bil and resit distinguish the bill from the receipt. Story places receipt after payment. Question punctuation needs correction.
- l14-step-1 — Berapakah harga makanan ini. | Perhatikan huruf pertama ungkapan sasaran: H. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-2 — Boleh saya minta bil. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-3 — Saya mahu bayar sekarang. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-4 — Saya mahu bayar dengan wang tunai. | Perhatikan huruf pertama ungkapan sasaran: T. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-5 — Saya mahu guna kad kredit. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 2 perkataan.
- l14-step-6 — Boleh saya minta resit. | Perhatikan huruf pertama ungkapan sasaran: R. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-7 — Saya sudah terima baki. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 1 perkataan.
- l14-step-8 — Berapakah jumlah semuanya. | Perhatikan huruf pertama ungkapan sasaran: J. / Ungkapan sasaran mempunyai 1 perkataan.
- Transfers l14-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l21 — Janji temu yang berubah
Sebelum and selepas contrast timing. Story distinguishes rescheduling from cancellation. Informal tempah/jumpa-style forms need register consideration.
- l21-step-1 — Saya mahu membuat temu janji. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-2 — Bila awak ada masa lapang? | Ayat bermula dengan perkataan Bila. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-3 — Saya sibuk pada pukul dua. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-4 — Boleh kita jumpa sebelum makan tengah hari? | Ayat bermula dengan perkataan Boleh. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-5 — Kita jumpa selepas kelas. | Ayat bermula dengan perkataan Kita. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-6 — Boleh kita menukar masa temu janji itu? | Ayat bermula dengan perkataan Boleh. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-7 — Saya perlu membatalkan temu janji itu. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l21-step-8 — Saya mahu mengesahkan masa temu janji itu. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- Transfers l21-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l28 — Tabiat yang berbeza
Jarang and tidak pernah distinguish rare from never. Story uses biasanya for habitual action.
- l28-step-1 — Saya sentiasa membawa buku. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 1 perkataan.
- l28-step-2 — Saya sering belajar pada waktu malam. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 1 perkataan.
- l28-step-3 — Kadang-kadang kami makan di luar. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 1 perkataan.
- l28-step-4 — Saya jarang tidur lewat. | Perhatikan huruf pertama ungkapan sasaran: J. / Ungkapan sasaran mempunyai 1 perkataan.
- l28-step-5 — Saya tidak pernah tidur di dapur. | Perhatikan huruf pertama ungkapan sasaran: T. / Ungkapan sasaran mempunyai 2 perkataan.
- l28-step-6 — Saya membaca setiap hari. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l28-step-7 — Kami melawat datuk setiap minggu. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l28-step-8 — Biasanya saya pulang awal. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 1 perkataan.
- Transfers l28-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l35 — Buku untuk kelab
Ada stok and tiada stok contrast availability. Story distinguishes collection from delivery. Transfer 16 changes need a receipt to keeping one.
- l35-step-1 — Ada stok buah ini di gerai? | Ayat bermula dengan perkataan Ada. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-2 — Gerai itu tiada stok pisang hari ini. | Ayat bermula dengan perkataan Gerai. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-3 — Boleh saya tempah buku ini? | Ayat bermula dengan perkataan Boleh. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-4 — Bila saya boleh ambil bakul itu? | Ayat bermula dengan perkataan Bila. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-5 — Adakah penghantaran barang tersedia untuk bakul ini? | Ayat bermula dengan perkataan Adakah. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-6 — Adakah tawaran ini membolehkan kita membeli tidak lebih daripada dua buku? | Ayat bermula dengan perkataan Adakah. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-7 — Apakah cara bayaran yang tersedia? | Ayat bermula dengan perkataan Apakah. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l35-step-8 — Saya sudah bersedia untuk membuat pembelian. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- Transfers l35-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l38 — Jadual sukarelawan
Kerja syif pagi and kerja syif petang distinguish shifts. Story explicitly gives a start/end constraint for coverage.
- l38-step-1 — Saya melakukan kerja syif pada waktu malam. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 2 perkataan.
- l38-step-2 — Waktu rehat bermula sekarang. | Perhatikan huruf pertama ungkapan sasaran: R. / Ungkapan sasaran mempunyai 1 perkataan.
- l38-step-3 — Sesi kedua bermula pada pukul dua. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 1 perkataan.
- l38-step-4 — Saya memilih kerja syif pagi. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 3 perkataan.
- l38-step-5 — Dia memilih kerja syif petang. | Perhatikan huruf pertama ungkapan sasaran: K. / Ungkapan sasaran mempunyai 3 perkataan.
- l38-step-6 — Jadual itu berubah sekali seminggu. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 2 perkataan.
- l38-step-7 — Berapakah tempoh syif ini? | Perhatikan huruf pertama ungkapan sasaran: T. / Ungkapan sasaran mempunyai 1 perkataan.
- l38-step-8 — Kedua-dua syif berlaku pada masa yang sama. | Perhatikan huruf pertama ungkapan sasaran: P. / Ungkapan sasaran mempunyai 4 perkataan.
- Transfers l38-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l42 — Serah tugas
Sudah, belum, masih and hampir distinguish completion states. Story marks unreceived answers as belum selesai.
- l42-step-1 — Saya sudah menghantar laporan. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-2 — Saya belum menyemak fail itu. | Perhatikan huruf pertama ungkapan sasaran: B. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-3 — Dokumen itu sudah siap. | Perhatikan huruf pertama ungkapan sasaran: S. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-4 — Kami mula bekerja pada pukul lapan. | Perhatikan huruf pertama ungkapan sasaran: M. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-5 — Saya masih menyemak laporan. | Perhatikan huruf pertama ungkapan sasaran: M. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-6 — Kerja itu hampir siap. | Perhatikan huruf pertama ungkapan sasaran: H. / Ungkapan sasaran mempunyai 1 perkataan.
- l42-step-7 — Hasil pembelajaran itu dibincangkan dalam kelas. | Perhatikan huruf pertama ungkapan sasaran: H. / Ungkapan sasaran mempunyai 2 perkataan.
- l42-step-8 — Laporan ini untuk pasukan esok. | Perhatikan huruf pertama ungkapan sasaran: L. / Ungkapan sasaran mempunyai 1 perkataan.
- Transfers l42-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l49 — Bersama dalam acara membaca
Masa mula and masa tamat distinguish start and finish. Story locates tempat berkumpul in front of the hall.
- l49-step-1 — Di mana saya boleh daftar sebagai sukarelawan? | Ayat bermula dengan perkataan Di. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-2 — Peserta itu sedang menunggu di pintu masuk. | Ayat bermula dengan perkataan Peserta. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-3 — Sila bawa bersama botol air anda. | Ayat bermula dengan perkataan Sila. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-4 — Tempat berkumpul ialah di hadapan dewan. | Ayat bermula dengan perkataan Tempat. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-5 — Apakah masa mula acara itu? | Ayat bermula dengan perkataan Apakah. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-6 — Apakah masa tamat aktiviti itu? | Ayat bermula dengan perkataan Apakah. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-7 — Kumpulan kami akan menyusun kerusi. | Ayat bermula dengan perkataan Kumpulan. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- l49-step-8 — Saya akan hantar peringatan tentang acara itu. | Ayat bermula dengan perkataan Saya. / Susun ketiga-tiga bahagian untuk membentuk satu ayat.
- Transfers l49-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l56 — Berbual di pertemuan komuniti
Saya setuju and saya kurang bersetuju contrast agreement and polite disagreement. Story uses indirect speech for disagreement.
- l56-step-1 — Introduce a related travel detail. → oh ya / Give an example of a travel delay. → contohnya | Perhatikan huruf pertama: O. / Bentuk yang dicari mempunyai 2 perkataan.
- l56-step-2 — Give an example of a travel delay. → contohnya / Describe a journey from your experience. → berdasarkan pengalaman saya | Perhatikan huruf pertama: C. / Bentuk yang dicari mempunyai 1 perkataan.
- l56-step-3 — Describe a journey from your experience. → berdasarkan pengalaman saya / Ask about the visitor's journey. → bagaimana pula dengan awak | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 3 perkataan.
- l56-step-4 — Ask about the visitor's journey. → bagaimana pula dengan awak / Ask someone to explain a travel problem. → boleh jelaskan | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 4 perkataan.
- l56-step-5 — Ask someone to explain a travel problem. → boleh jelaskan / Agree with a travel suggestion. → saya setuju | Perhatikan huruf pertama: B. / Bentuk yang dicari mempunyai 2 perkataan.
- l56-step-6 — Agree with a travel suggestion. → saya setuju / Disagree politely about a route. → saya kurang bersetuju | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 2 perkataan.
- l56-step-7 — Disagree politely about a route. → saya kurang bersetuju / Invite a summary of the journey. → mari kita ringkaskan | Perhatikan huruf pertama: S. / Bentuk yang dicari mempunyai 3 perkataan.
- l56-step-8 — Invite a summary of the journey. → mari kita ringkaskan / Introduce a related travel detail. → oh ya | Perhatikan huruf pertama: M. / Bentuk yang dicari mempunyai 3 perkataan.
- Transfers l56-transfer-1–16 checked for context/model alignment; findings above apply where noted.

### l57 — At the welcome desk
Awak is familiar singular address. Story uses perlahan-lahan for speaking slowly. Bare words in matching test lexical cues rather than complete speech acts.
- l57-step-1 — Greet a visitor when they arrive. → helo / Use the familiar word for you when asking a friend. → awak | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-2 — Address one familiar visitor directly as you. → awak / Ask permission to borrow a pen. → boleh | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-3 — Ask whether a visitor may bring a friend. → boleh / Ask a reader to pronounce a word slowly. → perlahan-lahan | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-4 — Ask a guide to speak slowly. → perlahan-lahan / Identify the bags left beside the chairs. → beg-beg | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-5 — Point out several bags to store safely. → beg-beg / Name the shop across from the library. → kedai | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-6 — Identify the small shop beside the hall. → kedai / Point to the entrance to a meeting room. → pintu masuk | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-7 — Show the entrance on the map. → pintu masuk / Say when the next club meeting will happen. → minggu depan | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l57-step-8 — Invite the visitors to return next week. → minggu depan / Say hello when a new neighbor answers the door. → helo | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- No transfer models supplied in this lesson; no transfer judgment possible.

### l60 — A journey recap
Lebih awal and dulu contrast earlier and formerly. Story uses akibatnya for a consequence. English title differs from Malay titles.
- l60-step-1 — Identify the luggage at the hotel desk. → bagasi / Say that a colleague is late for the meeting. → lewat | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-2 — Explain that a traveler arrived late. → lewat / Suggest an earlier time for departure. → lebih awal | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-3 — Suggest meeting earlier tomorrow. → lebih awal / Describe a habit from the past. → dulu | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-4 — Describe how the group used to plan things. → dulu / Explain the result of missing the bus. → akibatnya | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-5 — Explain the result of reading the wrong room number. → akibatnya / Restate a complicated instruction in other words. → dengan kata lain | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-6 — Introduce a restatement in other words. → dengan kata lain / Politely disagree with a proposed route. → saya kurang bersetuju | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-7 — Disagree politely with the proposed meeting time. → saya kurang bersetuju / Explain why reading the map was difficult. → sukar | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- l60-step-8 — Describe why choosing a meeting place was difficult. → sukar / Name the luggage placed in a hotel room. → bagasi | Perhatikan maksud setiap situasi. / Padankan satu ungkapan dengan setiap situasi.
- No transfer models supplied in this lesson; no transfer judgment possible.

## Review disposition
Record findings for author correction and independent recheck. S3 denotes instructional or language-quality issues. No S1/S2 identified in this bounded sample. Register judgments are contextual and require qualified Malay review.
