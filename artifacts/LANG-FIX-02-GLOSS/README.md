# LANG-FIX-02-GLOSS

Issue #388. The author reviewed the 19 newly planned occurrences in l56, l57 and l60 against the complete corrected stories. decisions.json records each exact contextual excerpt, target, provisional decision, rationale, body and span hashes, evidence IDs, source and rights IDs, reviewer role and source revision. The source revision identifies the pinned input tree used for this review.

The generator recreates LANG-FIX-01, applies the pinned 02A proposal and rebinds story highlights before planning glosses. It verifies unchanged occurrences outside the three stories against the historical FB-02 decisions. Those decisions remain historical and are never copied to new hashes. The generated record is an internal proposal for independent review.

Run `node scripts/review-lang-fix-02-gloss.mjs --check` and `node --test tests/lang-fix-02-gloss.test.mjs` from the repository root. The author can regenerate the record with `--write` after reviewing any changed inputs. Source and rights links are inherited without promotion. Agent review does not establish qualified Malay approval, rights clearance or learner validation.
