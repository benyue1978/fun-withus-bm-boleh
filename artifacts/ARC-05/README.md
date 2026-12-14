# ARC-05 — Review calendar and due-order evidence

## Review status

**Independent temporal-logic review passed for the pinned candidate.** The time rules and exact vectors are design/engine contract examples, not implemented-runtime, learner, cognitive-science, or efficacy evidence.

## Candidate artifact identity

| Artifact | Candidate revision | Git blob | SHA-256 |
|---|---|---|---|
| [`docs/architecture/review-v1.md`](../../docs/architecture/review-v1.md) | `a7bbf429f7fc0f27e9ba6b6d5a978d424255bd92` | `5e725c412b4c154f6739ba535dd1fa2ebc44823b` | `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` |

## Accepted inputs

| Input | Accepted revision | Git blob | SHA-256 |
|---|---|---|---|
| DISC-04 product decisions | `f11e53f011614bececeba76b646673e8898ad0b0` | `14c505c651d78da4af5c4b7c78e1874ed442f069` | `0dba47a2094aace02698cfa6b6ce48de59c4413c27ab8945816f5c27afe97f99` |
| DISC-04 review packet | `f11e53f011614bececeba76b646673e8898ad0b0` | `0002f1f9a2ebb9d8e676a154d6386bc7f5b364b4` | `922d2e36b64d8060208ea8012339fd93fd61d68c3d4a3759b237f0dcec29fc9e` |
| MVP charter | `f11e53f011614bececeba76b646673e8898ad0b0` | `97a13b86b9d3ae92e45a62a0e1071ae5d3d67789` | `73430bded3542a85e20b5dd68f86cc8600fec1742fc4da393bea8fd450008ecd` |
| Portable architecture map | `d07d4644a1ef85c5ed98f8cf6322e8ce141d2af7` | `467121b6cce819554d8a5a0f6a22fbf3a2d4fb7e` | `adf041f8c8c1afa567e065653848faeb16f1267860247b26e3f99f07b6aca7e3` |

The packet revision is pinned externally in Issue #30 after the independent review passed on the candidate and the final same-reviewer packet consistency recheck. PR CI and integration checks remain separate gates.

## Review checklist and finding record

The reviewer must check boundary equality, local-date anchoring, interval cap/reset, defer behavior, forward/backward clock handling, timezone change, DST gaps/folds, rule-version persistence, stable tie order, Day 30 backlog, revision/withdrawal behavior, portability of injected inputs, and the rights/offline limitation.

| Reviewer role / ID | Exact candidate revision | Verdict | Finding IDs/severity/evidence | Disposition/fix reference | Independent recheck |
|---|---|---|---|---|---|
| Independent temporal-logic reviewer, not author | `54526634561adeffeee052472f6d4969b18061a7` (candidate artifact unchanged) | PASS | No findings. Independently checked R01–R29 arithmetic/semantics and focal conversions using Python 3 `zoneinfo`; exact candidate artifact SHA-256 verified. Checks include inclusive release/due/defer boundaries, local-date anchoring/cap/reset/late answers, max high-water clock behavior, immutable due instants across zone/rule changes, NY gap/fold, tie ordering, Day 30/backlog, prompt version pinning/migration/withdrawal, and offline-rights limit. | No fix required. Scope pass is contract consistency only; no runtime implementation, learner, rights clearance, or release approval. | Not applicable; no findings. |

### Independent review evidence (2026-12-14)

- Reviewer checked out exact candidate `54526634561adeffeee052472f6d4969b18061a7`; `docs/architecture/review-v1.md` SHA-256 is `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` (matches pinned blob/revision). Review packet candidate input SHA-256 before this review was `626cab6e5e20f9fd41f0665ca162bb68ced4710b2e81de894ebf0ae81ee2c4b6`.
- Reproducible checks: Python 3 standard-library `zoneinfo` conversion of Kuala Lumpur release/defer and schedule instants and New York 2025 spring/fall instants; explicit `fold=0/1` round-trip inspection showed 01:30 fold candidates at 05:30Z/06:30Z, and 02:30 gap normalization requires selecting first valid instant 03:00/-04 (07:00Z), consistent with stated policy. Hand recalculation confirmed day additions are calendar dates, not 24-hour offsets. `git diff --check` passed; artifact SHA-256 checked with `sha256sum`.
- Semantic review: max(now,lastObserved) prevents rollback from un-dueing a due item; forward jump can expose overdue queue without fabricating events. Profile timezone changes relabel fixed absolute due instants and apply only to future event-date calculations. tzdb changes preserve prior instants and version future events. Queue tuple ordering and ASCII tie-break are deterministic. Day 30 release remains independent from oldest incomplete edition. Revisions remain version-pinned unless immutable migration is recorded; withdrawal does not imply completion or substitution. Offline clients cannot receive revocation, and text rights must permit cache retention or public release remains blocked. Inputs (UTC instant, zones, high-water instant, rules version) and chosen resolution make the contract portable, while actual runtime must supply pinned/versioned rules.
- Findings: none (PASS). Static contract and vector review only; no runtime implementation correctness, rights clearance, editorial approval, or learner evidence is established.

## Author verification

- IANA source review: release history identifies `2026f` as the latest release on 2026-12-14. The versioned `northamerica` file specifies US transitions at 02:00 local and (from 2007) the second Sunday in March / first Sunday in November. The versioned `asia`/`backward` files map `Asia/Kuala_Lumpur` to `Asia/Singapore` and show the current +08 rule. Primary source links are in the decision record.
- Local conversion cross-check: Python standard-library `zoneinfo`, installed data `2026e-rearguard`, matched every printed historical New York 2025 and Kuala Lumpur 2026 UTC/local boundary used in R01–R22. The source data version is recorded; the current IANA 2026f files were separately checked for the governing historical rules.
- Relative Markdown links in `docs/README.md`, this record, and `artifacts/ARC-05/README.md`: 0 missing.
- `git diff --check`: passed.
- No runtime code or scheduler tests are part of this documentation task. Independent temporal review passed on the pinned candidate; GitHub PR CI and integration checks remain separate gates. The exact time vectors are the future engine conformance oracle.

### Final packet consistency recheck

- Same reviewer rechecked that the recorded PASS is attached to candidate `54526634561adeffeee052472f6d4969b18061a7`, and that the scope limits distinguish the completed independent temporal review from outstanding PR CI/integration and implementation evidence. The schedule contract was not changed.
- `git diff --check`: passed. Packet-only change; no new temporal findings.
- Final evidence commit: `168b3f32cb62ac755f9f2dfdecb94cbb9c6218d9` (review evidence commit). The final packet identity is pinned in Issue #30 after this evidence commit.

## Scope limits

This packet does not establish learner preference, schedule usefulness, learning efficacy, implementation correctness, language/editorial approval, rights clearance, or release authorization. An offline static client cannot receive a withdrawal update while disconnected; rights terms must cover that retention or public distribution stays blocked.
