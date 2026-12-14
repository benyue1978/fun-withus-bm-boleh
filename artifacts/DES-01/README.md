# DES-01 learner journey review packet

## Review state

**Accepted after same-reviewer recheck** for map candidate `86d2fa93f75f4eae37dfb106818605ab00f4c603` (map blob `97d9079d9c2463b8aedda187620c7b17c10bf710`, SHA-256 `7e51734ca6ca09b9cc60fe68c17f22ea220ac7495be6fd39fc0adf0b84a4e213`). The previous map candidate was accepted after REV-03 through REV-06 closed; this update applies the now-accepted ARC-05 contract and preserves the design-contract scope, not implementation, learner validation, or runtime proof.

## Candidate artifact identity

| Artifact | Candidate revision | Git blob | SHA-256 |
|---|---|---|---|
| [`docs/design/LEARNER_JOURNEY_MAP.md`](../../docs/design/LEARNER_JOURNEY_MAP.md) | `86d2fa93f75f4eae37dfb106818605ab00f4c603` | `97d9079d9c2463b8aedda187620c7b17c10bf710` | `7e51734ca6ca09b9cc60fe68c17f22ea220ac7495be6fd39fc0adf0b84a4e213` |

Coverage verifier `scripts/verify_des01_coverage.py` at the same author candidate commit is blob `c76a6937ff86568c4bf50014900c5539e0ddf437`, SHA-256 `755ad89dc4d34026917188abfb106d2308d5bfaaabce23b5c5bbf5a8c8b7a18f`. The review packet itself is versioned and pinned externally in Issue #25.

The candidate is a design contract only. Its review scope is journey completeness, static relationship clarity, time-dependent boundary handoff, portability, recovery truthfulness, and adherence to learner/content boundaries. Runtime implementation, actual accessibility, usability, efficacy, qualified Malay-editor approval, rights clearance, and learner validation are out of scope and unproven.

## Accepted inputs

| Input | Accepted revision | Git blob | SHA-256 | Use |
|---|---|---|---|---|
| DISC-04 product decisions | `f11e53f011614bececeba76b646673e8898ad0b0` | `14c505c651d78da4af5c4b7c78e1874ed442f069` | `0dba47a2094aace02698cfa6b6ce48de59c4413c27ab8945816f5c27afe97f99` | Learner/problem assumptions and time semantics |
| DISC-04 review packet | `f11e53f011614bececeba76b646673e8898ad0b0` | `0002f1f9a2ebb9d8e676a154d6386bc7f5b364b4` | `922d2e36b64d8060208ea8012339fd93fd61d68c3d4a3759b237f0dcec29fc9e` | Accepted decision evidence and limitations |
| MVP charter | `f11e53f011614bececeba76b646673e8898ad0b0` | `97a13b86b9d3ae92e45a62a0e1071ae5d3d67789` | `73430bded3542a85e20b5dd68f86cc8600fec1742fc4da393bea8fd450008ecd` | MVP boundaries, release dates and review-v1 rules |
| DESIGN.md | `f11e53f011614bececeba76b646673e8898ad0b0` | `fa72e571c544cb473a1efb3b638d598de17d3c8c` | `41983a920396c3ac5b609e101a48131bd4d8be4683dcd8f8d2600c0d73f15e6e` | Design authority |
| ARCHITECTURE.md | `f11e53f011614bececeba76b646673e8898ad0b0` | `6ed6a487dfb39c91212e9e2471b1ce0324fe916e` | `17bd01838756278d4125c3ad2605fe6b5d11d1ebba3efa141caef78610d51fe2` | Local-first persistence and recovery boundary |
| Portable architecture map | `f11e53f011614bececeba76b646673e8898ad0b0` | `467121b6cce819554d8a5a0f6a22fbf3a2d4fb7e` | `adf041f8c8c1afa567e065653848faeb16f1267860247b26e3f99f07b6aca7e3` | Portable boundaries and offline model |
| ARC-05 `review-v1` contract | `f06f98c09303ceb1b7604114a5c4f28461a55efa` | `5e725c412b4c154f6739ba535dd1fa2ebc44823b` | `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` | Accepted release/review boundaries, due instants, clock and timezone vectors, stable queue ordering, and prompt-version time behavior |
| ARC-05 temporal review packet | `f06f98c09303ceb1b7604114a5c4f28461a55efa` | `4f3196dd82e8a7539e866e60735f26a3456c4583` | `b4d4bcc6f15e2f77201ada34602fcaacf437b4678a250c2818e3141d8cf63521` | Independent temporal review and scope limitations |

## Review record

| Reviewer role / ID | Exact candidate revision reviewed | Verdict | Findings and evidence | Disposition / fix reference | Independent recheck |
|---|---|---|---|---|---|
| `/root/des01_reviewer` | Initial review: head `c45b7a1943c55bf9b2528e89fada2673b5b5df0e`; journey blob `cd6824c950b501c3fdcabe04dade70a15c376780` / SHA-256 `cd7964d0226f544ab628504ed1a06b1e0d8aa06c4c7ac47316cca553de5f487e`; packet blob `eccac818c73f732353f9ebdcc66c64aca0e50800` / SHA-256 `dae3d98b8c2e752f88b8955dbe380579fef55125d2d42438ef13319c03918e09` | Changes requested | `DES-01-REV-01` (Important): incorrect recovery/empty-queue edges. `DES-01-REV-02` (Important): independent review evidence absent. | REV-01 fixed in `a50c797`; REV-02 recorded below. | Fix-round recheck below. |

## Historical reviews and author disposition

Historical reviews addressed REV-01/02 on the prior candidate only. They are not approval of this revision. The prior reviewer deferred these findings:

| Finding | Severity | Evidence | Author disposition in this candidate | Independent recheck |
|---|---|---|---|---|
| DES-01-REV-03 | Minor | Generic J-05 described mutually exclusive choices although the accepted charter supports ordering and matching too. | Replaced with J-05a single-choice, J-05b ordering, J-05c matching. | Rechecked on `77975b2`: closed; three interaction paths remain explicit and distinct. |
| DES-01-REV-04 | Minor | Earlier report omitted an exact reproducible coverage command/concept list. | Added `python3 scripts/verify_des01_coverage.py`, fixed required concept set and stable success output to map and script. | Rechecked on `77975b2`: closed; exact command passes 10/10 concepts and 28/28 transition rows. |
| DES-01-REV-05 | Minor | Packet linked ignored `.superpowers/.../progress.md`, unavailable in a clean checkout. | Removed all scratch links; this tracked packet contains the evidence and disposition. | Rechecked on `77975b2`: closed; tracked packet has no scratch-file dependency. |

The portable handoff is tracked here: exact inputs, candidate hashes, command and outcome, boundaries and open independent review status. No `.superpowers` artifact is required.

## Author verification

The coverage command verifies required concept-to-transition IDs and titles in the tracked route table; it is a deterministic structural check, not a semantic journey review. These commands were freshly run on the author worktree after the current map, packet, and coverage-script edits:

- `pnpm install --frozen-lockfile` — passed; lockfile was current.
- `python3 scripts/verify_des01_coverage.py` — `DES-01 coverage: 10/10 concepts present; 28/28 transition rows valid`.
- `pnpm lint` — passed.
- `pnpm typecheck` — passed.
- `pnpm unit` — passed; 2 files, 9 tests.
- `pnpm content-audit` — passed; `smoke-pack@smoke-pack-1`.
- `pnpm build` — passed.
- Relative Markdown links in `docs/README.md`, this map, and this packet — 0 missing.
- `git diff --check` — passed.

These results were rerun after the ARC-05 alignment on author candidate `86d2fa93f75f4eae37dfb106818605ab00f4c603`. They establish repository and structural checks only, not semantic journey completeness or learner usability; independent recheck of this dependency update is pending.

## Time-rule ownership

The map carries the accepted charter baselines and defers exact behavior to ARC-05 `review-v1`: inclusive pack-local midnight in `Asia/Kuala_Lumpur`; review dates in the saved profile timezone; next-date 05:00 first slot; +3 then capped +7 dates for correct unhinted review; +1 after wrong/hinted review; defer before 20:00 to same-date 20:00 or at/after 20:00 to next-date 05:00; and preservation of absolute due/defer instants across timezone changes. The accepted vector contract also specifies DST resolution, clock high-water handling, stable queue order, Day 30/backlog, and revised/withdrawn prompt behavior. This map does not claim the runtime implements those vectors.

## ARC-05 accepted alignment update

ARC-05 PR #39 was merged to `main` at `f06f98c09303ceb1b7604114a5c4f28461a55efa`; the exact contract and review-packet blobs are listed in Accepted inputs. The journey map now links that contract, distinguishes accepted design vectors from future runtime acceptance evidence, and updates the relevant journey and recovery text. The runtime scheduler, displayed timezone labels, persistence/reload behavior, offline recovery, and accessible UI remain unimplemented and unverified. The same independent reviewer rechecked this exact map revision; evidence is recorded below.

## Scope and limitations

- Journey contract only; no runtime/UI code or runtime test evidence.
- Local-first pure frontend; no backend, account, or cloud sync.
- Learner projections contain released content and learner progress only. Agent author/review/rights/release evidence stays in repository/build artifacts and cannot appear in pack, browser storage, learner copy, DOM, or accessibility tree.
- Adult/English-reading assumptions remain provisional. No participant or qualified editor validation is claimed.


## Portable verification and handoff

- The exact command, coverage mapping, and fresh results are listed above. It is a structural check, not a semantic journey review.
- The journey, packet, and coverage script are tracked artifacts; no ignored scratch files are required. No UI/runtime/a11y/learner evidence is claimed.

## Independent review detail — `DES-01-REV-06`

- **Severity:** Minor.
- **Lens:** Static relationships and cross-template journey consistency.
- **Evidence:** In the exact candidate map, the static relationship table says each step binds its “choices” (line 24). J-05b and J-05c correctly introduce ordering and pairing responses (lines 83–84), but the shared outcome transitions still say “correct choice” and “incorrect choice” (lines 86–87). This wording leaves the shared response/result model inconsistent with the newly explicit non-choice templates and can be read as requiring a choice-set contract.
- **Disposition:** Author fix applied at `eff48380430f2156535fbb0a65c0f2c2e79d8438`: shared steps now bind declared input and accepted-response contracts; transitions use response/answer-variant language and no longer describe every template as a choice.
- **Fix reference:** [`docs/design/LEARNER_JOURNEY_MAP.md`](../../docs/design/LEARNER_JOURNEY_MAP.md), static relationship, Puzzle state, J-06–J-08, J-13–J-14, and accessibility handoff.
- **Independent recheck:** Closed by `/root/des01_final_reviewer` on `77975b21bc911ded9a1bf3a8fd6a5637ac8da6bd`; all three template response paths were checked.

## Same-reviewer evidence revision

Latest ARC-05 alignment recheck: candidate map commit `86d2fa93f75f4eae37dfb106818605ab00f4c603`, branch review head `59b5021d04da43534257a1da9bef6a071aea241d`; map blob `97d9079d9c2463b8aedda187620c7b17c10bf710`, SHA-256 `7e51734ca6ca09b9cc60fe68c17f22ea220ac7495be6fd39fc0adf0b84a4e213`. Accepted ARC-05 merge `f06f98c09303ceb1b7604114a5c4f28461a55efa`; contract blob `5e725c412b4c154f6739ba535dd1fa2ebc44823b` / SHA-256 `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2`; packet blob `4f3196dd82e8a7539e866e60735f26a3456c4583` / SHA-256 `b4d4bcc6f15e2f77201ada34602fcaacf437b4678a250c2818e3141d8cf63521`. Verdict: accepted; no new findings; REV-03/04/05/06 remain closed.

- Review head: `77975b21bc911ded9a1bf3a8fd6a5637ac8da6bd`.
- Evidence-only review commit: `ae4d13a613c59f5c607b61789a080b3357603c97`.
- Review packet at that commit: blob `e3b8b9ab75beea771ebafc2fa4e8ae556f4634ea`; SHA-256 `1ad8f689a5436cf2496ed5f9695fd8dfd9b356e67f622e8a853aefc73c01b4c4`.

## Independent reviewer lenses and checks

Rechecked exact ARC-05-aligned map candidate `86d2fa93f75f4eae37dfb106818605ab00f4c603` from branch head `59b5021d04da43534257a1da9bef6a071aea241d`; verified its map, verifier, packet, and docs index; compared issue #25’s accepted input pins and acceptance criteria against the candidate. Lenses: static content/progress relationship model; first/current/daily, retry/hint, Spark/save, due/empty review, missed-day catch-up, Archive, offline/cache and save-recovery journeys; time ownership and ARC-05 handoff; learner versus internal production-state boundary; portability/local-first boundary; accessibility requirements versus evidence; and deferred REV-03/04/05 closure plus REV-06 fix. Scope excludes runtime behavior, usability, accessibility conformance, learner validation, qualified Malay-editor approval, content truth, rights clearance, and ARC-05 deterministic vectors, which remain design/engine conformance oracles rather than implementation evidence.

- `python3 scripts/verify_des01_coverage.py` — passed: `10/10 concepts present; 28/28 transition rows valid`.
- Relative Markdown links in `docs/README.md`, the journey map, and this packet — 0 missing.
- `git diff --check origin/main...HEAD` — passed for the candidate branch.
- Candidate SHA-256 recomputed from the immutable commit object — matches the map pin above.

The time model matches accepted ARC-05 boundaries for release and due inclusivity, 05:00/20:00 scheduling, timezone changes, DST gap/fold, clock high-water, queue ordering, Day 30/backlog, and prompt migration/withdrawal. Accessibility language is stated as future requirements and explicitly not conformance evidence. Learner progress remains local-first and distinct from author/reviewer/rights/release workflow evidence. The initial report of a candidate mismatch was withdrawn after `git show` of the pinned commit confirmed matching content and hash; it is not a finding.

## Final ARC-05-aligned independent recheck

`/root/des01_final_reviewer` rechecked the exact aligned journey map commit `86d2fa93f75f4eae37dfb106818605ab00f4c603` from branch review head `59b5021d04da43534257a1da9bef6a071aea241d`. The map blob and SHA-256 are pinned above. The reviewer verified the map, coverage verifier, review packet, docs index, Issue #25 input pins, and acceptance criteria. Result: **accepted, no new findings**; REV-03/04/05/06 remain closed. Reviewer evidence was recorded in commit `d08d5197df14bc28fee733c28042e14e6249e2b7`.

Recheck lenses included static content/progress relationships; first visit, current/daily return, retry/hint, Spark save, due/empty review, missed-day catch-up, Archive, offline/cache and save recovery; clock/timezone/DST/order handoffs; learner/internal-state separation; portability; accessibility requirements versus evidence; and each prior finding. Coverage passed at 10/10 concepts and 28/28 transition rows, links resolved, and `git diff --check origin/main...HEAD` passed. The map remains a design contract only: this review does not establish implementation behavior, accessibility conformance, learner validation, qualified Malay review, rights clearance, content truth, or launch authorization.
