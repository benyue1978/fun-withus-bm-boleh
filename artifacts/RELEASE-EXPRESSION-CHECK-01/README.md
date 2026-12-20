# RELEASE-EXPRESSION-CHECK-01

Exploratory scan of candidate 1.3.5 linked learner expression against accessible source responses. Run `python3 scripts/check-release-source-overlap-01.py` with curl and pdftotext available. Network results can change. Input and response hashes and matched subject IDs are recorded in results.json.

The scan uses source URLs from candidate evidence links, excluding Wikidata. It compares target forms and glosses, linguistic records, associated target prompts and edition stories. Normalized four-token windows flag candidates for inspection. Shorter strings use unordered token presence and have very low specificity. Repeated IDs can point to the same story or prompt. HTML visible text is scanned without following document links. Direct PDFs are converted in memory. Timeouts, HTTP errors and inaccessible documents limit coverage. No source documents are retained.

A follow-up inspection of TALPCo four-token story hits found short common phrases in l01, l06, l08, l09, l19, l23, l24, l26 and l57. These hits alone do not establish copying. Full source passages, linked locators, paraphrases, translations, longer contiguous matches and rights require independent assessment. No legal clearance or language review is implied.

Independent review found 19 distinct answer-model text hashes across 11 editions. Repeated associations inflate raw hit counts. A DOI redirected to unrelated growthbiz.net content despite HTTP 200, and HTML landing pages may omit the linked full text. Treat these responses as unverified. Reviewer: /root/expression_review.
