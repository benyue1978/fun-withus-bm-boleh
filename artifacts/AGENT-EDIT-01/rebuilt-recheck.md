# Rebuilt candidate recheck

Reviewer /root/malay_03. Source 1.3.4 and rebuilt 1.3.5 compared by parsed pack entities. Run ID unavailable. I authored ME-43 and ME-59, so this is a linguistic recheck for those findings; independent closure must come from another actor.

## Evidence

- `node scripts/build-agent-edit-01.mjs --check` passed. Pack comparison found only packVersion, l43-puzzle step prompt, l59-spark body, l59-highlight bodyChecksum and contentVersions changed. Target, linguistic record, review prompt and source/rights arrays are unchanged.
- l43-step-7 now asks for the Malay word for attend. `hadir` answers it; `mengambil bahagian` means take part. The answer variants and IDs are unchanged. The narrower prompt makes the intended distinction clear in this choice set.
- l59-spark now supplies `dua belas ringgit dan lima puluh sen`. The amount is intelligible. The existing highlight remains at offsets 0–12, selecting `Sehelai baju`; its body checksum is `d086a7b477d2cb456e722c35e5076a5b53612e7610aaa973d53964d222de9868`. The builder checks old checksum and rejects overlapping highlights. The five changed-context gloss decisions were reviewed in [gloss-recheck.json](gloss-recheck.json). Their evidence links are component/lexical attestations, not full phrase proofs. The pinned Wikidata endpoint could not be opened through the web tool; source rights were not independently established.
- The builder updates the puzzle and pack version checksums and regenerates projection, evaluator and related bindings. This review compares pack entities and rebuild reproducibility. Full semantic source and rights validation remains outside this pass.

## Independent adjudication of optional findings

- EDIT-M02-01, l25-step-6: S3 optional. `punya` can mark informal possession, while `mempunyai` is a more formal have construction. “Identify a book in casual conversation” does not give a complete possessive frame. The other prompt mentions a kitchen with two doors and supports the intended pairing, but a sentence such as `Buku itu saya punya` would teach the distinction more clearly. Improve the prompt in a future revision; no demonstrated wrong answer requiring a blocker.
- EDIT-M02-02, l38-transfer-15: S3 optional. `Kedua-dua syif berlaku pada masa yang sama` describes simultaneous shifts, a possible instance of overlapping schedules. It does not express partial overlap specifically. If partial overlap is intended, use `Waktu kedua-dua syif bertindih`; if testing the target `pada masa yang sama`, clarify the context to simultaneous shifts. The original is understandable for the broad context.
