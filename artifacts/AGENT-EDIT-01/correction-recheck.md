# Proposed correction recheck

Reviewer: /root/malay_03. Independent for EDIT-01-19, which was reported by another reviewer. For ME-43 and ME-59 I authored the findings and provide a language recheck only; a different agent must close those findings. Run ID unavailable.

Input: proposed-corrections.json, status proposed-not-applied; source pack SHA-256 d6cf340bb150484e34dca22a5e614acd55f4fb6264b02494665c6392b4ff27e7.

| Finding | Proposal assessment | Evidence and remaining work |
| --- | --- | --- |
| EDIT-01-19 | Accept wording conditionally | `pukul lapan kurang suku` conventionally gives 7:45. The prompt, form, target, initial-letter hint and transfer 7/8 proposal agree. Also update l19-t04-ling-1 and evidence claim text on l19-t04-evidence, l19-t04-clock and l19-t04-ling-1-evidence; these still quote the old form. Recheck answer identity and any generated support bindings. |
| ME-43 | Accept wording conditionally | l43-step-7 accepts `hadir` against `mengambil bahagian`. Asking for the word for attend removes the invitation mismatch. Confirm other option remains rejected and hint/feedback and support binding match the rebuilt candidate. |
| ME-59 | Accept wording conditionally | `dua belas ringgit dan lima puluh sen` supplies the missing amount in the receipt sentence. The proposed sentence is understandable; `Harga pada resit itu ialah dua belas ringgit dan lima puluh sen.` is a shorter alternative. Recompute l59-highlight body checksum and offsets and check the selected span after rebuilding. |

No source edits were applied in this review. These are assessments of proposed wording. A distinct reviewer must verify the final changed bytes, affected graph and evaluator before closing the findings. External rights and source verification remain separate.

## EDIT-01-19 adjudication after source check

Decision: downgrade to S3 optional style variation. The original `kurang suku pukul lapan` expresses 7:45 and is not demonstrated incorrect. Shellabear, A Practical Malay Grammar (1912), §39 explicitly gives the less + quarter + following hour construction, with older spelling `kurang suku pukol tujoh`: https://ms.wikisource.org/wiki/A_Practical_Malay_Grammar . A Malay Manual also includes `Kurang suku pukol tiga` in Exercise VIII and hour-first forms in nearby examples: https://www.sabrizain.org/malaya/library/malaymanual.pdf . Both are historical teaching texts and do not establish current Malaysian preference or frequency. The proposed hour-first wording is also understandable. Keep the original and its existing bindings unless choosing a consistent preferred style; do not treat the original as a wrong answer or block the candidate on this basis. This supersedes the conditional correction recommendation above for EDIT-01-19. If changing style, update all affected records and recheck them.
