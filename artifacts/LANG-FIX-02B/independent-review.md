# Independent review of LANG-FIX-02B

Reviewer /root/blind_a, distinct from proposal author adjudicator. Frozen proposal 0ed8e0dfb46ecca682eac4ac6677412b29cc8b7d, content/overrides/lang-fix-02-b.json. Issue #372, dependency #363 and REVIEW-QA-03 independent disposition. Source commit 13be8b5cef9746e448b656c66e0a754375e96246, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. Full canonical draft checksum 32f535b4eaa46c37ea671c62a2b00979fe0e0e6bd8df50624f8e9b312c5bd490.

## Decisions

All eight proposed field preimages matched the generated draft. The following decisions concern the proposed text, which remains inactive.

| Finding | Decision and evidence |
|---|---|
| QA03-A01 | Accept. l07-transfer-10 changes pen to pensel, matching five pencils. Lima remains the target. The related step counts people and needs no change. |
| QA03-A02 | Accept with register caveat. l09-transfer-4 changes an assertion about the guest to “Mahu teh?” This is a natural short offer in a familiar setting. “Tuan/puan mahu teh?” could be preferable for a formal guest. The target teh remains present. |
| QA03-A03 | Accept with contextual caveat. l05-transfer-5 replaces cikgu with tuan, removing the teacher assumption. The request and mengulang remain. Tuan may be gendered or formal; a qualified editor should check the guide's address in context. |
| QA03-A04 | Accept. l13-transfer-2 asks which order is meant, with yang mana preserved. The earlier version asked which order was for the listener. |
| QA03-A05 | Accept. l15-transfer-11 identifies the shop selling envelopes and retains kedai. Its location beside the bank is a plausible model detail already present. |
| QA03-A08 | Accept. l04-step-4 interaction.leftItems[1].text and l04-step-5 interaction.leftItems[0].text now state the refusal rather than declining a question. The tidak pair and option IDs remain unchanged. l04-transfer-9 now uses the same intention; “Tidak, saya tidak perlukan resit” already answers it. The step-4 primary target is ya and its Y/one-word hint still applies to that separate pair; step 5 targets tidak with T/one-word hints. Generic feedback remains compatible. |
| QA03-A06 | Accept deferral S4. Separuh roti conveys half the bread; a loaf classifier can be clarified in a future language review. |
| QA03-A07 | Accept deferral S4. Lebih nasi/sayur is understandable in context. Lebih banyak may read more naturally; changes would require checking sentence parts and hints. |
| QA03-A09 | Accept rejection of the defect and optional deferral. The preceding introductions make the counterpart recoverable. No story change is required. |

## Linked risks and limits

The proposal changes no story body, target forms, IDs, source records or rights. Model edits retain their target expressions. Recheck the affected context/model pair and matching pairs after integration. Story and occurrence-gloss bindings should be checked by the integration owner against the resulting revision. Existing lexical evidence is not proof of every new sentence or register choice. No qualified Malay-editor approval, rights clearance or learner validation is claimed.

## Reproduction

At the frozen revision, run `pnpm install --frozen-lockfile`, then import `langFixDraft` from scripts/export-lang-fix-01.mjs. Generate `langFixDraft(process.cwd()).pack`. Resolve each change by step ID within puzzleInstances or reviewPrompt ID within reviewPrompts, traverse its path and compare strictly with before. All eight matched. Inspect the corresponding targets, answer pairs and hints in the same draft. The transition engine was absent from this checkout, so engine execution was unavailable. The source and preimage checks were performed directly.
