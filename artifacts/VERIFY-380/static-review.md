# #380 static content review

Reviewed `543739293a2d793edafe3525a82d19c95beef91d` for LANG-FIX-02-VERIFY. Reviewer `blind_a`. Scope is the integrated local 1.3.2 candidate, its corrected tasks, stories, recorded provenance and release boundaries. I previously reviewed the #388 gloss decisions and #375 proposal. This limits independence for those specific inputs. This review checks their integration and offers a fresh contextual read without claiming independent approval of my earlier work.

## Binding and scope

- Candidate manifest SHA256 `29a00c0c077877a40bebe39895e6a6d1a41aaeb1a84fe586c88b3c3e5f8c002c`; content checksum `f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8`.
- Source commit `13be8b5cef9746e448b656c66e0a754375e96246`, source checksum `de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565`.
- All 66 A–E field changes match their candidate entity paths. All 11 manifest file hashes match. The 522 reviewed projection highlights have matching NFC body hashes and nonempty scalar slices. The 1,494 evidence links resolve to 195 source records with 195 eligible recorded rights entries. These counts establish recorded links, not rights clearance.
- The structural audit passes with `REVIEW-STATUS-001` remaining a blocker. No editorial review records are added. The local candidate is internal only.

## Findings and disposition

- **V380-01 · S3 · open, request content recheck.** `l32-step-7-context-2` says “Ask whether the price of a vase is fixed” and maps to `l32-step-7-expression-2`, “harga tetap”. This is a fixed price, without a question or vase. Consider “Identify a fixed price” as the English context, preserving the target `tawaran harga` in the other pair. Recheck the paired task and hints.
- **V380-02 · S3 · open, request content recheck.** `l46-step-7-context-2` says “Confirm the festival plan” and maps to `l46-step-7-expression-2`, “sudah disahkan”, meaning already confirmed. Consider “State that it has been confirmed” to match the status. Preserve `maklumkan` in the other pair.
- **V380-03 · S3 · open, request content recheck.** `l46-step-6-context-1` says “Suggest another venue” and maps to `l46-step-6-expression-1`, “pilihan lain”, another option. The phrase does not specify a venue or make a suggestion. Consider “Identify another option” while preserving the target and its hint.
- **V380-05 · S3 · open, request content recheck.** `l32-step-6-context-1` says “Ask whether a basket has a price reduction” and maps to `l32-step-6-expression-1`, “potongan harga” (discount). Consider “Identify a price reduction” to match the noun phrase. Preserve the target and check the paired hint.
- **V380-04 · S4 · retain usage caveat.** `l19-transfer-8` uses “Sekarang kurang suku pukul lapan” for 7:45. This follows the existing target and historical construction evidence. Contemporary naturalness requires editorial verification. `l55-t07` and `l55-step-7` consistently use “exactly like that” for “betul-betul begitu”. The recorded evidence explicitly limits attestation to components and grammar. The complete contextual contrast remains proposed.

## Context checks

The corrected `l21-transfer-7` asks for an appointment before lunch and its model retains that timing. `l35-transfer-11` retains the limit of no more than two books. `l46-transfer-3` retains the indoor destination through “di dalam dewan”. `l50-step-1` through `l50-step-8` ask for luggage, trip, overnight stay, booking, guest, room key, check-in and check-out respectively, with matching Malay options. `l56-spark` places the return-journey question after a meeting. `l57-spark` distinguishes the shop registration location from the hall entrance. `l60-spark` makes misreading the room number the cause of waiting on another floor. Its proposed earlier meeting and baggage collection remain prospective. The three stories’ changed highlight spans are bound to their new bodies.

## Verification and limits

- `node scripts/build-lang-fix-02.mjs --check` and `node scripts/review-lang-fix-02-gloss.mjs --check` passed.
- `node --test tests/public-release-build.test.mjs tests/lang-fix-02-build.test.mjs tests/lang-fix-02-gloss.test.mjs` passed 7 tests.
- The public build test uses synthetic authorization. It does not authorize this candidate. Recorded source claims retain their lexical, component and historical limits. No independent legal clearance, qualified Malay approval, external source revalidation or learner study was performed. The S3 items are contextual wording refinements in the non-target matching pairs. The accepted pair identities remain distinct and the target expressions are preserved. No S1 or S2 blocker was identified in this scoped review. The open items require independent recheck if changed.

## Commit recheck

Rechecked Git revision `372dc63fa3806143a74c249dead9edbf1d7a16f9`. The committed candidate manifest, configuration and all 11 candidate files match the evidence hashes and the bytes reviewed above.
