# ARC-04 author handoff

Issue [#29](https://github.com/benyue1978/fun-withus-bm-boleh/issues/29) requests the progress and local research port contract. Output is [progress-and-event-ports.md](../../docs/architecture/progress-and-event-ports.md). No runtime adapter or research participation is delivered.

Seed revision `653a27798e1c84c16524cb4e90ef2f8c0a607fb7`

| Path | Git blob | SHA-256 |
| --- | --- | --- |
| `docs/design/PRODUCT_AND_ENGINE_ARCHITECTURE.md` | `12d8a04dce2964bd86d26bd75c54abb19859d107` | `d5ca46c07a624a95e6ddc267ab47d6e3a1b30b5c2f407465b0881244ce63fa94` |
| `docs/planning/01-portable-architecture.md` | `054c569c4cd9b07b267cf718b9d1f1559752444a` | `6cb8861b22e2a0d6c22256b13b8f12c8e41c1812ae239247cdd0d83932106e42` |

The issue has no backlog dependency. The pinned seed and portability map are source inputs; the current portability map may have later changes. Independent engineering/DX recheck remains pending. Reviewer should check the outcome transitions, consent and event field restrictions, D7 calendar boundaries, separation of exports, and absence of network paths against the pinned inputs and current contracts. Runtime conformance belongs to the later adapter task.

## Author fix references

| Finding | Disposition for independent recheck |
| --- | --- |
| ARC04-R01 (S2) | Added durable revocation epoch, locked restart/export, cleanup and fresh-consent rules, including failed acknowledgement. See Optional local research port. |
| ARC04-R02 (S3) | Defined first-open anchor and unavailable/excluded metrics when consent is late. See session and activation rules. |
| ARC04-R03 (S3) | Corrected the seed Git blob above to the issue-pinned value. |
| ARC04-R04 (S3) | Pinned review-v1 revision and blob; specified stage 2 (+3 local dates) and conditional outcome validation. See D7 and transfer rules. |

| ARC04-R05 (S2) | Revised cold-start quarantine to offer informed reauthorization or discard, with atomic epoch/version/marker checks and no reuse of revoked data. Disclosed selection bias and unavailable metrics. Corrected the full review-v1 blob pin for R04. |

The author has proposed fixes. The independent reviewer records the recheck and closure.
