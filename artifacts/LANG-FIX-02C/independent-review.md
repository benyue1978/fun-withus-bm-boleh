# LANG-FIX-02C — Independent proposal review

Issue #373. Reviewer B, independent of author /root/blind_a. Reviewed frozen commit 73eac5398a8264ec76c0d24b73dc319fe1e5096f. Recreated the candidate using `langFixDraft(process.cwd())` after `pnpm install --frozen-lockfile`. Source commit 13be8b5cef9746e448b656c66e0a754375e96246, content checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565. SHA256 of JSON.stringify(pack) d013498ddc465244ca4979d5aa74dd0bd48c6314c873bbbd028c91dddb4c3cfc.

## Reproduction

Read content/overrides/lang-fix-02-c.json, resolved each entity and path against the generated pack and compared the original value using Node's isDeepStrictEqual. All six preimages match. Reviewed the QA04 independent dispositions and the relevant target forms, prompts, hints and answer references.

## Decisions

| Finding | Evidence and disposition |
|---|---|
| QA04-B01 | Accept. l16-transfer-3 “Di bahagian kanan kaunter itu” points to the counter’s right-hand portion, preserving kanan. This resolves the original reference to the door. The spatial meaning remains context-dependent. |
| QA04-B02 | Accept. l17-transfer-15 “Saya perlu ke platform mana?” asks which platform to use and retains platform. |
| QA04-B03 | Accept. l22-step-8 now requests the Malay word for floor. Lantai is accepted, rumah rejected. L and one-word hints and generic feedback remain consistent. |
| QA04-B04 | Accept with language-review note. l23-transfer-12 “Siapa dalam gambar itu? Adakah itu ibu bapa awak?” asks for identification and retains ibu bapa as a tentative follow-up. It introduces a possible relationship without asserting it. The addressee’s relationship is contextual and should be checked in editorial review. |
| QA04-B05 | Accept. l29-transfer-3 changes cuba to lihat, requesting to see the shoes and retaining sepasang kasut. |
| QA04-B06 | Accept S4 deferral. l24-step-7 uses a separate punctuation item. Rendering and joining determine whether a visible space appears. Review presentation before changing source tokens. |
| QA04-B07 | Accept with language-review note. l19-transfer-8 “Sekarang pukul lapan kurang suku” states 7:45 without introducing a bus. It retains the words kurang suku and pukul lapan, though their order differs from the exact target form “kurang suku pukul lapan”. The revised order is intelligible as a time expression. Confirm the intended idiom and whether an exact target-form occurrence is needed during integration. |

## Binding and scope

Only one step prompt and five transfer models change. No target forms, story text, IDs, option decisions, hints, feedback, source or rights records change. The step’s original accepted and rejected options still support its revised prompt. No story highlight offsets are affected by these proposed edits. Recompute content/version identities and projection bindings on integration. Check the target-form relationship for l19-transfer-8 when reviewing the integrated candidate.

No S1/S2 identified. Accept the proposed corrections with the stated language-review notes and retain the S4 deferral. This bounded review does not establish qualified Malay-editor approval, source rights clearance or learner validation.
