# CNT-06 · Arc 2 target graph for editions 08–14

[Issue #140](https://github.com/benyue1978/fun-withus-bm-boleh/issues/140) requests 35 new Malay targets, five per edition. The accepted CNT-04 intake is main `b2247033673a8022a6c985692e1c34f0f82736b3`. Exact schema, skill, prior graph and design-fixture revisions and hashes are in the [author manifest](author-manifest.json).

## Deliverables

The [target graph](../../content/drafts/cnt-06-target-graph.json) contains 35 targets, 70 original provisional examples, 105 typed evidence links, 35 sources and 35 rights records. [Allocation](allocation.json) maps each target to an edition, puzzle and first step. The [graph report](graph-report.json) records the fragment schema, relationship, allocation and duplicate checks against the 35 Arc 1 targets. [Copy](copy.json) is the authored input.

Day 08 retains `edition-08`, `edition-08-puzzle-01`, `edition-08-puzzle-01-step-01` and `lex-bm-bungkus-001`. The allocation also reconciles the design fixture's `spark-08`, `spark-08-highlight-bungkus-001`, `review-08-01` and save action to that target. This records identity only. CNT-07 owns puzzle, transfer and Spark copy, answer routes, source/version links and final highlight offsets.

## Sources and rights

[Source pins](source-pins.json) identify 34 Malay Wikidata Lexeme senses and one historical scan for `bungkus`. [Source verification](source-verification.json) checks the pinned bytes, revision, language, lemma and sense or scanned page. [Wikidata licensing](https://www.wikidata.org/wiki/Wikidata:Licensing) covers structured Lexeme facts under CC0.

John Crawfurd's [A Grammar and Dictionary of the Malay Language, vol. II (1852)](https://upload.wikimedia.org/wikipedia/commons/7/78/A_Grammar_and_Dictionary_of_the_Malay_Language_with_a_Preliminary_Disssertation-_Malay_and_English_and_English_and_Malay_Dictionaries%2C_in_Two_Volumes%2C_Vol._II_%28IA_dli.granth.52857%29.pdf#page=416) lists *bungkus* for wrapping on printed page 200, PDF page 416. The author visually checked that page against the pinned scan. The [Commons file description](https://commons.wikimedia.org/w/index.php?oldid=1021145834) identifies the 1852 work as public domain in its country of origin and life-plus-100-or-shorter jurisdictions. [Oxford DNB](https://academic.oup.com/oxford-dictionary-of-national-biography/reference/63486/reference-article-abstract/579949283) dates Crawfurd's death to 1868. Malaysia's [Copyright Act 1987, section 17(1)](https://www.myipo.gov.my/wp-content/uploads/2025/02/Lampiran-A1-ENG-Akta-Hak-Cipta-setakat-22-Jun-2023.pdf) provides a life-plus-50 term for qualifying literary works. The original work's term has elapsed under that rule. This basis covers the original lexical reference for the proposed internal candidate use. The scan, transcription and dictionary wording are excluded from the learner projection. No universal clearance or approval for public release is asserted. Modern Malaysian register and the takeaway scenario remain unverified.

The earlier Wiktionary source was replaced because its CC BY-SA obligations require downstream reconciliation. Shellabear's 1912 source was replaced because its noun and derived form did not directly substantiate the bare verb. The new source supports the lexical sense, and the examples are independently authored. These prior sources are retained in the branch history and do not supply learner copy.

The [DES-02 fixture](../DES-02/README.md) retains its PRPM source with unknown reuse permission and unverified pragmatic claims. This graph uses a separate lexical reference and does not clear that earlier material. No PRPM text or dictionary examples are copied. All examples, contexts, register and regional suitability remain unreviewed or unspecified. Lexical evidence cannot establish naturalness or learner comprehension.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-06/build.mjs
python3 artifacts/CNT-06/verify-sources.py
node artifacts/CNT-06/make-manifest.mjs
node artifacts/CNT-06/make-manifest.mjs --check
shasum -a 256 -c artifacts/CNT-06/SHA256SUMS
```

The source check requires network access, an explicit User-Agent and Poppler’s `pdftotext`. The scan text extraction is checked against the pinned PDF; its OCR spelling is imperfect. Set `CNT06_WRITE_SOURCE_REPORT=1` only when deliberately refreshing the recorded verification report. The builder validates individual v1.2.0 records and reference closure. Full-pack validation and release evaluation require later assembly.

The author is `/root/eng04_finish` in the content-author role. The runtime did not expose a model run ID. The [independent five-lens review](review.json) by `/root/design_merge` passed the scoped candidate at `1fc15fb78249c09478477f803c5a612ef70a89c7`. It verifies fixes for CNT06-R1 and CNT06-R2 and defers CNT06-R3 for modern takeaway usage. Candidate inclusion remains blocked pending complete-pack evaluation and rights reconciliation. Qualified Malay-editor approval and real learner validation remain separate gates. No learner projection or public release is authorized here.
