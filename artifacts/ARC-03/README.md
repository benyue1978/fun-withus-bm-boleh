# ARC-03 — Four portable puzzle template contracts

> **Status:** implementation and packet review passed with no open findings. `ARC03-R1` was fixed and rechecked; packet-only review passed at `58ec430`. Source dependency is accepted ARC-02B v1.2.0; no learner UI or content publication is included.

## Issue and scope

- Backlog ID: ARC-03, GitHub Issue [#28](https://github.com/benyue1978/fun-withus-bm-boleh/issues/28).
- Author role: `/root` — game-system / interaction-contract author.
- Independent reviewer role: `/root/arc03_independent_review` (`gpt-6-luna`), separate from the author; final review and exact revision will be recorded after review.
- Outputs: [`docs/architecture/puzzle-template-contracts.md`](../../docs/architecture/puzzle-template-contracts.md), machine-readable [`content/templates/puzzle-template-contracts.v1.0.0.json`](../../content/templates/puzzle-template-contracts.v1.0.0.json), generated [`content/templates/arc03/v1.0.0/conformance-cases.json`](../../content/templates/arc03/v1.0.0/conformance-cases.json), offline generator/validator, and an automated Node test.
- Scope is the four typed interaction/data contracts, exact response identity, evaluator-result closure, recovery path, version binding, and keyboard semantics handoff. The neutral shell remains a smoke fixture. This task does not implement player screens, accessibility conformance, scheduler, progress repository, content-authoring workflow, API, backend, or database.

## Accepted dependency pins

ARC-02B was accepted by protected PR [#43](https://github.com/benyue1978/fun-withus-bm-boleh/pull/43) at merge commit `e4bb163e9d55449a264e2cd32fb939dee8593602`; reviewed branch head `2137531c72525be4b1b3c407797aa9acd5348e19`. Git blob IDs below are read from that exact merge commit. SHA-256 values are of the corresponding UTF-8 files at the same commit.

| Pinned ARC-02B input | Git blob | SHA-256 |
|---|---|---|
| `content/schema/content.schema.v1.2.0.json` | `7a055c71f5728cc8a3994f1c708e8f8137fa4587` | `559b3a031ff2a80edd860faa1d672ec91e11bf8dafb79511ced72a1485f4a8c8` |
| `content/schema/learner-projection.v1.2.0.schema.json` | `2b7db4b14e4a1118f0f21193ef10f307eae9b4bc` | `bb11dacca301dc5cd91dd24c592463a3e795bf4e6a6807c0c83f346ab6f732ca` |
| `content/schema/evaluation-manifest.v1.2.0.schema.json` | `0a1f27e2b5d7526529a2c9707b3a5bf3d1de903d` | `3e3fd34dd8d3d7f86e98ff9a05e0fb2ebd961cceba0cc245ec6ae3072a889aea` |
| `content/schema/fixtures/v1.2.0/valid-complete-pack.json` | `21f07460e17a40cd28640cd5831221a7e3144549` | `69eff23c308a56525e4fd12974f0988148a58f80002ff6e299f6fc5179763165` |
| `scripts/schema-validate.mjs` | `55df4d9dafedbe0bb25e528abf52c6f1398362f2` | `fab6498210ecee1a029d99317f64f68f4597a5726ce6467fbb8994bf96f8f4ec` |
| `scripts/learner-projection.mjs` | `dcb2484455cc82f93840328457300a8a19e55b9b` | `2de3c643de9fa80c25f4aa4eb263fa9784e0b01872e66f161d88a68d6cf8b809` |
| `scripts/evaluation-manifest.mjs` | `b4be63c54d5abb49290fe6b785fe5dbe9e936bdf` | `05806c8bdfdfa89ac596e3ec5e87bfe787f3d07b6be9e7b9f41f98d205bc8f61` |
| `scripts/canonical-content.mjs` | `1d3c09a2dd0e5fe32d14316848fc4627076e1ba8` | `90fc28e4850f60dd018907056874ee60e82c2e5fc695c97c0097a5ecf812d434` |
| `docs/architecture/learner-feedback-and-hints-v1.2.md` | `f3955525e31c641e71f4db31b0229b5dadc02844` | `2590296c244faba1f5c42338afc5cfc92e98db58046989bd6797ffce2bc2d69b` |
| `artifacts/ARC-02B/README.md` | `9958102579e14bfebae898a72d2caa767b3c45ff` | `4fc2a66f382dc21b6e79793775179b3e7540144d5131449cc00a1d6ba8fe9f6a` |
| `artifacts/ARC-02B/SHA256SUMS` | `44979e1961d77c8a464eceb1592a1c429be5e3b0` | `a945c0658befafb94cbd1f5b83cd5bd5dacdabc1ac483eeee415c0d091430a72` |

The source fixture checksum recorded in the ARC-02B evaluation manifest is `be8f56343e8cf1950ddaed32f1becee976cd1adb41c3ba928ac1466948472ee1`. The machine-readable ARC-03 contract asserts the schema/tool/document pins; the conformance runner recomputes each hash before evaluating examples.

## Contract and conformance evidence

- Four versioned template IDs are locked to the ARC-02B v1.2.0 catalog: `situation-register.v1@1`, `word-form-meaning.v1@1`, `sentence-ordering.v1@1`, and `context-expression-matching.v1@1`.
- The machine-readable contract references the accepted JSON Schema definitions for interaction and response shapes. It also records objective, normalization/identity rule, completion rule, malformed-input behavior, keyboard semantics, required attempt snapshot pins, journey states, and internal fields/values that must not reach learner UI.
- The generated fixture draws one synthetic puzzle of each kind from the pinned complete pack. It contains 25 deterministic response cases: accepted 5, rejected 5, unmatched 15. Cases include explicit accepted/rejected routes for all four templates; unknown IDs; wrong interaction kinds; unexpected fields; incomplete ordering/matching; sequence reversal; pair-list permutation; and a reused matching endpoint.
- The offline runner checks exact input hashes, v1.2.0 source/projection/evaluator JSON Schemas, all four template IDs and versions, response shape/identity, expected evaluator results, and resolution of feedback text within the same learner projection. Unmatched results cannot carry feedback references. Generator output is reproducible.
- The fixtures contain structural-test copy only (including English strings tagged with `ms-MY`); they do not claim Malay fluency, correctness, or editorial approval.

## Reproducible commands and results

Toolchain pins are Node `24.21.0` and pnpm `12.9.1` from `package.json`; no dependency or lockfile change was required.

| Command | Result |
|---|---|
| `pnpm template:fixtures:arc03` | Passed; regeneration kept fixture SHA-256 `d8471368b930c254b0b7a56b349ef57168128e3dda180f410a6a7712e84b546c` unchanged. |
| `pnpm template:conformance:arc03` | Passed: 4 templates, 25 response cases; accepted 5, rejected 5, unmatched 15. |
| `pnpm schema:validate` | Passed all 73 positive/negative schema fixture outcomes with expected stable error IDs. |
| `pnpm unit` | Passed: Vitest 9/9; Node tests 10/10, including ARC-03 contract conformance. |
| `pnpm lint` | Passed, including ARC-03 scripts and test. |
| `pnpm typecheck` | Passed. |
| `pnpm content-audit` | Passed the neutral `smoke-pack@smoke-pack-1` fixture; this is not a Malay or content-review claim. |
| `pnpm build` | Passed production static build. |
| `pnpm browser-smoke` | Passed 2/2 neutral-shell offline/recovery browser tests; this is not a puzzle-player UI test. |
| `git diff --check` | Passed. |

All commands in this table were rerun after the independent-review fix commit `d9a9727`; results remained passing. The ARC-03 response case counts remained unchanged.

See [`SHA256SUMS`](SHA256SUMS) for output file hashes. It excludes this README and itself to avoid recursive/self-referential hashes; the protected commit and independent review record identify the exact README revision.

## Static, time, journey, and portability limits

- Static: all four typed payloads bind to the v1.2.0 schema; accepted/rejected feedback IDs resolve in the allowlisted learner projection; answer/rationale/workflow fields stay internal.
- Time/version: the contract requires exact pack/puzzle checksums and template ID/version in an attempt. A changed contract gets a new version; old attempts are not reinterpreted or silently rebound. Rights redaction follows ARC-02B and never substitutes newer learner text into history.
- Journey/process: the contract covers input-in-progress, ordered hints, submit, accepted/rejected/unmatched, retry/debrief/exit, malformed-pack recovery, and offline resume. Content workflow states are not learner states.
- Portability/access: plain UTF-8 JSON, stable IDs, BCP 47 locale tags, provider-neutral response unions, and keyboard operation without drag-only input. This is a handoff contract, not rendered responsive evidence, assistive-technology evidence, or WCAG conformance.

## Independent review record

Reviewer `/root/arc03_independent_review` (`gpt-6-luna`) inspected exact implementation commit `f8b1e733a10f292a6c020b27d016dfbea4ddc71b`.

| Finding | Severity | Evidence | Disposition and fix | Recheck |
|---|---|---|---|---|
| `ARC03-R1` — circular conformance oracle | S2 | The first fixture generator derived expected outcomes by calling the same `evaluateResponse` used by the runner; a route regression could change the tested result and generated expectation together. | Fixed in `d9a9727` (`fix: derive ARC-03 expected routes from source contract`). Expected accepted/rejected results now come from the pinned source `answerVariants`; unmatched/malformed cases have explicit expected outcomes; ordering reversals use exact source-route equality, and pair-list permutation expects the accepted source route. The generator no longer imports or calls `evaluateResponse`. | Closed by `/root/arc03_independent_review` at exact revision `3811d56c1c874fa50664b1a5ffef08d894e9a93e`; no new findings. Reviewer confirmed all 25 cases, independent expectations, conformance/unit/lint/hash/diff checks, and the static/time/journey/accessibility/portability lenses. Packet-only recheck at `58ec4309e5ecbd158ac668259e7643d489a2576a` found no findings and confirmed this review record, scoped claims, and all output hashes. |

The independent reviewer reported the other static, version/history, journey, accessibility, portability, and pin areas coherent at the reviewed commit. The fix and implementation were rechecked with no findings. The packet-only recheck confirmed the issue disposition, hash manifest, and explicit README/manifest exclusions.

## Disposition

Acceptance is limited to portable interaction/data contracts and deterministic offline examples. It does not approve the Day 08 example for a template ID, Malay language, content source/rights, a real agent review beyond the recorded process evidence, learner comprehension, accessibility conformance, or product release. Issue #31 (QA-01) remains blocked until ARC-03 is independently accepted and its exact outputs and review pins are recorded there.
