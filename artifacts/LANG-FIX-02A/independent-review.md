# LANG-FIX-02A independent review — #371

Reviewed frozen `fd3f2ce685e26c1d92c04084c988fb6153088dcf` against `langFixDraft` and REVIEW-QA-03 independent dispositions. All 16 preimage values match by entity ID and path. Source checksum de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565.

## Disposition

Accept the scoped semantic proposals with the integration requirements below. Story changes are proposal text only and cannot reuse the old span evidence unchanged.

| Objects | Review |
|---|---|
| l03-step-6 / BA01 | Ramai orang sedang menunggu retains the target and R / two-word hints. Accepted order and rejected order IDs remain valid. |
| l14-step-1/2/6/8 / BA02, BB-02 | Question marks now match the four price, bill, receipt and total questions. Parts and ordering IDs remain valid. |
| l03-transfer-10 / BA03, BB-01 | Siapakah orang yang berbaju biru itu? asks who, preserving orang. |
| l35-transfer-16 / BA04 | Perlukan resit expresses needing a receipt, preserving membuat pembelian. |
| l21-transfer-7 / BA05 | Ada slot temu janji sebelum makan tengah hari? requests availability before lunch, retaining sebelum. |
| l38-transfer-10 / BA09, BB-05 | Siapa yang buat kerja syif petang? asks who does the afternoon shift, preserving kerja syif petang. Conversational buat is suitable here. |
| l03-transfer-1 / BA10 | The revised prompt identifies the person next to the teacher; Dia berdiri di sebelah guru itu now points to the intended person and retains dia. |
| l21-transfer-16 / BB-03 | The proposed time and confirmation question match confirming with a friend, retaining mengesahkan masa. Three o’clock is an example, not a factual schedule. |
| l35-transfer-11 / BB-04 | The question retains tidak lebih daripada and asks the allowance without inventing a per-customer limit. Wording is somewhat formal but interpretable. |
| l28-transfer-15 / BB-06 | Selepas kerja restores the context and retains biasanya. |
| l56-spark / BA06, BB-08 | Quoted speech resolves the speaker perspective and question punctuation. Preserve the narrative and discourse targets. |
| l57-spark / BA07 | Quoting Nadia’s greeting preserves meaning. The registration location remains possible in context. |
| l60-spark / BA08, BB-09 | The new preceding instruction gives dengan kata lain an actual restatement. Quotation marks enclose the speech. |

## Required integration checks

- Rebind the three story checksums and highlight offsets against the new bodies. Original highlighted Contohnya in l56 starts at 535 and moves to 544, Helo in l57 moves from 0 to 1, and Bagasi in l60 remains at 0 but its checksum changes. Verify the intended surface and target after rebinding.
- Regenerate reading-gloss plans for l56/57/60 and independently recheck affected occurrences. Existing decisions bind body checksum, span ID and span hash. The base has 3, 8 and 8 planned gloss spans respectively. Reusing old decisions or blindly shifting offsets is unsafe. Reconcile changed, added and removed occurrences and preserve evidence and rights links. Run the structural and projection checks on the integrated candidate.
- Keep accepted/rejected ordering and matching IDs, hints and feedback aligned. No change to source or rights status is justified by these edits.

## Deferred

BB-04 l35-step-6 remains intelligible for the literal limit and requires an intent decision for further refinement. BB-07 l49-step-5/6 are understandable clock-time questions; any idiom and target remapping needs separate review. BA06/07 severity and BA09 rejection follow the accepted independent QA03 disposition where applicable. No qualified Malay-editor approval, rights clearance or learner validation is established.
