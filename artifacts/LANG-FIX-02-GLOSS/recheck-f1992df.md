# Independent recheck — G388-R01 and G388-R02

Reviewer /root/blind_a. Compared ca6b58ee8feae076636277017cdace72f5a5e39e with f1992dfe17bc7201ea73bc7db7cb758cb1f7526a. The diff changes only the two rationale strings in decisions.json and their corresponding literals in scripts/review-lang-fix-02-gloss.mjs.

| Finding | Disposition | Evidence |
|---|---|---|
| G388-R01 S4 | Resolved | l60-spark-gloss-448 now says “Misreading the room number causes the person to wait on a different floor.” This distinguishes the reading error from a wrong room number. |
| G388-R02 S4 | Resolved | l60-spark-gloss-888 now says “The group chooses a time that allows everyone to collect their luggage first.” This preserves the prospective choice in “memilih masa yang membolehkan semua orang mengambil bagasi dahulu”. |
| G388-R03 S4 | Unchanged | The pragmatic politeness caveat for l60-spark-gloss-726 remains recorded in the original review. |

The diff preserves decision values, spans, target glosses and provenance fields. `node scripts/review-lang-fix-02-gloss.mjs --check` and `node --test tests/lang-fix-02-gloss.test.mjs` passed in the local checkout. This is a limited rationale recheck, with no qualified Malay-editor or rights approval.
