# DISC-05 — Candidate content entity graph

**Issue:** [#24 — DISC-05](https://github.com/benyue1978/fun-withus-bm-boleh/issues/24). **Status:** The prior graph candidate received scoped data-model approval at fix head `c9d747b15657def4bf8572d7ca1eb6d105d1ed50`. This integration candidate corrects the deferred editorial-status wording finding and awaits independent exact-revision recheck. Issue #24 is open. No Day 08 production-content or production-schema approval is implied.

## Accepted dependency

| Dependency | Exact accepted revision | Git blob | SHA-256 |
|---|---|---|---|
| [DISC-01 learner brief](../../docs/research/learner-brief.md) | `9611947c54529ac3ca87545b688837b740c699e8` | `2a714b7f151a3189a3baac2927334481d7d3fbb9` | `35c9f1b5e7fd459a014e00e74e316f195a65d19ac5a4ba9cb0fb72014c9f0240` |
| [DISC-01 accepted review packet](../DISC-01/README.md) | `2717bf5dae08ebd78ea22b1f166476cebbef4d67` | `f1ea59b6f7f26374eb4ee39c8d209e29a3feae02` | `c90456d97bdbe7b26e89a3a96acdb192b440de107281ed0c5669fda71721764d` |

DISC-01's adult/English-reading learner profile remains an assumption. It does not imply a human learner study or approve this graph's sample content.

## Candidate deliverable

- Graph: [content entity graph and provenance map](../../docs/architecture/content-entity-graph.md)
- Candidate graph Git blob: `933d2ad823ac1b5035d15c88272988072fb791ea`.
- Candidate graph SHA-256: `71f6abbda5e41647fb57b1124fdab4a2a4763841e3f9d649b6b700541958a319`.
- Exact candidate content commit: `4786fe785e65dd0e08a525632440aca61e90751f`.
- The graph source snapshot and Day 08 fixture/manifest blob/hash identities are listed in the graph document. The fixture remains design-only.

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


## Integration triage candidate — REV-03 wording fix

- Fix commit: `0ad6bbf9424fb6e5492fa67e7e1d51e2b59bb67b`.
- Updated graph Git blob: `b3bea778f47d03f2b3e001698ab0598354a74209`.
- Updated graph SHA-256: `ecab0e6e20290d52d1abd40eee26c4b1d165c689d5ec4c2c0f68c1e123702e55`.
- The graph now states that the example `Edition.status` is internal release-manifest metadata, not learner-pack content, and frames schema/projection enforcement as a downstream ARC-00/ARC-01 handoff rather than a policy conflict.
- `git diff --check` and the relative Markdown-link scan pass (46 links, 0 missing). The pinned Day 08 JSON payload and sidecar are included in this integration branch, with their expected hashes recorded above. Independent data-model recheck of this exact candidate and packet is pending; `/root/disc05_reviewer` from the original run is unavailable in the active session, so a documented independent substitute will review the final candidate.
- The issue remains open until this recheck and a task-scoped PR complete.
