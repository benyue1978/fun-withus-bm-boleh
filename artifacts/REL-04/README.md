# REL-04 · Final independent internal acceptance

Issue [#161](https://github.com/benyue1978/fun-withus-bm-boleh/issues/161) rechecks every finding recorded by REL-02 and the QA-05 audit outcome against the accepted final candidate. The review was performed by `/root/eng04_finish` at base revision `4eeae63c64e4aba5f88bdb5b805ebc9bb53be878`, independently of the REL-02 and QA-05 authors. The runtime does not expose a run ID.

## Decision

**Complete for local internal draft evaluation only. Public beta remains blocked.** REL-02 recorded no blocking S1/S2 findings. QA-05 generated no new deterministic audit finding, and independently confirms byte equality for the candidate pack, learner projection, evaluator, and reproducible production tree. REL-04 rechecked all four REL-02 findings and retains them as deferred. No finding is marked fixed or resolved by this report.

The repository is **PUBLIC**, and candidate material is externally accessible. The public rights status for original content remains not established. Stating this exposure does not grant rights or make the repository private. No qualified Malay-editor approval, real learner study, real assistive-technology validation, or hosted delivery check is recorded. Deployment, public release, and content distribution are not authorized.

## Accepted dependencies

| Work | Accepted head / merge | Report SHA-256 | Evidence |
| --- | --- | --- | --- |
| REL-02 #210 | `5e98a4db1f223ea0a4647976937c2bf765ddb0b7` / `6a0755c5155594d64cfc84fbd9d8e8436ef73144` | `f7f8ca62bdef78ee99726d5a4aa9fddee880bb21dcf0fde144d4649cd710cd70` | [Independent review comment](https://github.com/benyue1978/fun-withus-bm-boleh/pull/210#issuecomment-7755044348) |
| FIX-03 #211 | `4e7054c8405d199855f0966529eef4b140c57272` / `2f890633a8aab3b8244a78b069c6d923d976711e` | `211d8110547be318261928082cb84d5d493d036c7e92c0952a98c75cf4697e88` | No-fix disposition; all four findings remain deferred |
| QA-05 #212 | `8a928e1f9fdbcfa8e943bb13ce12f8e2d73a6c57` / `4eeae63c64e4aba5f88bdb5b805ebc9bb53be878` | `3d21d2dc7d2d340e33eea4e3686dba0e31e31726559beffe46d0da61db4e630c` | Byte-equality audit; required CI and browser-smoke green |

Full dependency pins, source paths, report hashes, findings, and recheck evidence are in [report.json](report.json). The packet is bound by [SHA256SUMS](SHA256SUMS).

## Findings and remaining risks

| Finding | Severity | REL-04 disposition |
| --- | --- | --- |
| `PACK02-R1` | S3 | Deferred. Historical evidence does not establish current Malay register/naturalness. Public rights for original copy remain unestablished. Qualified Malay-editor and rights-owner review remain public-beta gates. |
| `QA03-R1` | S3 | Deferred. The fresh build still has a 1,117.07 kB minified / 155.40 kB gzip entry bundle. Performance assessment remains follow-up work. |
| `QA03-R2` | S4 | Deferred. No real screen-reader session, accessibility-conformance assessment, or learner session was performed. |
| `HOST01-R1` | S3 | Deferred. Hosted CDN behavior and response headers remain unobserved; no deployment was authorized or performed. |

QA-05's `newDeterministicAuditFindings` is empty. Its inherited findings are exactly the four above. Structural audits validate schema, recorded evidence, pins, and generated output; they do not establish semantic truth, qualified language review, legal rights, learner outcomes, or real assistive-technology behavior.

## Rechecks performed

On this worktree, `pnpm install --frozen-lockfile`, CNT-18 assemble and full verification, QA-04 portable and Git audits, PACK-02 Git and `--dist` verification, and a fresh fixed-ID production build passed. The fresh build reproduced all 27 path/byte-length/SHA-256 rows in REL-01 `verification.json` with zero mismatches and the same tree hash, `57dd65ff7ce6b8e1a82984b68ef8216f796b048e4a912151d26f251827891cfb`. Pack, projection, evaluator and runtime pins match the accepted reports. The QA-05 merged PR's required aggregate `ci`, lint, typecheck, unit, content-audit, build and browser-smoke checks all succeeded; REL-04 did not rerun the full browser suite.

The SHA manifests for REL-02, FIX-03, and QA-05 were checked in clean Git archives of their exact accepted merge revisions. REL-02/FIX-03 manifests intentionally pin the older backlog bytes; checking them against this later worktree reports only the expected backlog drift. The QA-05 manifest passes at its accepted merge. Exact commands and results are recorded in [report.json](report.json).

The REL-04 row already exists in [the task backlog](../../docs/planning/03-task-backlog.md). No code, source content, pack, projection, runtime, or deployment configuration was changed for this acceptance report. This record grants no outside approval or launch authority.
