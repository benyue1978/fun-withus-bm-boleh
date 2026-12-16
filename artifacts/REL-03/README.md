# REL-03 · Public-beta eligibility ledger

Issue [#162](https://github.com/benyue1978/fun-withus-bm-boleh/issues/162) records the conditional external gates against the accepted REL-04 candidate. **Decision: NOT READY / BLOCKED for public beta.** The candidate is accepted only for local internal draft evaluation. This record authorizes no launch, content distribution, host setup, or deployment.

The machine-readable gate ledger is [eligibility.json](eligibility.json), bound by [SHA256SUMS](SHA256SUMS). Its author attestation records `/root/content_ops02`; the runtime does not expose a run ID. This is an authored decision record, not a cryptographic signature or external approval. The independent quality/release review and S3 recheck are recorded in the [PR #214 discussion](https://github.com/benyue1978/fun-withus-bm-boleh/pull/214).

## Decision and evidence boundary

REL-04 Issue #161 was independently reviewed by `/root/eng04_finish` at base `4eeae63c64e4aba5f88bdb5b805ebc9bb53be878` and merged as `8d7e03ccabdf123681406e1cc85236d9e6d4c564` (PR #213 reviewed head `6209b21ca987f533bc5f4093bdf8b544ebf49458`). Its report SHA-256 is `862c34dba12d9e7a7310235e5aa6460e5a7309bd01446f2c8e7e74096a98f0d9`; the independent review comment is [recorded on PR #213](https://github.com/benyue1978/fun-withus-bm-boleh/pull/213#issuecomment-7755785844). REL-04 says **complete for local internal draft evaluation only** and explicitly blocks public beta.

The repository is currently **PUBLIC** (`gh repo view` reported `visibility=PUBLIC`), so candidate files are externally accessible. The candidate is not confidential by virtue of its internal-only status. Visibility does not grant rights or clear distribution.

The effective candidate pins are pack `content/packs/bm-boleh-internal-v1.json` SHA-256 `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22`, runtime candidate/config `d973107acce3d766f29357a829fbd0ea329c7625d02716581dad17c020dc8c37`, learner projection `476bc70130f83e3b7e87edcbf673737c4b52f457233021d3f8be7cde06f81c70`, and evaluator `329bc3dab7499676191062b6a509f7191cd0a775c4cbf874f9510e1f2ea67bba`. `artifacts/CNT-18/rights-scope.json` (SHA-256 `1bd6135d04d98bc7c643ace65a724cf8332501f4735010e1ff5d9a568887d904`) records 22 original materials, 140 source scopes, `publicRelease: blocked`, and `originalCopyPublicClearance: not-established`. Source licenses cover only scoped lexical facts/references; original examples, tasks, and narratives still need clearance.

## External gate status

| Gate | Status | Evidence / missing evidence |
| --- | --- | --- |
| Original-content rights | **Blocked** | CNT-18 rights scope is not established for public use. Missing rights-owner permission for every original asset and intended public distribution. |
| Qualified Malay editor | **Blocked** | EXT-01 says availability is unconfirmed and no real recruitment/review is recorded. The review brief is not approval. Missing qualified per-item and synthesis decision manifest bound to the candidate. |
| W1 discovery | **Not performed** | Charter calls for 8–10 target learners, anonymized needs/habits/language-context evidence and changed assumptions. No completed study report or participant findings are present. |
| W2 concept test | **Not performed** | Charter calls for 5–8 learners comparing the same task across three concepts. No sample, comprehension/preference report, or design decision is present. |
| W8 formative usability | **Not performed** | Charter calls for 8–10 learners and core-journey/responsive observations, including keyboard/screen-reader or low-vision perspectives where recruitable. ACC-01 implementation evidence is not participant or AT validation. |
| W10–11 closed beta | **Not performed** | Charter calls for 20–30 real external learners over 14 days and funnel, delayed-transfer, data-loss, and qualitative evidence. No enrollment, consented observations, or beta synthesis is present. |
| Consent/privacy operations | **Blocked; not ready to recruit** | BETA-01 consent, participant instructions, support, minimization, retention and withdrawal package is absent. The local-only event architecture is not an approved study protocol. |
| Real participant metrics | **Unavailable, not zero** | No consented participant dataset/report. Proposed task success ≥80%, activation ≥70%, D7 return ≥25%, and delayed transfer ≥70% cannot be evaluated. No `n/N` is claimed. |
| Content traceability | **Pass for internal structural audit only** | REL-04 accepted the CNT-18/QA-04/PACK-02 audit for this internal candidate. This checks recorded sources, rights fields, versions and reviews; it does not clear original-content rights or authorize public distribution. |
| Assistive technology | **Not performed** | REL-04 retains QA03-R2 S4; no real screen-reader session or conformance assessment. Keyboard automation/static snapshots do not substitute. |
| Hosting and delivery | **Blocked; not authorized** | HOST-01 local config verification passes, but its report says hosted behavior remains unverified. No hosted route/CDN/header observation or deployment exists. |
| Explicit launch authorization | **Missing** | REL-04 explicitly does not authorize public release, content distribution, or deployment. This ledger does not grant authorization. |

The charter requirements are in `docs/planning/00-mvp-charter.md` (SHA-256 `73430bded3542a85e20b5dd68f86cc8600fec1742fc4da393bea8fd450008ecd`); release gates and risk criteria are in `docs/planning/04-quality-release-and-risks.md` (SHA-256 `347f09cb143105b16581e0a96baa782faa2d69556c6abb4135ea382a0cabe603`). Specific artifact hashes, paths, statuses and absent-artifact notes are recorded per gate in `eligibility.json`.

A scoped artifact inventory (`find artifacts docs/research -maxdepth 2 -type f` filtered for `BETA|LANG-|MET-|TRI-|GATE-01|participant|editor|rights|consent`) found planning/editor-brief and rights-scope records, but no BETA study, LANG approval, MET metrics, TRI findings, or accepted BETA-01 consent package. Planned backlog rows are not evidence that those outputs exist. No agent-simulated participants or invented results are used.

## Accepted review chain and findings

REL-04 depends on the accepted REL-02 #210 (`5e98a4db1f223ea0a4647976937c2bf765ddb0b7`, merge `6a0755c5155594d64cfc84fbd9d8e8436ef73144`, report SHA `f7f8ca62bdef78ee99726d5a4aa9fddee880bb21dcf0fde144d4649cd710cd70`), FIX-03 #211 (`4e7054c8405d199855f0966529eef4b140c57272`, merge `2f890633a8aab3b8244a78b069c6d923d976711e`, report SHA `211d8110547be318261928082cb84d5d493d036c7e92c0952a98c75cf4697e88`), and QA-05 #212 (`8a928e1f9fdbcfa8e943bb13ce12f8e2d73a6c57`, merge `4eeae63c64e4aba5f88bdb5b805ebc9bb53be878`, report SHA `3d21d2dc7d2d340e33eea4e3686dba0e31e31726559beffe46d0da61db4e630c`). REL-04 independently rechecked these records; full paths, heads, hashes and review provenance are in `eligibility.json` and `artifacts/REL-04/report.json`.

All four findings stay **deferred-open**; this ledger does not close them:

- `PACK02-R1` — S3: contemporary Malay register/naturalness and public rights for original copy remain unestablished; needs qualified editor and rights owner.
- `QA03-R1` — S3: entry bundle remains 1,117.07 kB minified / 155.40 kB gzip; performance follow-up remains.
- `QA03-R2` — S4: no real screen-reader or learner session; no conformance or learner validation claim.
- `HOST01-R1` — S3: hosted CDN routing/headers unobserved; no deployment authorized or performed.

REL-02, FIX-03, QA-05 and REL-04 report no unresolved blocking S1/S2 for the internal scope. That internal disposition does not imply the external gates passed.

## Verification and handoff

The initial review identified S3 finding `REL03-R1` because the first missing-artifact command used literal path ranges. This PR replaces it with explicit checks for all 13 gate directories. The independent review comment on this PR records the updated-head recheck. The commands used to establish this ledger are recorded in `eligibility.json`: queried Issue #162, queried PR #213 head/merge/state and repository visibility, recomputed the pinned REL-02/FIX-03/QA-05/REL-04/CNT-18/HOST-01 report hashes, and inventoried expected external gate artifacts. REL-04's own command record includes CNT-18 assembly/verification, QA-04/PACK-02 identity checks, reproducible build comparison, dependency-manifest checks and required CI/browser-smoke results; this task relies on those accepted exact-revision results rather than claiming new tests.

The ledger author is not the independent reviewer. Independent review and the REL03-R1 command fix recheck are recorded in the PR #214 discussion. A second S3, REL03-R2, corrected the stale review status and unclear finding summary. Its exact-head recheck is also recorded in the PR discussion. The four inherited findings PACK02-R1, QA03-R1, QA03-R2, and HOST01-R1 remain deferred-open. These documentation fixes do not resolve any external gate or authorize release. Any later public-beta decision requires the missing gate artifacts, exact candidate binding, independent rechecks, and separate explicit launch authorization.
