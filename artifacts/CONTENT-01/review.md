# CONTENT-01 independent review

Reviewed source revision `237af64ad2f34a1602db09957fa372833149ef6a`, pack SHA-256 `bc95e7514ad1d1aac6cb8cdf5dc99c7143823a1fb146370f13a895353131754e`. Issue #226, bounded L01–L07. Author /root/story_discovery_author, reviewer /root/game_synthesis_author, roles content-author and content-review respectively. Run IDs were not exposed to this reviewer. This is an independent agent assessment, with no qualified Malay-editor approval.

## Five lenses

- Language and source evidence — reviewed all 56 proposed targets and 112 models against their contexts and the 56 pinned TALPCo locators. Occurrence is evidence for the matched text only. The corpus and translations do not establish all proposed meanings, register, regional distribution or naturalness. Attribution and the CC BY 4.0 text scope are recorded, with audio excluded. Findings C01–C03 remain open until corrected or supported.
- Static graph and answers — inspected seven Sparks, highlight and target links, typed answers and feedback. Bounded schema and graph, coverage and clean projection checks pass. Original answer display order exposes positional cues and original morphology declarations include unrelated forms. Findings C04–C05.
- Temporal and review state — inspected seven edition bindings, local dates and timezone, versioned review prompts and source links. Structural checks pass for the bounded sample. This does not establish live clock, catch-up, withdrawal or full 60-edition release behavior. Editorial states remain outside the learner projection.
- Learner journey and transfer — inspected two distinct contexts per target, models and hint/feedback routing, and the version-bound save/revisit structure. The sample has no independent learner validation. Model and prompt defects and position cues prevent candidate acceptance. Browser/offline recovery behavior is covered by separate runtime tests and is not established by this content-only review.
- Process and portable handoff — inspected #226 snapshot, input/output paths and hashes, dependency pins at `77a375061e99d040ee86dd55693f2aab068c6c71`, author and reviewer skill/schema pins, build script and source verifier. The author explicitly records unavailable run ID and pending review. No reviewed batch envelope or public eligibility is asserted. A coordinator must supply genuine run evidence where required; do not invent IDs. A changed pack requires a fresh hash-bound recheck.

## Findings

| ID | Severity | Evidence and required disposition |
| --- | --- | --- |
| C01 | S2 | `source-locators.json` L01 greeting variants use sentence 1694 (Selamat pagi) for other greetings; L04-T08 uses 1513 (Lampu sudah dipadamkan) for sudah tentu; L05-T03 uses 3559 for sekali in annual frequency. Exact form or component occurrence cannot establish the intended pragmatic or morphological claim. Author to provide claim-appropriate evidence or retain explicit blocking uncertainty for proposed uses, including register and region. Open. |
| C02 | S2 | `transfer-models.json` L01-T07 reverses the intended agency with “beg awak terkena saya”; L02-T04 does not supply the requested name, and L02-T05 and L05-T03 need natural phrasing review. Author to correct models and recheck both contexts against the prompts. Open. |
| C03 | S2 | L06 plural repetition and L05 affix interpretations exceed the source-specific evidence. Repeated forms are not universally interchangeable with plurals. Dedicated supported examples or explicit exclusion from morphology routing are required. Open. |
| C04 | S2 | Original builder places accepted choice first and aligns matching pairs by index throughout. Vary display positions while preserving response identities. Open. |
| C05 | S2 | Original `word-challenges.json` binds every L05/L06 step to morphology, including `apa`, `lagi`, `ini`, and `itu`. Restrict to supported dedicated steps or withdraw declarations. Open. |

Next owner is /root/story_discovery_author. Recheck changed outputs and all affected lenses against their new hashes. This report records findings on the original revision, preserving the initial review history. No internal candidate or public release is approved. Qualified Malay review, independent rights clearance and real learner validation remain separate gates.

## Verification

The pinned source file was checked with `node scripts/verify-content-01-source.mjs /tmp/talpco-data_zsm.txt` during review. The bounded checker and ESLint on the three content scripts passed. The author fix and independent recheck are recorded separately below when available.

## Independent fix recheck

Reviewer /root/game_synthesis_author rechecked `3708b669f60c8998be0ff1f3320f18856b312e18` and `7a5ed0d890663d1c0413d789da358985a7c83112`, current pack SHA-256 `fc3c458e54856471cc3ae829843775695d03f402c3148a81fb77c3741d614bff`.

| ID | Disposition |
| --- | --- |
| C01 | Open S2. The new source classification is accurate about the limits. Of 56 locators, 36 are candidates, 16 component-only and 4 unsupported. A scan of the pinned bilingual corpus found no full-form aligned keyword matches for those 20 using the declared patterns. Supply suitable additional evidence or replace the uses. Candidate matches still require independent sense decisions. |
| C02 | Resolved on provisional wording inspection. L01-T07 now assigns agency to the speaker, L02-T04 gives a name, L02-T05 and L05-T03 have revised wording. This is not qualified language approval. |
| C03 | Open S2 for unverified morphology and use. Removal of routing prevents unsupported morphology challenges, but does not establish the plural and affix claims in learner material. Supply evidence appropriate to each use or revise the content. |
| C04 | Resolved. Display positions vary and the focused test checks response identity. |
| C05 | Resolved. The challenge declarations are empty and cannot route unsupported steps. |

The seven stories contain 199, 201, 182, 190, 184, 194 and 199 whitespace-delimited words. L01-T04 uses an afternoon greeting for the blueprint's evening-greeting target. Clarify the intended time and form before acceptance. Register and region are now explicitly unreviewed and unspecified.

The builder, bounded checker, pinned Malay/English locator check, ESLint and two focused tests passed. `node scripts/check-content-01-senses.mjs` exits 1 for 56 unresolved decisions as designed. This is a blocked source-support handoff, with no accepted internal candidate or public release. The next owner is /root/story_discovery_author for source and wording fixes; independently recheck the revised hash.

## Evening and morphology lookup recheck

Reviewed `9add88c9c242e5a51d4b8ef3780cc3ebdade7a8c`, pack SHA-256 `710ca923c03bfd26facf3695fd348d906f92e96f1f89c45dfcfba165350214a9`. L01-T04 now uses *selamat malam* in evening contexts. The new lookup correctly cites Nomoto and Soh, §2.4, pp. 486–487, for explicit noun plurality and notes that bare nouns can be number-neutral. The source gives *buku-buku* directly and a general account applicable to the proposed noun examples. It does not establish each sentence's naturalness or reuse rights. C03 is partially addressed and remains open for independent use-specific evidence. C01 remains open for the other unsupported claims and the independent sense gate. The rebuilt pack, bounded check, bilingual locator check and two focused tests passed. No challenge declarations were enabled.

## Lexical replacement recheck

Reviewed `8771e79f47b10d2cdf3e69175f1e0fd774e0e1ec`, pack SHA-256 `2cf58b9dd2f662feed486952c8ea157fbf86e435989385356886da194b1728c4`. The updated evening and farewell contexts and lexical replacements avoid the earlier unsupported morphology routing. C03 remains open for the blueprint's primary morphology focus and dedicated challenge evidence. The 44 corpus candidates, 9 DBP lookups, 2 component-only and 1 unsupported locator remain provisional. DBP rights are unknown and excluded from permitted uses. Several PRPM search URLs could not be retrieved independently; direct results or another usable source are needed. Source-sense gate remains blocked.

C06 (S2) — L06-T03/T05/T06/T07 have Malay words as English glosses (*buku, beg, kerusi, meja*). These drive accepted meaning choices. Replace with book, bag, chair, table and add a regression check. Routed to the author.

Builder, bounded checker, pinned bilingual corpus checker and two focused tests passed. These checks do not establish gloss accuracy or rights. No public or internal candidate eligibility is asserted.

## English gloss fix recheck

Reviewed `c44c6eae424177c1d7c7d3d908423b7f09cf7a4f`, pack SHA-256 `233ed265af604e14743638e732ec61df75901a44d82cacea106a6554c0f004fe`. C06 is resolved. L06 now maps the four forms to book, bag, chair and table, with a focused exact-gloss regression test. The builder, bounded checker, pinned bilingual locator check, three focused tests and ESLint passed. C01 and C03 remain open as described above, with updated lexical and lookup limitations in the handoff. No public or internal candidate eligibility is asserted.

## Independent lexical and morphology recheck

Reviewed `5bf117c80ec5f34bd71a2b98382bd44158d3cac8`, pack SHA-256 `df882b3c2dc6f7c1f3ecf0360b880ff2baa1e09950377848cd433a325735767b`. [Per-target decisions](sense-review.json) record the lexical source assessment for all 56 targets, including the four compositional cases and scope mismatches. Decisions apply to the pinned corpus context only. They do not certify the authored models or regional/register claims. The reviewer run ID was unavailable.

C01 remains open for independent sense and contextual support. C03 remains open for the planned primary morphology focus. The current registry is empty and both L05 and L06 use lexical meaning choice. GAME-03 requires a descriptor for every step of a word-form puzzle, with exact ordered step IDs, target IDs, forms and pack checksum. The adapters check bindings and use the shared player. They do not establish a morphological relationship. Forcing unrelated forms such as *ini* and *itu* into a reduplication declaration would misrepresent the content.

A minimal meaningful solution is to permit an explicitly authored subset of supported steps in the descriptor contract, retaining ordinary word-meaning steps for the rest. Author root/derived and base/repeated contrasts with evidence and explicit prompts, bind each selected step to its exact form and pack checksum, and test mismatched, missing and duplicate bindings at build time and runtime. If the all-step contract remains, redesign the complete lessons around evidenced forms and independently verify all target meanings. Both approaches require a dedicated content revision and review.

Further findings C07 (S2) — L04-T07 repeats L01-T07 *maaf*, losing the distinct interruption target. L04-T08 *baiklah* supports all right, while the blueprint asks for of course. L01-T05 *sila masuk* supports an invitation inside and narrows the welcome function. Replace or explicitly reconcile these changes with the blueprint. C08 (S2) — L05-T03 *cakap lagi* is only compositionally supported and its repeat-request models need revision. The source supports speaking and again separately. L02-T01 and L04-T05 have stronger directly aligned corpus locators at 1233 and 1369 respectively. Route fixes to the author and recheck the changed hash.

The prior DBP references are historical and excluded from the pack. The source checker verifies the 52 corpus matches and separately linked components. The source-sense gate remains blocked. No candidate or public release is approved.

## Form-contrast revision recheck

Reviewed `0c82a5683e3373a34649d4b994ab38a634b15549`, pack SHA-256 `876c1311cfba1b0615c434ca0092d558f3dce6e2fd116704b27f076d5cd337c8`. L05 now pairs baca/membaca, tulis/menulis, ambil/mengambil and dengar/mendengar. The corpus attests each form. Nomoto's [2022 CC BY article](https://doi.org/10.15026/117156), p. 45, describes the active meN- prefix and stem-initial alternation. Add the source and its claim limits to the pack for the affix analysis. L06 pairs buku, pen, beg and kerusi with their repeated forms. Franco and Lorusso §4.1 supports productive optional count-noun reduplication, with context-dependent usage. It does not validate the individual transfer sentences. The four constructed forms are not attested by their corpus locators.

The comparison prompts and paired distractors now make the form distinction visible. The tests establish four pairs per lesson, not the validity of every learner context. Both lessons still lack a bound GAME-03 descriptor and therefore do not exercise the dedicated learner route. The current all-step descriptor can be bound only after exact projection/version checksum is known and the authored content is accepted.

C07 remains S2 for blueprint reconciliation. L05 replaces all eight planned understanding/repair meanings with reading, writing, taking and listening pairs. L06 removes this, that, table and thing to repeat four object nouns. L04's all-right response and L01's invitation inside remain narrower or different from their planned functions. L04-T07 now uses *minta maaf*, which is distinct in form from L01 *maaf* and supports an apology, although interruption-specific use remains contextual. Record a justified blueprint change or revise the targets to meet the plan. C08's awkward repeat prompt has been removed by replacing the target, subject to that same scope decision.

The bounded checker, pinned bilingual occurrence checker and three focused tests passed. No source-sense gate or qualified language/rights approval is claimed. The next owner is the content author, with a blueprint scope decision and dedicated challenge binding required before candidate acceptance.

## Restored blueprint and bound draft recheck

Reviewed `aa53ae4a8b8fa7d1838a3b5d484bd60e3087e02b`, pack SHA-256 `884864e04fd68abec8dc002f47aa002a78d6e1a70d8049945f79f3f16940ff12`.

- C01 — partial. The pinned corpus verifier checks 52 locators and the bilingual matches. The USIM article title supports *selamat datang* as a greeting and its journal states CC BY 4.0. JISED pp. 100–104 attests *memahami* and *mengulang* and its PDF states CC BY 4.0. The negative expression and transfer models remain original compositions. The source-sense gate remains open, and these sources do not establish register or naturalness in every context.
- C02 — resolved provisionally for the earlier identified wording errors. The models have been revised to match the prompts. Further language and learner validation remains separate.
- C03 — partially resolved. The two draft descriptors bind the exact pack checksum and all ordered steps; the bounded checker and sidecar test pass. L05 explicitly compares three derived forms, including a negated form. Nomoto p. 45 supports the general active prefix account. L06 compares six repeated nouns with their bases. Franco and Lorusso §4.1 supports optional count-noun reduplication. Other steps remain lexical practice. The runtime checks identity and form bindings, not grammatical truth. The production registry is unchanged and no approved release route is enabled.
- C07 — mostly resolved. L05 and L06 restore the planned meanings and L01 restores the welcome greeting. L04-T07 uses an apology in an interruption context, a plausible narrowing of the planned sorry-to-bother function. L04-T08 *baiklah* means all right in its source and models, while the blueprint specifies of course. Replace it with a source-supported emphatic affirmative or record an explicit curriculum decision. This remains S2 until reconciled.
- C08 — resolved by the replacement with *mengulang* and revised repeat-request models. The article attests the verb in education. The precise classroom wording remains provisional.

Builder, bounded checker, pinned bilingual corpus verifier, three focused tests and ESLint passed. The source gate and full release authorization remain open. No qualified Malay approval or learner validation is claimed.

## Courteous affirmative recheck

Reviewed `cae0aa32289fdee7e70189e4d5de47e925f544b9`, pack SHA-256 `58088d4fa29c03807500eb7960d6d2dca1cb791085bf99aa6ba77be21fa2b840`. C07 is resolved for the blueprint meaning. L04-T08 now uses *sudah tentu* for an affirmative response. The cited [journal article](https://jfatwa.usim.edu.my/index.php/jfatwa/article/view/115) explicitly states CC BY 4.0 and attests the certainty expression in prose. The two reply models are original contextual extensions, which still need qualified language review. L04-T07 remains an apology used in an interruption context, a reasonable contextual fit subject to that review.

C03's two draft descriptors and exact bindings pass the focused tests. Their lessons combine form contrasts with lexical practice. The production registry remains unchanged pending an authorized assembled pack. C01's contextual sense and release evidence remain open. The builder, bounded checker, bilingual corpus check, three focused tests and ESLint passed. No qualified approval or release is claimed.

## Per-target sense assessment

[Independent decisions](sense-review-cae0aa3.json) cover all 56 targets against `cae0aa32289fdee7e70189e4d5de47e925f544b9`, pack SHA-256 `58088d4fa29c03807500eb7960d6d2dca1cb791085bf99aa6ba77be21fa2b840`. Each decision identifies the source locator, sense observation and relationship to the two authored transfer models. The lexical category records an agent assessment of the cited sense. Contextual-inference and constructed categories retain explicit uncertainty about pragmatic fit or original forms.

Unresolved items include register and regional preferences, the original greeting and permission contexts, the standalone affirmative use of *sudah tentu*, and naturalness of the six repeated nouns in the authored contexts. The grammar source supports optional noun repetition and does not establish that repetition is preferred. The *seronok berjumpa* greeting and *orang ini* construction use component evidence. Qualified Malay-editor review, independent rights clearance and real learner validation remain separate. These decisions do not authorize release. No model-run ID was exposed.

The source-sense gate still reads the author's locator decisions and exits 1. A coordinator must bind this independent assessment to the accepted handoff under the applicable contract; the report alone does not change the source gate or approve a candidate.

## Bounded internal draft dispositions

Independent reviewer `/root/game_synthesis_author` rechecked source revision `cae0aa32289fdee7e70189e4d5de47e925f544b9`, pack SHA-256 `58088d4fa29c03807500eb7960d6d2dca1cb791085bf99aa6ba77be21fa2b840`. The per-target decisions are in [the sense assessment](sense-review-cae0aa3.json). The following dispositions concern the bounded internal draft only.

| ID | Severity | Disposition and recheck evidence |
| --- | --- | --- |
| C01 | S2 | Verified for bounded scope. All 56 target forms, glosses and source locators were individually assessed in the linked report. Lexical, contextual-inference and constructed decisions distinguish direct sense support from inferred usage. The revised greeting and affirmative locators support the lexical sense; original dialogue extensions remain provisional. |
| C02 | S2 | Verified for bounded scope. The revised transfer models correct the earlier agency, missing name and phrasing issues. Both models per target were checked against the proposed form and intended context. This is provisional wording inspection. |
| C03 | S2 | Verified for bounded scope. The two draft descriptors bind exact forms and steps. Three L05 contrasts and six L06 repeated nouns have general grammatical support from Nomoto p. 45 and Franco and Lorusso §4.1, respectively. Other steps are lexical. Repetition is optional and context-dependent. This does not establish idiomatic preference. |
| C04 | S2 | Verified. The builder varies display positions while preserving typed response identities. The focused content test checks positions and matching identities. |
| C05 | S2 | Verified. Only the dedicated supported steps are declared in the two draft descriptors. The sidecar binding test checks the exact pack and rejects a stale checksum. |
| C07 | S2 | Verified for bounded scope. The evening, welcome and morphology meanings were restored. The revised L04-T08 uses *sudah tentu* with certainty evidence in the USIM journal abstract; the affirmative dialogue use is an original inference. |
| C08 | S2 | Verified for bounded scope. The revised *mengulang* target and repeat-request models use educational source evidence for the verb. Classroom wording remains an original contextual application. |

No S1 or S2 finding remains open for this bounded draft assessment. Qualified Malay-editor approval, regional and register assessment, independent rights clearance and real learner validation remain separate public gates. This assessment supplies no public release authorization. The reviewer run ID was unavailable.
