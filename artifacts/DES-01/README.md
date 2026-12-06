# DES-01 learner journey review packet

## Review state

**Scoped design-document approval recorded.** `/root/des01_reviewer` confirmed REV-01/REV-02 addressed, the durable-recording condition satisfied, and approved the DES-01 design documentation at the final evidence-only review recorded below. This does not claim implementation, learner validation, or runtime proof.

## Candidate artifact identity

| Artifact | Candidate revision | Git blob | SHA-256 |
|---|---|---|---|
| [`docs/design/LEARNER_JOURNEY_MAP.md`](../../docs/design/LEARNER_JOURNEY_MAP.md) | Candidate Git blob identity (commit recorded in task report) | `56b2f0d0ccb6659491f9f0e67101af0d76880257` | `27c2016ee7468b5a2e4e317f0d3fa1d16fba893db21f0c7851117fe11c7c0a23` |

The candidate is a design contract only. Its review scope is journey completeness, static relationship clarity, time-dependent boundary handoff, portability, recovery truthfulness, and adherence to learner/content boundaries. Runtime implementation, actual accessibility, usability, efficacy, qualified Malay-editor approval, rights clearance, and learner validation are out of scope and unproven.

## Accepted inputs

| Input | Accepted revision | Git blob | SHA-256 | Use |
|---|---|---|---|---|
| DISC-04 product decisions | `eabb6339c044ac14cd247e2f3c491670f23632d3` | `f9ea33b11ab3d3dc1eacb31dec4a3cdba213343e` | `c042ab1260f495022857ae0851d987cfdb32686963b8cb019602e43ddd654aea` | Learner/problem assumptions and time semantics |
| DISC-04 review packet | `eabb6339c044ac14cd247e2f3c491670f23632d3` | `2d01c4a036abbf060b6670461af1680306aca1ea` | `2c695485d5411ea10323ec25e3071adf99f49f80e1e67549712e0b74f10efda0` | Accepted decision evidence and limitations |
| MVP charter | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `3f457c4cb26c41d547c87ce89754add07a411dae` | `32dc83ccd21e28a4c088161cf8ac859df10d58c74a3f09fd9f8d8a1b2a00bfe4` | MVP boundaries, release dates and review-v1 rules |
| Subtitle Stage experience | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `666c09a1a640ebb11828b081a4ce86d60f94b762` | `fd3f34339c3a52ec2f9eb74a12143ffdbfa2b5b29b129a5f04298ac1dd24eff6` | Step/Spark interaction relationship |
| DESIGN.md | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `e5d0cef14db7090ec4e2ccd65258a6ec304b71e2` | `d8da7c7bb0ddf921b69c43944b0dfd8c85352a79c07c81122bcc227530258cad` | Design authority |
| ARCHITECTURE.md | `28d8d31f4f3ff37d62b42947e6c1d7aad8685e12` | `91f3566db88eca443733e6506c09a8c04d6da862` | `c8e46093a458b8cc7e9d190fc439c5d77ed1bca6d0926592c322e09682552d90` | Local-first persistence and recovery boundary |
| Candidate content entity graph (related source, not task dependency) | `483034b4e3174976c392e3b38a5659bb0b102e8a` | `933d2ad823ac1b5035d15c88272988072fb791ea` | `71f6abbda5e41647fb57b1124fdab4a2a4763841e3f9d649b6b700541958a319` | Static entity names/links only |

## Review record

| Reviewer role / ID | Exact candidate revision reviewed | Verdict | Findings and evidence | Disposition / fix reference | Independent recheck |
|---|---|---|---|---|---|
| `/root/des01_reviewer` | Initial review: head `c45b7a1943c55bf9b2528e89fada2673b5b5df0e`; journey blob `cd6824c950b501c3fdcabe04dade70a15c376780` / SHA-256 `cd7964d0226f544ab628504ed1a06b1e0d8aa06c4c7ac47316cca553de5f487e`; packet blob `eccac818c73f732353f9ebdcc66c64aca0e50800` / SHA-256 `dae3d98b8c2e752f88b8955dbe380579fef55125d2d42438ef13319c03918e09` | Changes requested | `DES-01-REV-01` (Important): incorrect recovery/empty-queue edges. `DES-01-REV-02` (Important): independent review evidence absent. | REV-01 fixed in `a50c797`; REV-02 recorded below. | Fix-round recheck below. |

### Same-reviewer fix-round recheck

- **Reviewer:** `/root/des01_reviewer`
- **Reviewed fix head:** `a50c7974c8274cf58499449dfd6f9cd6bb0cadc0`
- **Journey map identity:** blob `56b2f0d0ccb6659491f9f0e67101af0d76880257`; SHA-256 `27c2016ee7468b5a2e4e317f0d3fa1d16fba893db21f0c7851117fe11c7c0a23`.
- **Review packet identity at review time:** blob `a372af863b912f6b1afa6a062b8bf1164b14b0e4`; SHA-256 `c5f003175c58dee4517019f2579dec544f3b7acbc529dcc963342e1dfb1440a8`.
- **Verdict:** `DES-01-REV-01 ADDRESSED`; `DES-01-REV-02 ADDRESSED`; no new breakage. Review scope was design-document only. Reviewer did not rerun tests or hashes.
- **Disposition:** This packet entry met the reviewer’s durable-recording condition. The final evidence-only review below has since confirmed it.

### Final evidence-only review

- **Reviewer:** `/root/des01_reviewer`
- **Reviewed head:** `a2a643b77ff92cf587750983dd53f69ee2afae17`
- **Verdict:** `DES-01-REV-01` and `DES-01-REV-02` remain addressed; durable-recording condition satisfied; scoped approval of the DES-01 design documentation; no new breakage. Reviewer did not rerun tests or hashes.
- **New finding:** `DES-01-REV-05` (Minor): “Packet links ignored, untracked `.superpowers/.../progress.md`; fails in a fresh checkout.”
- **Disposition:** Deferred to final branch triage; not fixed by this evidence-only update.


`DES-01-REV-03` and `DES-01-REV-04` remain deferred and unaddressed, not fixed in this round. See the final-branch triage ledger at [SDD progress.md](../../.superpowers/sdd/2026-12-06-engine-foundations/progress.md).

The initial review also logged two Minor findings, deferred to final whole-branch triage and not fixed or claimed fixed here: `DES-01-REV-03` — generic puzzle path assumes single-choice input although the charter includes ordering and matching; make it template-specific. `DES-01-REV-04` — coverage verification is not reproducible from the task report because the exact script and required concepts were omitted. Record recheck findings with stable IDs, severity, evidence, disposition, fix commit/artifact reference, and same-reviewer recheck. The author must not review or close their own findings.

## Time-rule ownership

The map carries the accepted charter baselines: pack release at inclusive pack-local midnight in `Asia/Kuala_Lumpur`; review-v1 uses the saved profile timezone (initially Kuala Lumpur), next-date 05:00 first slot, +3 then capped +7 dates for correct unhinted review, +1 after wrong/hinted review, and defer before 20:00 to same-date 20:00 or at/after 20:00 to next-date 05:00. Existing absolute due/defer instants are not rewritten on timezone change. The map does not define deterministic timezone/DST/clock/tie-order vectors. ARC-05 owns those vectors; they are pending and must be reconciled before freezing engine behavior.

## Scope and limitations

- Journey contract only; no runtime/UI code or runtime test evidence.
- Local-first pure frontend; no backend, account, or cloud sync.
- Learner projections contain released content and learner progress only. Agent author/review/rights/release evidence stays in repository/build artifacts and cannot appear in pack, browser storage, learner copy, DOM, or accessibility tree.
- Adult/English-reading assumptions remain provisional. No participant or qualified editor validation is claimed.
