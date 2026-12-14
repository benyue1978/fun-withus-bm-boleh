# DISC-04 — Product decision record

**Issue:** [#23 — DISC-04](https://github.com/benyue1978/fun-withus-bm-boleh/issues/23). **Status:** REV-02's accepted-dependency pointer and REV-03's self-hash checklist are corrected in this integration candidate. An independent exact-revision review is pending. The record preserves provisional assumptions and success hypotheses; it contains no participant evidence or efficacy result. Issue #23 is open.

## Deliverable

- [Product decisions and success hypotheses](../../docs/research/product-decisions.md)

### Historical initial-review candidate

- Document Git blob: `f9ea33b11ab3d3dc1eacb31dec4a3cdba213343e`.
- Document SHA-256: `c042ab1260f495022857ae0851d987cfdb32686963b8cb019602e43ddd654aea`.
- Exact candidate content commit: `af8e35e916509b74335b30712b8a722145827477`.
- These identities apply to the initial review recorded below, not the current integration candidate.

## Accepted dependency

| Dependency | Exact accepted revision | Git blob | SHA-256 |
|---|---|---|---|
| [DISC-03 unavailable-evidence record](../DISC-03/README.md) | `5fab2db927b98785049d11f58ca1adc82e32c267` | `9f2e7fe092203944c4fedebb08478a5a336edae7` | `f256b94e788f77c18e9fe663fd572b1ebff73a2a45b56f38c6b9783518dbe920` |

DISC-03 records that human discovery was unavailable in that work; it contains no evidence about learner preferences. Its assumptions remain provisional. The candidate document now pins its complete source snapshot to accepted `main` at `5fab2db927b98785049d11f58ca1adc82e32c267`.

## Current integration candidate

Pre-review author candidate commit: `8e65829e9992e50553cc90165ed381cbea5878e4`. At that revision, the [product decision record](../../docs/research/product-decisions.md) is Git blob `14c505c651d78da4af5c4b7c78e1874ed442f069`, SHA-256 `0dba47a2094aace02698cfa6b6ce48de59c4413c27ab8945816f5c27afe97f99`; the review packet is blob `d3694dbbca45483a6d9b48cf5b035778bd9a6a65`, SHA-256 `ed2610fa6d834b250d8fd307a7478d8ea9bd21aead943ca2883e395658d2693c`. The candidate refreshes all source pins to accepted `main` at `5fab2db927b98785049d11f58ca1adc82e32c267`, fixes REV-02/REV-03, and leaves all learner and efficacy claims provisional. Independent exact-revision review is pending.

## Review record

### Initial independent review — changes requested

**Reviewer:** `/root/disc04_reviewer`. **Initial verdict:** Changes requested. **Exact reviewed head:** `17b7b1348cc4e4f5a298ceb827d54e34b129b41e`. **Reviewed product document commit:** `af8e35e916509b74335b30712b8a722145827477`. **Reviewed product document Git blob:** `f9ea33b11ab3d3dc1eacb31dec4a3cdba213343e`. **Reviewed product document SHA-256:** `c042ab1260f495022857ae0851d987cfdb32686963b8cb019602e43ddd654aea`. **Reviewed packet Git blob:** `d7c620d4c05c4691220bfc27d5ca53ecb2d39c25`. **Reviewed packet SHA-256:** `12d42db5136acf03531d55c90582dda37b466c84e0343a4ebbf3577daf9b4f34`.

| Finding | Severity | Author disposition / fix reference | Independent recheck |
|---|---|---|---|
| DISC-04-REV-01 — Durable review evidence pending: the packet contained only pending-review prose and did not record this independent review. | Important | Addressed by recording the exact reviewed head/document/packet identities, reviewer verdict, finding, disposition, and fix revision. Evidence update commits: `a908c8d97ca3a2d999f941e680a2d9f2d446ff4b` and `f29e3ddd6c475b5341eb1e6a4a5e9c2c5f01856c`. | **ADDRESSED** by the same-reviewer recheck below; the durable-recording condition is now satisfied. |
| DISC-04-REV-02 — The product-decision document pointed to a DISC-03 checksum location that did not bind the accepted artifact. | Minor. Found by `/root/disc04_reviewer` at the initial review. | Fixed in this integration candidate by pinning the accepted PR #35 commit, Git blob and SHA-256 directly in the document at the dependency paragraph and the source table. | Independent exact-revision recheck pending. |
| DISC-04-REV-03 — The packet checklist required its final packet hash to be written inside the same packet. | Minor. Found by `/root/disc04_reviewer` at the initial review. | Fixed in this candidate: the packet no longer asks for a self-hash; its exact review snapshot is pinned externally in Issue #23/PR evidence after the review commit. | Independent exact-revision recheck pending. |

The initial author checklist asked the packet to contain its own final hash. This is self-referential and is not a valid acceptance condition. The corrected workflow records the exact review candidate in Issue #23 and PR evidence; the final packet hash is recorded externally after the reviewer commits the evidence.

### Independent recheck — durable record complete

Reviewer `/root/disc04_reviewer` rechecked fix head `f29e3ddd6c475b5341eb1e6a4a5e9c2c5f01856c`, packet Git blob `b4c6638381038aba2ef1dcbd6fd83af08d41b3f5`, SHA-256 `c9dd703807976d5ad36292b8184c18f715e2eb4278d8ab589bc8e0533572fbd0`. Verdict: **DISC-04-REV-01 — ADDRESSED.** New breakage: **none.** Reviewer did not rerun tests or hashes. The prior condition to durably record this independent recheck is now satisfied by this entry.

Any task acceptance is limited to the repository product-decision artifacts. This review does not establish learner validation, qualified editor or cultural approval, rights clearance, learning efficacy, or release authorization. REV-02 and REV-03 were previously deferred; their complete findings and current fixes are recorded above. They remain open until an independent reviewer verifies the exact candidate and records a recheck.

The intended review scope is the repository product-decision artifact only. It cannot establish learner fit, human language/cultural approval, legal rights, learning efficacy, or public-release authorization. The static front-end boundary and internal-only agent workflow statuses are product requirements; they must not be presented to learners.
