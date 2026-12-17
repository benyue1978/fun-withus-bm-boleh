# RIGHTS-02 · Source-license evidence inventory

Issue [#313](https://github.com/benyue1978/fun-withus-bm-boleh/issues/313) inventories the exact [PACK-04](../PACK-04/candidate/pack.json) candidate. The [observations](observations.json) bind original source IDs and URLs to inspected primary pages or PDFs. The [inventory](inventory.json) covers all 195 source records. The pack file SHA-256 is `2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e` and its content checksum is `2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c`.

## Interpretation

- Primary PDF and page observations identify a source-level grant or notice. Indexed primary PDFs were observed through search indexing when direct local retrieval failed. Recheck these directly before release.
- Policy references cover Wikidata structured data, Wiktionary text and the pinned TALPCo repository. They do not establish permission for unrelated page text, third-party content or individual source claims.
- The Shellabear record is jurisdiction-limited. Commons identifies US public-domain status; other jurisdictions require separate assessment.
- Pawa's page grant excludes brand elements. The [scope record](../RIGHTS-01/README.md) describes the included material.
- A publisher copyright footer may coexist with an article-level license. Review the specific grant, attribution, exclusions, intended use and any third-party material before public distribution.

This inventory records observations, not legal clearance. It does not verify Malay accuracy or authorize public distribution. The public release gate remains pending.

## Verification

```sh
node scripts/verify-rights-02.mjs
node --test tests/rights-02.test.mjs
# After an intentionally reviewed observation change
node scripts/verify-rights-02.mjs --write
```

The verifier checks the pinned candidate, exact source bindings and generated inventory. It cannot authenticate a grant or replace independent rights review.
