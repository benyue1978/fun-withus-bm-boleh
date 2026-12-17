# CURR-01 review disposition

The independent review identified overlap risks in the English planning labels. The author removed the stray L03 text and replaced L13 demonstratives, L26 frequency, L31 polite desire and L50 journey with order number/item count, getting dressed, fitting room and luggage respectively. L06 retains demonstrative identification, L10 retains desire for food, L28 retains frequency, and L50 retains trip. Story settings now name locations or events without repeating the outcome. Independent recheck is required at the fix revision. These changes do not establish Malay lexical distinctness.

## Independent recheck

Reviewed fix 064eb3a8464b6a92c12cce5536ef1b21f16ae2e7 independently of the author. The stray L03 text is removed. L13 now identifies order number and item count, L26 gets dressed, L31 names a fitting room, and L50 distinguishes luggage from trip. The previously flagged repeated functions retain distinct English planning meanings in their original lessons. Story focus cells now describe settings without repeating outcomes. All prior overlap and story-setting findings are resolved for the planning artifact. Malay lexical distinctness and cultural validity remain subject to authoring and qualified review.

`node --test docs/curriculum/blueprint.test.mjs` passed 4/4. A separate scan found no repeated exact English target labels across daily lessons. These checks do not establish semantic or linguistic validity.

## PR 262 follow-up findings

| ID | Severity | Evidence and impact | Disposition | Fix and recheck |
|---|---|---|---|---|
| CURR-F3 | S3 | L27 then/after that and L54 eventually/in the end can duplicate planning functions. | Fixed | Replace with before lunch and immediately respectively. Independent recheck pending. |
| CURR-F4 | S2 | The synthesis brief requested 16 standalone prompts per lesson, which v1.3 cannot encode. | Fixed | Specify eight puzzle steps in one setting and a separate Spark setting, with zero pack-level synthesis prompts. Independent recheck pending. |
| CURR-F5 | S3 | The prior disposition lacked per-finding IDs and severity. | Fixed | This register records each finding and its evidence. Independent recheck pending. |
| CURR-F6 | S2 | The original primary-game rotation could exceed the v1.3 limit of 15 lessons per template. | Fixed | Adjust L51 and L54 and assign all mixed challenges explicitly. A distribution test checks 15 per template. Independent recheck pending. |

## Original finding register

| ID | Severity | Evidence and impact | Disposition | Recheck |
|---|---|---|---|---|
| CURR-F1 | S3 | L03 had stray text in its story setting. | Removed at 064eb3a. | 41f8cbb |
| CURR-F2 | S3 | Several English planning labels overlapped, risking fewer distinct targets. | Replaced flagged labels at 064eb3a. | 41f8cbb |
