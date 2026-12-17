# RIGHTS-02 independent source review

Reviewed `bf14f5f` against issue #313 and the pinned PACK-04 candidate. Disposition passed for the bounded evidence inventory. This review does not authorize public distribution or establish legal clearance.

The generator covers all 195 unique source IDs and binds each to its recorded rights record. The inventory classifies 146 policy references, 11 primary-page observations, 30 primary-PDF observations, 7 indexed-primary-PDF source records and one jurisdiction-limited policy. It preserves `publicClearance: false`. The source file SHA-256 is `2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e`.

I checked the accessible primary pages and PDFs for matching titles and CC BY statements. The indexed-only references were checked against indexed primary material where available. Direct access to the UPM, UKM and MAGiEx files timed out in this review. The Nomoto PDF was directly retrievable and states CC BY 4.0. The Pawa FAQ limits the grant to questions, answer key and images, excluding brand elements.

The Wikidata policy covers structured data, the Wiktionary policy concerns dictionary text, and the pinned TALPCo readme states CC BY 4.0. The Commons record for Shellabear identifies US public-domain status, with other jurisdictions requiring assessment. These policies do not clear unrelated text or third-party material.

`pnpm lint`, `node scripts/verify-rights-02.mjs` and `node --test tests/rights-02.test.mjs` passed. Tests cover complete source classification, stale pack and mismatched or duplicate observations, and missing evidence becoming unresolved. The verifier checks recorded bindings and reproducibility. It cannot authenticate grants or establish legal clearance. Intended use, attribution and third-party rights require qualified assessment before public release.
