# Final correction recheck

Reviewer /root/malay_02, independent of the authors and original finders of ME-43 and ME-59. Run ID unavailable. Scope is the rebuilt candidate in this directory, compared with LANG-FIX-04-BUILD 1.3.4 and proposed-corrections.json.

| Finding | Disposition | Evidence |
| --- | --- | --- |
| ME-43 | Closed for wording and evaluator | l43-step-7 now asks “Choose the Malay word for attend.” Target l43-t07 is hadir / attend. Option-a remains accepted and option-b mengambil bahagian remains rejected in evaluator routes. Hint H and one word still fit. |
| ME-59 | Closed for wording and highlight | l59-spark now specifies “dua belas ringgit dan lima puluh sen.” The new body SHA-256 is d086a7b477d2cb456e722c35e5076a5b53612e7610aaa973d53964d222de9868, equal to l59-highlight.bodyChecksum. Offsets 0–12 still select “Sehelai baju”, matching l29-t01 sehelai baju. |

The original source-link claims for these entities are unchanged and refer to the same target forms, with their original source limitations. Projection contains the rebuilt prompt and story. `node scripts/build-agent-edit-01.mjs --check` passed. This review establishes the stated changes and structural bindings. It supplies no independent legal or real-learner evidence. Runtime support must separately bind the new candidate checksum before its hints are reused.
