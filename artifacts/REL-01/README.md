# REL-01 · Internal release-candidate packet

Issue [#157](https://github.com/benyue1978/fun-withus-bm-boleh/issues/157). This packet records the internally gated learner candidate built from main revision `d0274697e9703916cc21b8b72490d0b0fd5829b9`. The GitHub source repository is public at the user's explicit request, so its source and candidate files are publicly accessible. That visibility is not a learner-facing product release and does not establish public-content rights. This packet is not a deployment request or external approval.

## Decision and checklist

The exact content pack, allowlisted learner projection, and paired evaluator pass the recorded internal checks. The build is repeatable when `BUILD_ID` is fixed to the source revision. The evidence supports a local internal review build. The independent REL-01 quality/release review is still pending.

- [x] Issue #157 dependencies are merged into the pinned main revision. Merge commits, reviewed heads, evidence paths and review comment links are listed in [verification.json](verification.json).
- [x] PACK-02 and QA-04 bind the same pack bytes and report no structural or recorded-field blocker for local internal evaluation.
- [x] Rebuilt twice with the same toolchain and `BUILD_ID`. The complete `dist/` file checksum lists matched. PACK-02 verified the emitted projection and evaluator assets.
- [x] Local lint, type, unit, content-audit, production-build and 150-case Chromium browser-smoke checks passed.
- [x] Local offline, cache repair, progress export/import, conflict handling, keyboard and responsive paths are covered by the accepted dependency evidence and current browser suite.
- [x] `vercel.json` disables automatic Git deployments. No Vercel project, Preview, or Production deployment was created.
- [ ] Independent review of this REL-01 packet and its exact revision.
- [ ] Qualified Malay editor approval. No such approval is recorded.
- [ ] Public rights clearance for original examples, activities and narratives. Current grant scope is internal draft evaluation only.
- [ ] Real learner research and participant validation. No real participant study or learner outcome is recorded.
- [ ] Any public learner-product launch decision, host project, domain or deployment authorization.

## Candidate identity

| Item | Path | SHA-256 |
| --- | --- | --- |
| Internal content pack | `content/packs/bm-boleh-internal-v1.json` | `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22` |
| Canonical content checksum | QA-04 `report.json` | `6b74f41a1faacd11653f0b2594d447f41b79b3dc9378620db25ef68c8dcdd732` |
| Learner projection | Generated as `dist/content/learner/projection-476bc70130f83e3b7e87edcbf673737c4b52f457233021d3f8be7cde06f81c70.json` | `476bc70130f83e3b7e87edcbf673737c4b52f457233021d3f8be7cde06f81c70` |
| Matching evaluator | Generated as `dist/content/learner/evaluator-329bc3dab7499676191062b6a509f7191cd0a775c4cbf874f9510e1f2ea67bba.json` | `329bc3dab7499676191062b6a509f7191cd0a775c4cbf874f9510e1f2ea67bba` |
| Pack source issue | `artifacts/PACK-02/release-bindings.json` | Issue #154, 75 pinned inputs |
| Runtime selection | `content/runtime-candidate.json` | `d973107acce3d766f29357a829fbd0ea329c7625d02716581dad17c020dc8c37` |

The complete built-file path, byte length and SHA-256 list, including `index.html`, the service worker and offline manifest, is embedded in `verification.json`. The reproducible build command is `BUILD_ID=d0274697e970 pnpm build`; two consecutive runs produced identical `dist/` checksums. Vite reports a 1,117.07 kB minified entry bundle, 155.40 kB gzip. This remains a performance follow-up.

## Dependency revisions and independent rechecks

Issue #157 names eight required dependencies. Each was merged into the pinned main revision. Review comments below record a different reviewer and the exact head they reviewed or rechecked.

| Dependency | Accepted merge revision | Independently reviewed/rechecked revision | Disposition |
| --- | --- | --- | --- |
| FIX-01 #155 · PR [#165](https://github.com/benyue1978/fun-withus-bm-boleh/pull/165) | `9ec15c4e028ef5eec8fce54450e85826619dd2d6` | `37085f0f405c05271b58bc488bd886d29637ce55` · [review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/165#issuecomment-7745851601) | PASS. ACC01-R3 focus finding fixed and rechecked. QA03-R1 S3 and QA03-R2 S4 remain deferred. |
| FIX-02 #126 · PR [#128](https://github.com/benyue1978/fun-withus-bm-boleh/pull/128) | `2b31e4868f26f852caa08d35bef59ccc7f570060` | `0aad8630c862560feb1239e2f75450b2abbcce66`, sync recheck `a7b588c13e712dff599b62b9f1b4e8f484341eed` · [sync recheck](https://github.com/benyue1978/fun-withus-bm-boleh/pull/128#issuecomment-7744360754) | PASS on the accepted historical candidate. The manifest also passes at its accepted merge revision. Three source files later changed in LIB-01 and PORT-01, so the old manifest is expected to fail if checked against today's source tree. |
| QA-04 #156 · PR [#200](https://github.com/benyue1978/fun-withus-bm-boleh/pull/200) | `836ff98e42c531f09261ec68aaecbc3204ec52b9` | `da3eb6db8e2d0b01e6bbe3f891998c75aed3dc82` · [review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/200#issuecomment-7752492859) | Scoped PASS. Exact candidate, graph counts, 313 typed routes, rights scope and reported statuses verified. No S1/S2. |
| PACK-01 #96 · PR [#136](https://github.com/benyue1978/fun-withus-bm-boleh/pull/136) | `6a1e07626cd7caae6c2bac6f71c784acd63fa3ed` | `a1a2389978c74de33ab29095e36cfedc6d1a7c2b` · [sync recheck](https://github.com/benyue1978/fun-withus-bm-boleh/pull/136#issuecomment-7745244527) | PASS. No-candidate route and clock fixes were rechecked; CI test stabilization and manifest hashes were checked. S3 performance follow-up remains. |
| LIB-01 #201 · PR [#206](https://github.com/benyue1978/fun-withus-bm-boleh/pull/206) | `8fe9dd56c35694868604a5e6fbce54118cde9f95` | `8a6518aafabf516846c78595033d0efb56594159` · [review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/206#issuecomment-7753242964) | PASS. The two S2 findings on bundle failure and exact checksum binding were fixed and rechecked. No open S1/S2. |
| PORT-01 #202 · PR [#208](https://github.com/benyue1978/fun-withus-bm-boleh/pull/208) | `d0274697e9703916cc21b8b72490d0b0fd5829b9` | `32d7bf30655e1664c6bf25c93162a309cfcaee72` · [review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/208#issuecomment-7754114562) | Scoped PASS. Versions 1.0–1.4, local confirmation, conflict/no-overwrite, clean profile, keyboard, four widths and offline behavior reviewed. No S1/S2. |
| HOST-01 #203 · PR [#205](https://github.com/benyue1978/fun-withus-bm-boleh/pull/205) | `7e920bf39939fc46dd3d3adbaf4082c39659bd01` | `02f0d0f73734770d7350d0bfb94b81d80ea5d204` · [recheck](https://github.com/benyue1978/fun-withus-bm-boleh/pull/205#issuecomment-7752805920) | PASS. HOST01-R2 S2 fixed by disabling automatic Git deployments. HOST01-R1 S3 remains for any separately authorized hosted rollout. |
| OFF-03 #204 · PR [#207](https://github.com/benyue1978/fun-withus-bm-boleh/pull/207) | `365694bd18be6272ecdc5afe78921d9aec89047a` | `59ec8f88217b077be6ed11d57e593989f30706b2` · [review](https://github.com/benyue1978/fun-withus-bm-boleh/pull/207#issuecomment-7753655262) | PASS. Offline recovery, progress preservation, status announcement, keyboard and four widths reviewed. No S1/S2. Hosted CDN and real screen-reader behavior remain unverified. |

Accepted artifact paths, exact file hashes and local command results are in [verification.json](verification.json). Historical dependency manifests were verified against their exact merge trees. Some source paths in the older FIX-02, PACK-01 and OFF-03 manifests differ from current main after later accepted changes. The recorded checker lists those paths and confirms every manifest against its own accepted revision.

## Editor, rights and participant status

- **Qualified Malay editor:** `not-assessed` in `artifacts/QA-04/report.json`. Agent cross-review is recorded for internal evidence only. It is not native-speaker or qualified-editor approval.
- **Rights:** `artifacts/CNT-18/rights-scope.json` sets intended use to `local-internal-draft-evaluation`, `publicRelease` to `blocked`, and `originalCopyPublicClearance` to `not-established`. Source permissions are limited to the source's recorded lexical or attributed scope. They do not clear original examples, tasks, Sparks or narratives for public use.
- **Repository visibility:** The repository and its current Git history are public by explicit user request. This means the candidate pack and its source files are publicly accessible even though the content rights record limits intended use to local internal evaluation. Repository visibility does not change that rights record. No conclusion about permission to redistribute the candidate content is asserted here. Resolve the rights and repository-content boundary before a learner-facing public release. Removing current files would not remove them from earlier public history.
- **Participants:** QA-04 records `learnerValidation: pending`. No real learner study or participant outcomes are claimed. Consent-based research metrics are unavailable until a separately approved study is run.
- **Release authorization:** No external approval, public launch authorization, Vercel project or deployment is recorded. `vercel.json` has `git.deploymentEnabled: false`, and the production candidate rejects production deployment mode.

## Findings and risk disposition

| Finding | Severity | Evidence and disposition | Owner / next step |
| --- | --- | --- | --- |
| PACK02-R1 | S3 | The 1852 Crawfurd `bungkus` reference supports a historical lexical sense, not contemporary register or naturalness. Deferred in `artifacts/PACK-02/review.json`. Public clearance for original copy remains unestablished. | Qualified Malay editor and rights owner before any public beta. |
| QA03-R1 / PACK01 performance follow-up | S3 | Current build reports an entry chunk of 1,117.07 kB minified / 155.40 kB gzip. Build succeeds. | Frontend maintainer to measure and assess code splitting before launch. |
| QA03-R2 | S4 | Chromium keyboard and accessibility-tree evidence exists. No real screen-reader or learner session was conducted. | Accessibility owner to perform assistive-technology validation before public beta. |
| HOST01-R1 | S3 | Local Vite/Vercel-rule checks passed; hosted CDN routing and response headers have not been observed. | Host/release owner to verify only after a separately authorized host setup. |

The independent REL-01 release review is a required pending gate, not a reviewed finding. The reviewer must record the exact packet revision and any findings separately.

No current evidence authorizes public release. The internal content audit and build checks do not prove language quality, rights, reviewer qualifications, accessibility conformance or learner outcomes.

## Support and recovery instructions

This candidate stores progress in the current browser profile and does not synchronize it. Before clearing site data, changing browser profiles or replacing a test device, open `/learn/progress` and use **Download progress JSON**. The file contains confirmed progress and excludes unconfirmed pending or session-only actions. Store the backup privately. Do not attach a real learner's progress file or raw answers to an Issue.

For an incomplete or offline content cache, keep the page open if the current task is usable, reconnect to the network, wait for the cache status to report ready, then retry the route. If the route says unavailable, use its retry control. Local progress is kept separate from the content cache and should not be cleared as a recovery step. A missing or changed content checksum leaves a saved story unavailable rather than substituting a different story.

To restore progress, open `/learn/progress`, select the backup, read the version and collection preview, and explicitly confirm Apply. A duplicate import is idempotent. A conflict disables Apply and does not overwrite local records. Cancel the preview, retain both files, and investigate the identity or content-version mismatch before attempting another import. Older saved phrases without a content checksum can remain visible as unavailable.

No public support address or service-level commitment is established. For internal QA, report the build ID, browser/version, route, visible status and steps using synthetic examples only. Do not include exported progress JSON, direct identifiers, private notes or raw learner answers.

## Draft internal release notes

> **Internal review build** · This build contains the 30-edition BM Boleh learner journey, local offline content cache, saved-story Pocket, review scheduling, and local JSON progress backup and restore. No learner-facing product release or deployment is authorized. The source repository and candidate files are publicly accessible, while public rights clearance for original content has not been established. Progress stays in the browser unless a tester explicitly downloads a backup. The content has not received qualified Malay-editor approval, and no real learner study has been completed.

These notes are a draft for the internal review context. They do not announce availability or authorize distribution.

## Reproduce and verify

Use Node `v24.21.0` and pnpm `12.9.1` with the committed lockfile. From the repository root:

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-18/assemble.mjs --check
node --experimental-strip-types artifacts/CNT-18/verify.mjs --check
node --experimental-strip-types artifacts/QA-04/audit.mjs
node --experimental-strip-types artifacts/QA-04/audit.mjs --git
node artifacts/PACK-02/verify.mjs --git
node artifacts/REL-01/verify-dependency-manifests.mjs
pnpm exec eslint artifacts/REL-01/verify-dependency-manifests.mjs
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
BUILD_ID=d0274697e970 pnpm build
node artifacts/PACK-02/verify.mjs --dist
CI=1 pnpm browser-smoke
shasum -a 256 -c artifacts/REL-01/SHA256SUMS
git diff --check
```

The repeated-build comparison used `BUILD_ID=d0274697e970 pnpm build` twice and compared sorted SHA-256 lists of every file under `dist/`. A fixed build ID is required for byte-for-byte comparison of the service worker and offline manifest. `verification.json` records both the build identity and generated hashes. `[SHA256SUMS](SHA256SUMS)` binds this packet and its pinned source reports. CI and deterministic audits validate recorded structure and runtime contracts; they do not establish legal clearance, language approval or learner outcomes.
