# Independent review of LANG-FIX-02E

Issue #375. Reviewer B, independent of proposal author /root/blind_a. Frozen proposal commit 6abc84e9d9c4f5de52d4b7dcfeb174da84185349. Source commit 13be8b5cef9746e448b656c66e0a754375e96246. Recreated with `langFixDraft(process.cwd())` after `pnpm install --frozen-lockfile`. Content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. SHA256 of JSON.stringify(pack) d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc. Compared every path and preimage in content/overrides/lang-fix-02-e.json against the recreated pack. All 21 match.

## Dispositions

| Finding | Decision and evidence |
|---|---|
| QA06-A01 | Accept. l45-transfer-2 now states carrying a bag cover because of rain since morning. The causal relation was absent. |
| QA06-A02 | Accept. l46-transfer-3 moves the event to the hall, preserving di dalam dewan. |
| QA06-A04 | Accept. l48-transfer-1 asks about lost items rather than where to report them. Retains barang-barang hilang. No change to conversational boleh bantu. |
| QA06-A05 | Accept. l50-step-1 through 8 prompts now explicitly ask for word or phrase recognition. Bagasi, perjalanan, menginap, tempahan, tetamu, kunci bilik, daftar masuk and daftar keluar correspond to the intended lexical cues. No quantities or full utterances are required. Existing hint letters and word counts remain applicable to target forms; answer IDs and generic feedback remain unchanged. |
| QA06-A06 | Accept. l50-transfer-8 expresses confirmation intent with mengesahkan and retains Lina’s booking. |
| QA06-A09 | Accept the proposed fields, with linked follow-up below. l55-step-7 now explicitly asks phrase meaning. The accepted option “exactly like that” matches betul-betul begitu; the negative distractor contrasts it. The accepted rationale and target gloss match the new meaning. Hint B and two whitespace-separated words remain consistent. |
| QA06-A10 | Accept. l55-transfer-1 restores the third-person traveller with pengembara itu. |
| QA06-B01 | Accept. l46-step-6 and 7 identify the word used to notify guests; maklumkan is an appropriate cue. Pair IDs remain valid. The other cues and hints P (pilihan lain) and M (maklumkan) remain consistent. |
| QA06-B02 | Accept. l47-step-5 now identifies the phrase rather than requiring a full request. Minta janji temu remains conversational. Existing meaning, M and three-word hints remain appropriate. |
| QA06-A03, A07, A11, A12 | Accept deferrals as S4. The first affects linked story/target wording; the second is understandable repetition; the third is punctuation; the fourth is a lexical cue. Content author should revisit at the next language review. No claim of fixes. |

## Linked risk requiring follow-up

** 375-R01 — S3, open.** l55-transfer-13 and l55-transfer-14 retain “Betul-betul begitu yang berlaku semasa lawatan itu?” and “Betul-betul begitu cara tempahan itu dibuat?” These model questions use awkward emphatic phrasing and still reflect the old question-like interpretation of l55-t07. The change to the target gloss makes this mismatch more visible. Request the author revise the two models with natural event/booking questions, preserving the intended target where possible, or explicitly narrow their English contexts. Independently recheck both against their contexts and target before integration. These fields were not in the proposal, so the original report’s A09 is only partially resolved at lesson level.

The l55-t07 linguistic usage note still says “Proposed meaning: is that really right. Check register in the two transfer settings.” Its evidence claim also records the old proposed gloss. During integration update the usage note and proposal claim to reflect the revised gloss while preserving source ID, locator and component-only/contextual-composition limitations. Review associated linguistic evidence claims and do not promote source support or rights status. This is a required binding follow-up, not evidence of new attestation.

No l55-t07 story highlight exists in the candidate. No story body is edited by this manifest. Recompute affected content/version identities and projections when integrating, and check story highlight offsets and occurrence gloss bindings if any story edits are added. Verify unchanged source and rights records and linked IDs. Existing feedback remains generic but intelligible; no option or answer identity changes are proposed.

## Scope and decision

All proposed preimages match. The listed field changes are acceptable with the linked follow-up above. Return 375-R01 to the content author and independently recheck the revised manifest and bindings before acceptance. No S1/S2 found in this bounded review. Source texts and rights were not independently cleared. No qualified Malay-editor approval or learner validation is claimed.
