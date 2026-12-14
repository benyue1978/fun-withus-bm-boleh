# DISC-05 — Candidate content entity graph

**Issue:** [#24 — DISC-05](https://github.com/benyue1978/fun-withus-bm-boleh/issues/24). **Status:** Substitute reviewer `/root/disc05_integration_reviewer` passed the integration candidate at head `529609525f5fbcd863892dde5dc20aeb9afbc476`, with exact-revision review and evidence-only recheck recorded below. Issue #24 remains open pending its task-scoped PR. No Day 08 production-content or production-schema approval is implied.

## Accepted dependency

| Dependency | Exact accepted revision | Git blob | SHA-256 |
|---|---|---|---|
| [DISC-01 learner brief](../../docs/research/learner-brief.md) | `d285fe6258ee086b6498f9bfa04bed80b82d0de7` | `8d8ef6b04584b8967a64e001d42029eb314b7137` | `1c6c5cd1142aa04143599876dd9e64332f7ad0318552417da52775324a89f4aa` |
| [DISC-01 accepted review packet](../DISC-01/README.md) | `d285fe6258ee086b6498f9bfa04bed80b82d0de7` | `2e9b975feb9ca261782b51e0875ae8cd8b342adc` | `630f3c2e3d2b4f4ae538442be3f5008ee1060a097c0691df75bb315233b60afe` |

DISC-01's adult/English-reading learner profile remains an assumption. It does not imply a human learner study or approve this graph's sample content.

## Historical candidate deliverable

The dependency pins above point to the exact DISC-01 files integrated by PR #20 at merge revision `d285fe6258ee086b6498f9bfa04bed80b82d0de7`; older task-branch snapshots are historical only.

- Graph: [content entity graph and provenance map](../../docs/architecture/content-entity-graph.md)
- Historical fix-round 1 graph Git blob: `933d2ad823ac1b5035d15c88272988072fb791ea`.
- Historical fix-round 1 graph SHA-256: `71f6abbda5e41647fb57b1124fdab4a2a4763841e3f9d649b6b700541958a319`.
- Historical candidate content commit: `4786fe785e65dd0e08a525632440aca61e90751f`.
- This identity is retained as historical review evidence; it does not identify the current integration candidate.

## Independent review and fix disposition

### Initial review

- **Reviewer:** `/root/disc05_reviewer` (independent data-model reviewer; did not author these outputs).
- **Reviewed head:** `bcffbcc46596f9797eb5db0515fb7e8f5cd01d1a`.
- **Reviewed graph:** Git blob `68fd9f15dc225b0097ae1e166142458cdc02e50a`; SHA-256 `0a66f9f3e67758c28575d2978d34306eba581af6f42b475e69947bcbd8a45132`.
- **Reviewed packet:** Git blob `489ce8510548c3fc34508988616b80319537ed9e`; SHA-256 `6c66865e40e8d55e7cf70f3467796875119755880118d20cc9fb64bed90ec7a2`.
- **Verdict:** Changes requested. This verdict applies to the candidate documentation only; it is not an approval of a content pack or production schema.

| Finding | Severity / reviewer evidence | Author disposition and fix reference | Independent recheck |
|---|---|---|---|
| `DISC-05-REV-01` — Missing puzzle-template relationship. | Important. Graph omitted the `PuzzleTemplate` candidate and `PuzzleInstance → template version`, despite architecture `templateRef` requirement. | Addressed in fix round 1: added the stable template ID/version entity relationship, direction/cardinality, `templateRef` source of truth and ARC-03 boundary in [content entity graph](../../docs/architecture/content-entity-graph.md#relationship-and-source-of-truth-proposals). Added explicit unresolved Day 08 template mapping; no ID is invented. | `/root/disc05_reviewer` confirmed **ADDRESSED** against fix head `c9d747b15657def4bf8572d7ca1eb6d105d1ed50`; evidence-only packet re-review pending. |
| `DISC-05-REV-02` — Durable independent review remains pending. | Important. The initial packet had only pending-review prose. | Addressed in this packet revision: records reviewer, exact reviewed head and graph/packet identities, verdict, findings and dispositions. | `/root/disc05_reviewer` confirmed **ADDRESSED** against fix head `c9d747b15657def4bf8572d7ca1eb6d105d1ed50`; evidence-only packet re-review pending. |
| `DISC-05-REV-03` — Editorial status projection policy wording. | Minor. Architecture scopes editorial status to internal manifest/projection policy. | Initially deferred; addressed in fix round 2 (`0ad6bbf9424fb6e5492fa67e7e1d51e2b59bb67b`) by saying `Edition.status` describes internal release-manifest metadata and carrying schema/projection enforcement to ARC-00/ARC-01. | Independent exact-revision recheck pending. |

The original fix-head recheck above approved the graph change but required an evidence-only re-review of its packet. That packet review and the deferred REV-03 wording are handled in the integration triage section below; the graph remains design documentation, not production content or a frozen schema.

### Fix round 1 recheck (historical; current handoff is in integration triage below)

- **Reviewer:** `/root/disc05_reviewer`.
- **Reviewed fix head:** `c9d747b15657def4bf8572d7ca1eb6d105d1ed50`.
- **Reviewed graph:** Git blob `933d2ad823ac1b5035d15c88272988072fb791ea`; SHA-256 `71f6abbda5e41647fb57b1124fdab4a2a4763841e3f9d649b6b700541958a319`.
- **Reviewed packet:** Git blob `daaed82f920674d5cf7b74a449f6e67601d56ac4`; SHA-256 `85a1f83846632e81f4c3990626a024eb140ae8782ce40b556325258a9a9a2040`.
- **Verdict:** `DISC-05-REV-01` ADDRESSED; `DISC-05-REV-02` ADDRESSED; no new breakage. Approval is scoped to candidate documentation only.
- **Review limits at that historical revision:** Reviewer did not rerun checks or hashes; an evidence-only packet re-review and the REV-03 wording triage were still pending then. The current integration candidate and its recheck are recorded below.

The prior approval is limited to this candidate documentation. It does not approve production content, establish Malay accuracy, grant content rights, freeze the schema, or authorize a release. ARC-00/ARC-01 remain responsible for resolving the explicit open questions before production-shaped content authoring.


## Current integration candidate — REV-03 wording and dependency pins

This section records the candidate that received independent exact-revision review.

- Author fix commits: `0ad6bbf9424fb6e5492fa67e7e1d51e2b59bb67b` (REV-03 wording) and `624ec1301167e3ec7dfd2fd25c6b4dfebe8b3349` (fixture and packet handoff).
- Current graph candidate revision: `db8b250b4783123d48b17ae7cdd57bb89bf644f6`.
- Current graph Git blob: `a7816e5112ce01ac8096f0255e2226f4c35e058c`.
- Current graph SHA-256: `c6ad3e04bc82093c5f63ca0bac121c7248f1e9b3ab5197ce10a44ea2ecff9f8e`.
- The graph now states that the example `Edition.status` is internal release-manifest metadata, not learner-pack content, and frames schema/projection enforcement as a downstream ARC-00/ARC-01 handoff rather than a policy conflict. The source snapshot now points to the exact accepted DISC-01 brief and review packet merged by PR #20.
- `git diff --check` and the relative Markdown-link scan pass. The pinned Day 08 JSON payload and sidecar are included in this integration branch, with their expected hashes recorded above. Substitute reviewer `/root/disc05_integration_reviewer` completed the exact-candidate review and packet evidence recheck below.
- The issue remains open until this recheck and a task-scoped PR complete.

### Substitute independent exact-revision recheck

- **Reviewer:** `/root/disc05_integration_reviewer` (substitute data-model/portability reviewer; did not author the graph or candidate packet before this review).
- **Reviewed candidate head:** `529609525f5fbcd863892dde5dc20aeb9afbc476`.
- **Reviewed graph commit:** `db8b250b4783123d48b17ae7cdd57bb89bf644f6`; Git blob `a7816e5112ce01ac8096f0255e2226f4c35e058c`; SHA-256 `c6ad3e04bc82093c5f63ca0bac121c7248f1e9b3ab5197ce10a44ea2ecff9f8e`.
- **Reviewed packet before this evidence addition:** Git blob `c657cc3f9d342c5bf82489e0dd2f77b2b0127100`.
- **Dependency verification:** at accepted DISC-01 merge `d285fe6258ee086b6498f9bfa04bed80b82d0de7`, learner brief blob/hash are `8d8ef6b04584b8967a64e001d42029eb314b7137` / `1c6c5cd1142aa04143599876dd9e64332f7ad0318552417da52775324a89f4aa`; review packet blob/hash are `2e9b975feb9ca261782b51e0875ae8cd8b342adc` / `630f3c2e3d2b4f4ae538442be3f5008ee1060a097c0691df75bb315233b60afe`. Both match the accepted revision.
- **Fixture verification:** Day 08 payload and sidecar are present. Payload Git blob/SHA-256 are `5dcee7c081342ce16af39305197e8137e61a90e8` / `4f52de72213e32975c1f312c35b2a85061d815648db4ad95f6d7e137913877f4`; sidecar Git blob/SHA-256 are `4af84d76b2adff62f6c1efbc8a3df78da7dfd6fe` / `f8c794575a8cc5a6f39cc1610ad3ee2070a97ffd74fd342dda0d908d86820df9`. Sidecar payload hash matches the JSON bytes. Exact fixture IDs map to the graph; the template reference remains explicitly unresolved pending ARC-03 and ARC-00/ARC-01.
- **Relationship, portability and scope review:** relationship directions, proposed cardinalities, source-of-truth candidates, version boundaries and separate progress/provenance entities are explicit. `PuzzleInstance.templateRef` is versioned and resolves against the supported registry. Static-pack projection excludes internal review/workflow metadata; the `Edition.status` example is clearly internal release-manifest metadata, with learner-projection enforcement handed to ARC-00/ARC-01. No Day 08 production, Malay-editor, learner, rights or release approval is implied.
- **Checks run:** both fixture JSON files parse; relative Markdown links in the graph and packet resolve (16 links, 0 missing); `git diff --check` passes for the candidate changes.
- **Findings:** `DISC-05-REV-01` remains **ADDRESSED** (template relationship and unresolved Day 08 mapping are present); `DISC-05-REV-02` remains **ADDRESSED** (prior independent review identities, exact revisions, findings and rechecks are durably recorded); `DISC-05-REV-03` is **ADDRESSED** (internal-manifest wording and ARC-00/ARC-01 enforcement handoff are accurate). No new blocking or non-blocking findings.
- **Verdict:** PASS for this candidate documentation and its data-model/portability mapping only. This does not approve production content, schema freeze, rights, Malay accuracy, learner validation or release.

### Same-reviewer evidence-only recheck

- **Reviewer:** `/root/disc05_integration_reviewer`.
- **Reviewed packet commit:** `1b7f71aba12ef2ef7607db8b7113afbe274de899`; packet Git blob `af91d5936870ffbf2ef664476ab6581ffdeee8de`.
- **Recheck:** PASS. The evidence addition records the candidate head, correct graph commit/blob/hash, accepted DISC-01 dependency pins, fixture blob/hash identities, checks, finding dispositions and scope limits. The graph and fixture content did not change. `git diff --check` passes for the evidence commit; no new findings.

### Status wording cleanup recheck

- **Reviewer:** `/root/disc05_integration_reviewer`.
- **Reviewed packet commit:** `d81142ccd70f359c34d2cd1f6f823662279fec72`; packet Git blob `2bbadd9395d5332c2d9df14932b68177f3219241`.
- **Recheck:** PASS. The top-level status now reflects the exact candidate PASS, and the current-candidate section identifies the substitute reviewer without pending-review language. Historical review notes remain intact. Graph and packet relative Markdown-link scan: 15 links, 0 missing. `git diff --check` passes. No new findings.
