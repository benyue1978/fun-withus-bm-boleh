# ARC-02 — Versioned content and typed interactions

## Status and scope

ARC-02 adds an immutable v1.1.0 content contract while retaining the accepted ARC-01 v1.0.0 schema, learner projection, and fixtures. It defines four typed puzzle interactions, explicit version routing, deterministic snapshot checksums, an evaluator-only manifest separate from learner content, and bounded migration/history rules.

The v1.1.0 pack and evaluator data are synthetic conformance fixtures. This work does not implement a general content migration engine, a runtime game UI, an authoring CMS, a backend, anti-cheat, or a release workflow. It does not establish Malay accuracy, qualified editorial approval, source rights, accessibility conformance, or learner validation. A static offline client can expose its evaluator artifact to a technically capable user; file separation prevents accidental rendering and workflow leakage, not answer secrecy.

## Accepted inputs

The implementation is based on ARC-01 PR #38 merge `735ca1e3096db7d9b0170cce42c1bbe5443f417c` and its exact inputs pinned in Issue #32:

| Input | Git blob | SHA-256 |
|---|---|---|
| `content/schema/content.schema.json` v1.0.0 | `b1a9c8b44a2443fceb13879a68ffcc7784c5f750` | `7f283d6043fa67e7c53627c7c85b75e7699f8b9a54e119834356d7463c1432a1` |
| `content/schema/learner-projection.schema.json` v1.0.0 | `8e00655eea72bba467c5f3017156e56c5ea79588` | `fd982ec75ba67be3a7aa3fe089fa188ed9ec1356d59d02f48c759de650d73545` |
| `scripts/schema-validate.mjs` | `32d28808dda1f0fc40f12646a329f3b9a60741dd` | `3bbd514c30a31263b70a09454e7d12b7fea0c1fdb935bc93cfc97d850ce8889c` |
| `scripts/build-schema-fixtures.mjs` | `d0c2142ec1030dd39ceaa51aef235f4d75ad9d98` | `8b50c5d1b9a2087bce26e1eac45f55bb88e1586611770f9e8a03150b2e652a6e` |
| `scripts/learner-projection.mjs` | `25f05e374289f203942da989ca2ffd4db4ca2945` | `592546a4996e7d0702234e71c24130d1e50b6f95b1964e68c6eca9cc593b99b7` |
| `package.json` | `dabcaf1f20cab508d268212507adf93349d73719` | `4814f9c4b04d5788a30ad4eae5109b95268c9fdd336e4d327aaa07aca13901ed` |
| `pnpm-lock.yaml` | `ae506799f6b9f1ab8e1c9c5ed67c2944b4733f43` | `8b7babb5207c1875eb50929ca396292f517e0f8bbb1da8d21dcc094b35075586` |
| ARC-01 evidence packet | `a3c27b2584f173950b9a6a0936a775c9ffa7e449` | `d16b783c776a131909bb726d71f748d85161435cea37fea39dff040631dbddc2` |

ARC-02 plan review `/root/arc02_issue_plan_review` approved the bounded issue with no blocking finding. Its nonblocking request for supported/unsupported compatibility directions and explicit migration examples is addressed in [the contract](../../docs/architecture/content-versioning-and-interactions.md).

## Implementation outputs at code candidate `9981c4bb4bec743bedaba775d18efb9acd34df08`

| Output | Git blob | SHA-256 |
|---|---|---|
| `content/schema/content.schema.v1.1.0.json` | `1028ca6e0b00c339d36257efd44b94636e9beebd` | `f37453de52144888c6653ff61b22695875c991cc26fbf6df8ee371a7aa79d85c` |
| `content/schema/learner-projection.v1.1.0.schema.json` | `d892f977fba300919cbd169872be79102794947f` | `cf2b29181a853bd22d9889792fee71cb572cda62c4fff70e132bdcab7bcfe679` |
| `content/schema/evaluation-manifest.v1.1.0.schema.json` | `bf4221056dad9bae4962d84bf7b29a45ebe88f00` | `6e67737aeaf42869a97eb85d11ca9312c36c62d0ea13c06cfd6cee612f539b3a` |
| `docs/architecture/content-versioning-and-interactions.md` | `56ccf930076c3fae8bf8d88a5c263563fcd9c408` | `5895a451ad0b081a0af4e1b28abecc82e5db21867ed8bc1a971c14a2e3763cc0` |
| `scripts/schema-validate.mjs` | — | `5a135fa16502bf7552ebaf21555ecb2032731200b8f325edc712531ac8d1f6a1` |
| `scripts/build-arc02-fixtures.mjs` | — | `f4fa989b86f1a8325d77194d08c6457624e1c0e4395b9ca67290be9f49231530` |
| `scripts/evaluation-manifest.mjs` | — | `99d9ac9d6b62724f6ec83403bc07300f44c9eaf17fd077de3f83f565568d7c5c` |
| [`content/schema/fixtures/v1.1.0/valid-complete-pack.json`](../../content/schema/fixtures/v1.1.0/valid-complete-pack.json) | `23d93bc8dac3b6ce42d3811c764841276c8e0d0b` | `7eb5de9f637b07b5b1ca67a080d604b2c23a0acc6bf7b649106adfa8296b796b` |
| [`content/schema/fixtures/v1.1.0/evaluator-manifest.v1.1.0.json`](../../content/schema/fixtures/v1.1.0/evaluator-manifest.v1.1.0.json) | `6997c19d6f1a770bb650e3f2f8295cf3f76c8e22` | `49cd7b01b9333b5f44005af23ca08caa1be9484a3c0ec0f640a02077e1ebde93` |

The implementation candidate is `9981c4bb4bec743bedaba775d18efb9acd34df08` on `codex/32-arc-02-versioned-interaction-schema`; it is based on the ARC-01 merge and includes accepted DES-01 PR #40 merge `1ccd538e792a8c82591c9567b50e6c8d27b43b7c`. This evidence packet was first committed at `d1a918a9e6ce7ed1f94c8c6c96c3a81623c2ff34`; the packet commit is distinct from the implementation candidate. No ARC-01 v1.0.0 schema, projection schema, or root-level fixture was changed; the v1.1.0 generator writes only versioned schema/fixture files.

## Contracts and deterministic evidence

- `schemaVersion` selects only a registered schema. v1.0.0 remains supported; an unsupported or missing value fails with `VERSION-UNSUPPORTED-001`. There is no fallback inference, implicit migration, or downgrade.
- v1.1.0 binds each puzzle to `{templateId, version}` and each step to one of `situation-register-choice`, `word-form-meaning`, `sentence-ordering`, or `context-expression-matching`. Stable IDs and typed response objects are validated against the step's declared items; sequence cardinality, one-to-one match coverage, and template-kind agreement have stable error IDs.
- Learner projection preserves interaction inputs but contains no answer variants or accepted responses. Accepted responses live in a separate strict evaluator manifest bound to the same pack version/checksum. It contains no review, rights, agent, run, or workflow state.
- v1.1.0 `ContentVersion.checksum` uses SHA-256 over canonical UTF-8 JSON (recursively code-unit-sort object keys, preserve array order). Pack snapshots omit only the recursive `contentVersions` collection. Puzzle and Target records hash their exact canonical entity payload.
- Highlight references retain the accepted NFC/code-point/exclusive-end/UTF-8-SHA-256 rule. Attempt snapshot references and migration events are documented as portable design examples, not claimed as runtime progress schemas.
- `pnpm schema:fixtures:arc02` regenerates the v1.1.0 schema and synthetic examples from the accepted ARC-01 fixture. `pnpm schema:validate` checks expected outcomes and exact error ID sets for 23 v1.0.0 fixtures and 14 v1.1.0 fixtures, and validates the separate evaluator manifest.

The v1.1.0 positive pack contains 30 editions and 150 steps. Template assignment is situation/register choice 8, word-form/meaning 8, sentence ordering 7, and context/expression matching 7. Negative examples cover unsupported versions, duplicate IDs, dangling answer references, template mismatches, invalid order cardinality, duplicate matching use, highlight checksum failure, unsupported template versions, response-kind mismatch, absent or mismatched evaluator manifests, evaluator workflow-field leakage, and learner-projection workflow-field leakage.

## Independent review and finding disposition

| Reviewer | Exact revision | Result | Finding and disposition |
|---|---|---|---|
| `/root/arc02_contract_review` | Initial candidate `da1883e2ee686eced09f38ea51082579518e601f` | Changes requested | `ARC02-REV-01` (S2): accepted answer responses appeared in v1.1 learner projection. Fixed in `9981c4bb4bec743bedaba775d18efb9acd34df08`: moved keys to a separate evaluator-only schema/manifest; added exact pack/version binding, mismatch/missing/workflow negative fixtures, a projection-separation test, and the static-client secrecy limitation. |
| `/root/arc02_contract_review` | `9981c4bb4bec743bedaba775d18efb9acd34df08` | Recheck passed; no remaining findings | Verified v1.1 learner steps contain only `id`, `sequence`, `targetId`, `prompt`, and `interaction`; accepted responses remain in the separate evaluator artifact. Reviewed schema/fixture/unit checks. The reviewer confirmed the static-client limitation is stated accurately. |
| `/root/arc02_final_review` | `d1a918a9e6ce7ed1f94c8c6c96c3a81623c2ff34` | Changes requested | `ARC02-REV-02` (S2): the positive pack/evaluator hashes lacked exact paths, and the packet conflated code candidate `9981c4b` with packet commit `d1a918a`. Fixed at `0976597113ad821f15c0c92a0e0e57148fce101c` by linking both exact files and separating code and packet revisions. |
| `/root/arc02_final_review` | `0976597113ad821f15c0c92a0e0e57148fce101c` | Recheck passed; `ARC02-REV-02` closed | Packet blob `ce163bb98e61bcdeecd0ed1455db45d790970490`; SHA-256 `31b32abe1619e8ec376fc0ecaa74a2ba6fee101f46d08b048d4e09284dc7da81`. Both linked fixture paths exist and match their listed blob IDs and SHA-256 values; code candidate `9981c4b`, packet commit `d1a918a`, and path-recheck commit `0976597` are distinguished. No remaining issue in the packet-path/revision scope. |

The plan review and data-contract review are independent of the implementation author. Agent review is structural/technical evidence; it is not Malay-editor approval, rights clearance, accessibility evidence, or learner validation.

The packet-path/revision fix was independently rechecked on `0976597113ad821f15c0c92a0e0e57148fce101c`. This packet records that result; its exact resulting revision is pinned in Issue #32 after an independent final packet check.

## Author verification at implementation candidate `9981c4bb4bec743bedaba775d18efb9acd34df08`

- `pnpm schema:fixtures:arc02` — passed; generator completed.
- `pnpm schema:validate` — passed all v1.0.0 and v1.1.0 fixture expectations, including exact error sets and learner/evaluator separation.
- `pnpm lint` — passed.
- `pnpm typecheck` — passed.
- `pnpm unit` — passed: Vitest 2 files / 9 tests; Node schema tests 2 / 2.
- `pnpm content-audit` — passed (`smoke-pack@smoke-pack-1`).
- `pnpm build` — passed.
- `pnpm browser-smoke` — passed (2 tests).
- `git diff --check` — passed.
- Root-level v1.0.0 content/projection schemas and fixtures were compared with ARC-01 merge `735ca1e3096db7d9b0170cce42c1bbe5443f417c`; no changes.

These checks establish deterministic structure and local shell operation only. They do not qualify v1.1.0 content for public release. The evidence packet revision that includes the packet-only recheck, and the eventual PR revision, will be pinned in Issue #32 after the independent recheck.
