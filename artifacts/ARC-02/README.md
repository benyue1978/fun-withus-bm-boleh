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

## Implementation outputs at code candidate `f0986bb96f8599184f4202ec2093c7e41063f3dd`

| Output | Git blob | SHA-256 |
|---|---|---|
| `content/schema/content.schema.v1.1.0.json` | `a30ce77885d54420843b50b8e695ae6e7bfdf1a0` | `6d3ce3c72c1afd57515d0f18ba6f78df04d872eca5413abbe61f3a236414ff47` |
| `content/schema/learner-projection.v1.1.0.schema.json` | `ef03e788a459c8a4e3db9d005dcf3c969f831863` | `9432d91dc5c71302d92ad8e737a214a61439952043e139c2410a56bf6b797f08` |
| `content/schema/evaluation-manifest.v1.1.0.schema.json` | `bf4221056dad9bae4962d84bf7b29a45ebe88f00` | `6e67737aeaf42869a97eb85d11ca9312c36c62d0ea13c06cfd6cee612f539b3a` |
| `docs/architecture/content-versioning-and-interactions.md` | `defe79e05d56067df6f97eb7873a94cc24e6472c` | `7aec8223ff41c3dbb26739428841bc695602177edb326da485ebc24bc0072402` |
| `scripts/schema-validate.mjs` | `0bca66b6c6bec98d8a81eb083bb1d18539ed8e96` | `fe29b972cf670ce9c3707d21ba6906c8e173061ca3e2f84ff5c53aeb45b91a54` |
| `scripts/canonical-content.mjs` | `1d3c09a2dd0e5fe32d14316848fc4627076e1ba8` | `90fc28e4850f60dd018907056874ee60e82c2e5fc695c97c0097a5ecf812d434` |
| `scripts/build-arc02-fixtures.mjs` | `e8ad16d34061b5f438ec76073288739b29bf3c6f` | `62193454a7cabd88668e2c8db8b64ffd26eecb0b73f726429b065335295f7f3e` |
| `scripts/build-schema-fixtures.mjs` | `ad11446e0939d5c2228d26b79a7c97ffd8e1e99a` | `92f333be95cc28dc5ebdf1e13279832a9b12e323ab37547ab933c97bd3805224` |
| `scripts/learner-projection.mjs` | `c3e73f9771698df8953d45582ae1431038e9a096` | `a478308e4fc7ac91cb5f3fbb1969be681e973b64aac4069d3d8044998b2a53d6` |
| `scripts/evaluation-manifest.mjs` | `4e5c1f4c964f0f29fe0b603fd706c461ab1a1f57` | `99d9ac9d6b62724f6ec83403bc07300f44c9eaf17fd077de3f83f565568d7c5c` |
| `tests/content-schema/validator.test.mjs` | `8487170da52baefd1d6f54315c4456b83ce670b9` | `c5664fffcf3f57436aec2be51ed1f0a50b351968949aa4d962ac0702ce5d2b5e` |
| [`content/schema/fixtures/v1.1.0/valid-complete-pack.json`](../../content/schema/fixtures/v1.1.0/valid-complete-pack.json) | `4b9374e5b80a0322c7c921c9af66c1662f2e7e7f` | `d33111123bfc2375945d01949dbcadb931c5f798748760e406101b29e42f3d14` |
| [`content/schema/fixtures/v1.1.0/evaluator-manifest.v1.1.0.json`](../../content/schema/fixtures/v1.1.0/evaluator-manifest.v1.1.0.json) | `5ed84c75aa5871fbf7574ff5065a4fe147ae49b1` | `fee7fb99ff8b74a97b13f1a111ebe7001bd5edcaefc0f6e91cdeb679df389de6` |
| [`content/schema/fixtures/v1.1.0/invalid-unsafe-schema-integers.json`](../../content/schema/fixtures/v1.1.0/invalid-unsafe-schema-integers.json) | `4241d5b2aa9ab48634a011756ac7ce1799999f62` | `2429017fd73410a168e956d7c8ab2c02dd82a90bc2c3c15c11d2444daecc093d` |
| [`content/schema/fixtures/v1.1.0/invalid-unsafe-step-sequence.json`](../../content/schema/fixtures/v1.1.0/invalid-unsafe-step-sequence.json) | `360b383bed5cacc94dceb13ea3ff04dba5b5a37e` | `1efc09fe087cd8d5bf10d29bc9e8cab5bbb98d687c086df687050af62ec1f977` |
| [`content/schema/fixtures/v1.1.0/invalid-rounded-integer-token.json`](../../content/schema/fixtures/v1.1.0/invalid-rounded-integer-token.json) | `c1ec06bde27deaf0259c5a216942736e840ee67e` | `12cfb8ce4b9c2e907d3fe0aa3c696858d7eb3fe65df301173584904fd44f624b` |
| [`content/schema/fixtures/v1.1.0/invalid-utf8-pack.json`](../../content/schema/fixtures/v1.1.0/invalid-utf8-pack.json) | `2d5757faf987b4d1a8df08da50b116d81d48616a` | `b28fc7f89774a22fdf1d9e04be2d28a3c9024f0f4b49a9f14c2287019232f4fc` |
| [`content/schema/fixtures/v1.1.0/invalid-utf8-projection.json`](../../content/schema/fixtures/v1.1.0/invalid-utf8-projection.json) | `b076f65e91c93fd716ecda7914636d01a7ccea10` | `122ffe165653ce6ca9f983e2dd9490931e151a233077b67ab0b9e0787e8d1086` |
| [`content/schema/fixtures/v1.1.0/invalid-utf8-evaluator.json`](../../content/schema/fixtures/v1.1.0/invalid-utf8-evaluator.json) | `5b7225b68b7af9a3ced09c1c3e257c93ab59119d` | `c0cfeddc7a4a02eefef79b3757cf9eca07e3cedc496fbfe295c2fc81e3098303` |
| [`content/schema/fixtures/valid-v1.0-legacy-unicode.json`](../../content/schema/fixtures/valid-v1.0-legacy-unicode.json) | `031bc014a3431a65589d1f339a7c4cfc2c42ed76` | `deb933ef8b541ae14a1526966bcd5a072accc67167e37cffd93975fd085dbd56` |
| `content/schema/fixtures/v1.1.0/support/malformed-utf8-pack.json` | `a18e71984aa5d910c94b1197271acaa98e8bf2a8` | `d00b7f843fdca1ec89db2c5f3fc813996981b6295d3bbe1727ea3673b4277cff` |
| `content/schema/fixtures/v1.1.0/support/malformed-utf8-projection.json` | `b990dfa2ea4dd0923dffb7dd5941dcc69e93b1bc` | `ddf3a731a3b3a53247d6ab982172fb9157d251239977c472c110fdc4b97b1772` |
| `content/schema/fixtures/v1.1.0/support/malformed-utf8-evaluator.json` | `81e8705b0bc6b4a9ddac2fa5c81f7efb956ccd1d` | `5c8ed235c15d982dc14ce95d879961e194176f2995091314bf815cc2a5357b76` |

The implementation candidate is `bdf9fba22ff771fd553b037893ffd0fbc7b7bba8` on `codex/32-arc-02-versioned-interaction-schema`; it is based on the ARC-01 merge and includes accepted DES-01 PR #40 merge `1ccd538e792a8c82591c9567b50e6c8d27b43b7c`. This packet update is a separate documentation artifact. No ARC-01 v1.0.0 schema, projection schema, or root-level fixture was changed; the v1.1.0 generator writes only versioned schema/fixture files.

## Contracts and deterministic evidence

- `schemaVersion` selects only a registered schema. v1.0.0 remains supported; an unsupported or missing value fails with `VERSION-UNSUPPORTED-001`. There is no fallback inference, implicit migration, or downgrade.
- v1.1.0 binds each puzzle to `{templateId, version}` and each step to one of `situation-register-choice`, `word-form-meaning`, `sentence-ordering`, or `context-expression-matching`. Stable IDs and typed response objects are validated against the step's declared items; sequence cardinality, one-to-one match coverage, and template-kind agreement have stable error IDs.
- Learner projection preserves interaction inputs but contains no answer variants or accepted responses. Accepted responses live in a separate strict evaluator manifest bound to the same pack version/checksum. It contains no review, rights, agent, run, or workflow state.
- v1.1.0 `ContentVersion.checksum` uses a deterministic RFC 8785 based JSON profile and SHA-256 over UTF-8 bytes. It rejects duplicate member names, malformed UTF-8 bytes, malformed Unicode, non-finite numbers, and numeric tokens that are not exact safe integers before parsing can round them. It preserves strings without repair or normalization. V1.1 content and projection schemas cap all unbounded integer fields, including template versions, step sequences, and highlight offsets. Unexpected canonical-input errors map to `VERSION-CANONICAL-INPUT-001` without aborting subsequent fixtures. Pack snapshots omit only the recursive `contentVersions` collection. Each playable puzzle has exactly one pinned puzzle ContentVersion, required by the validator, and its entity checksum includes ordered steps and typed interactions.
- Learner projection now includes `contentVersionRef: {id, checksum}` for the pack and every puzzle. Attempt writers can copy historical references from the public learner artifact without reading the internal source pack or answer-bearing evaluator manifest. Unit evidence checks each projection reference against its source ContentVersion.
- Each step rejects opposite decisions for an identical normalized typed response. Matching-pair relation order is ignored; sentence-order ID sequence order is significant. A positive conformance example records a distinct rejected sentence ordering.
- Highlight references retain the accepted NFC/code-point/exclusive-end/UTF-8-SHA-256 rule. Attempt snapshot references and migration events are documented as portable design examples, not claimed as runtime progress schemas; the attempt example references the exact pack and puzzle ContentVersion IDs and checksums emitted in the learner projection.
- Derived fixtures load the base manifest, then let an explicit `evaluationManifestFile` override it; manifest removal mutations are preserved. Non-string schema versions produce safe fixed-type diagnostics.
- `pnpm schema:fixtures:arc02` regenerates the v1.1.0 schema and synthetic examples from the accepted ARC-01 fixture. `node scripts/build-schema-fixtures.mjs` regenerates legacy v1.0.0 cases, including the compatibility regression. `pnpm schema:validate` checks expected outcomes and exact error ID sets for 24 v1.0.0 fixtures and 31 v1.1.0 fixtures, and validates the separate evaluator manifest.

The v1.1.0 positive pack contains 30 editions, 150 steps, 30 puzzle ContentVersions, and projection references for the pack and all puzzles. Template assignment is situation/register choice 8, word-form/meaning 8, sentence ordering 7, and context/expression matching 7. Negative examples cover unsupported/non-string schema versions, duplicate IDs and JSON member names, dangling answer references, unsafe template versions, sequences and highlight offsets, missing puzzle snapshots, empty Spark highlights, conflicting choice or pair decisions, template mismatches, invalid order cardinality, duplicate matching use, malformed UTF-8/Unicode, rounded fractional integer tokens, highlight checksum failure, schema-valid response-kind mismatch, absent/mismatched/explicitly selected evaluator manifests, evaluator workflow-field leakage, and learner-projection workflow-field leakage. A v1.0.0 positive regression fixture confirms that its legacy escaped-lone-surrogate rationale behavior remains accepted.

## Independent review and finding disposition

| Reviewer | Exact revision | Result | Finding and disposition |
|---|---|---|---|
| `/root/arc02_contract_review` | Initial candidate `da1883e2ee686eced09f38ea51082579518e601f` | Changes requested | `ARC02-REV-01` (S2): accepted answer responses appeared in v1.1 learner projection. Fixed in `9981c4bb4bec743bedaba775d18efb9acd34df08`: moved keys to a separate evaluator-only schema/manifest; added exact pack/version binding, mismatch/missing/workflow negative fixtures, a projection-separation test, and the static-client secrecy limitation. |
| `/root/arc02_contract_review` | `9981c4bb4bec743bedaba775d18efb9acd34df08` | Recheck passed; no remaining findings | Verified v1.1 learner steps contain only `id`, `sequence`, `targetId`, `prompt`, and `interaction`; accepted responses remain in the separate evaluator artifact. Reviewed schema/fixture/unit checks. The reviewer confirmed the static-client limitation is stated accurately. |
| `/root/arc02_final_review` | `d1a918a9e6ce7ed1f94c8c6c96c3a81623c2ff34` | Changes requested | `ARC02-REV-02` (S2): the positive pack/evaluator hashes lacked exact paths, and the packet conflated code candidate `9981c4b` with packet commit `d1a918a`. Fixed at `0976597113ad821f15c0c92a0e0e57148fce101c` by linking both exact files and separating code and packet revisions. |
| `/root/arc02_final_review` | `0976597113ad821f15c0c92a0e0e57148fce101c` | Recheck passed; `ARC02-REV-02` closed | Packet blob `ce163bb98e61bcdeecd0ed1455db45d790970490`; SHA-256 `31b32abe1619e8ec376fc0ecaa74a2ba6fee101f46d08b048d4e09284dc7da81`. Both linked fixture paths exist and match their listed blob IDs and SHA-256 values; code candidate `9981c4b`, packet commit `d1a918a`, and path-recheck commit `0976597` are distinguished. No remaining issue in the packet-path/revision scope. |
| `/root/arc02_luna_recheck` (`gpt-6-luna`) | `ccee278fd932a9c0a22127400988e377a563034b` | Pass; no remaining S1/S2 findings | Independent review covered the ten CodeRabbit findings plus static ownership/projection checks, version and retirement behavior, failure diagnostics, portability, and accessibility-neutral data. The reviewer confirmed matching relation order is ignored, sentence-order order is preserved, and v1.0.0 is unchanged. Exact revision checks passed. |
| `/root/arc02_packet_luna_review` (`gpt-6-luna`) | `7a96c8d52347aa10232b391fe092941a7073fbc7` | Pass; one packet update requested | Packet blob `9c3d6a6b6c978673f15b097f1ba131564c405d3b`; SHA-256 `26dd56fac26cf692a69db6256a418220afe9aad45f69a3965a25249edfe0b922`. All listed output pins and local links matched. The reviewer asked to record this packet review and the exact PR status in the packet; this update addresses that request. |
| `/root/arc02_luna_recheck` (`gpt-6-luna`) | `1468d77ca48da16824bd1bd082c4731b659f2846` | Changes requested | `ARC02-REV-03` (S2): the generator set the step-sequence maximum before replacing each schema definition, so the emitted content/projection schemas remained unbounded; the negative fixture combined sequence and offset mutations. Fixed in `bdf9fba22ff771fd553b037893ffd0fbc7b7bba8` by applying maxima after replacement and isolating an unsafe-sequence fixture. |
| `/root/arc02_luna_recheck` (`gpt-6-luna`) | `bdf9fba22ff771fd553b037893ffd0fbc7b7bba8` | Recheck passed; `ARC02-REV-03` closed | Confirmed safe integer maxima in both generated step schemas, a dedicated unsafe sequence fixture separate from offset fixtures, preserved offset bounds, the stable canonical-input catch, and an empty v1.0.0 baseline diff. The fixture batch continued after validation. |
| `/root/arc02_packet_luna_review` (`gpt-6-luna`) | `d27c4287fbf3ff0e589184052644ee802b12228e` | Changes requested | Identified three valid architecture gaps later recorded as `ARC02-REV-04`–`ARC02-REV-06`: attempt writer had no projection handoff for pack/puzzle ContentVersion references; replacement UTF-8 decoding and JSON number rounding could certify changed source meaning; v1.0.0 strict Unicode checks changed frozen behavior. |
| `/root/arc02_luna_recheck` (`gpt-6-luna`) | `f0986bb96f8599184f4202ec2093c7e41063f3dd` | Pass; `ARC02-REV-04`–`ARC02-REV-06` closed; no remaining S1/S2 findings | Verified pack and puzzle version/checksum references in the learner projection and attempt example; strict v1.1.0 UTF-8 decoding and exact safe-integer token checks; and the v1.0.0 legacy Unicode regression. Reviewed static references, time/version replay, process/error recovery, and patch regressions. `pnpm schema:validate` and `pnpm unit` passed; original v1.0.0 schemas and fixtures were unchanged. |
| `/root/arc02_packet_luna_review` (`gpt-6-luna`) | `b849450ff98c6bb4132ccd46799fd1fc97656d11` | Pass; no packet findings remain | Packet blob `00820bdc3b81d4d960c4a10d88aca5e52c190c0d`; SHA-256 `73d5b9895909987bf8a4bc111e5fd606a567b75eed7f9b805f09375f4404a4c3`. The updated output pins match `f0986bb`; the 24/31 fixture counts, ARC02-REV-04–06 dispositions, exact Luna code recheck, links, v1.0.0 compatibility scope, and recorded PR state are consistent. |
| `/root/arc02_packet_luna_review` (`gpt-6-luna`) | `e6597313f11fe47329631b3a5a202cbce18ec2ff` | Recheck passed; no packet findings remain | Packet blob `2905199bccf024a269cea6da6314c240c12a7320`; SHA-256 `b8b2dbeeec93959502f2aa848e1e86c462b5baf9beb526c4de6dcf485d0de59c`. The packet records the earlier review and observed PR status; listed hashes, links, severities, dispositions, and verification counts were checked. |

The plan review and data-contract review are independent of the implementation author. Agent review is structural/technical evidence; it is not Malay-editor approval, rights clearance, accessibility evidence, or learner validation.

### CodeRabbit findings fixed through `bdf9fba22ff771fd553b037893ffd0fbc7b7bba8`

| CodeRabbit thread | Severity | Fix and disposition | Independent recheck |
|---|---|---|---|
| `PRRT_kwDOWIviuM7Dx6SH` | Minor | Added safe-integer maximums to v1.1 template and template-reference schemas; added an unsafe-version fixture. v1.0.0 remains unchanged. | `/root/arc02_luna_recheck` passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6SL` | Minor | Required at least one `highlightRefId` in the v1.1 source Spark schema and added an empty-list fixture. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6SQ` | Minor | Generated and required one puzzle ContentVersion per playable puzzle; pinned the attempt example to a real snapshot checksum. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6ST` | Minor | Clarified historical replay: use a retained supported version; report unavailable only if unresolved or access is prohibited; never substitute current content. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6SX` | Minor | Kept `review-08-01` stable across the migration event and changed only `contentVersionId`. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6Sc` | Minor | Replaced the malformed-kind fixture with a schema-valid typed response of the wrong kind; it now exercises the semantic mismatch diagnostic. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6Sm` | Minor | Added RFC 8785 based UTF-8 canonicalization safeguards, duplicate-member rejection, well-formed Unicode validation before pack/projection hashing and offsets, and negative fixtures/unit checks. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6Sq` | Major | Added conflict detection by typed response identity; pair-array order is canonicalized for matching, sequence order remains significant. Added conflicting choice/matching negatives and a distinct valid ordering case. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6St` | Minor | Fixed derived-fixture manifest precedence/removal and added a selected external manifest mismatch fixture. | Passed exact commit. |
| `PRRT_kwDOWIviuM7Dx6Sw` | Minor | Replaced unsafe value interpolation in unsupported schema-version diagnostics with type-aware fixed text; added a hostile object fixture. | Passed exact commit. |
| `PRRT_kwDOWIviuM7DzPNH` | Minor | Bounded all v1.1 unbounded integer fields and caught designated canonical-input errors with a stable diagnostic so fixture processing continues. Added separate unsafe step-sequence and highlight-offset fixtures. A Luna review found and fixed a generator redefinition order defect in `bdf9fba`; the exact recheck passed. | `/root/arc02_luna_recheck` passed `bdf9fba22ff771fd553b037893ffd0fbc7b7bba8`. |

All eleven CodeRabbit inline threads were replied to and resolved after exact-revision Luna rechecks. The CodeRabbit architecture findings in review `PRR_kwDOWIviuM8AAAABeVkZew` were separately triaged and recorded below; all three were fixed at `f0986bb` and passed independent Luna recheck.

| Finding | Severity | Evidence and disposition | Independent recheck |
|---|---|---|---|
| `ARC02-REV-04` | S2 | The v1.1 learner projection and evaluator manifest did not provide the puzzle ContentVersion reference needed by an offline attempt writer. Added allowlisted pack and per-puzzle `contentVersionRef` values, exact projection parity, unit assertions against source ContentVersion records, and real references in the attempt example. | `/root/arc02_luna_recheck` passed exact `f0986bb96f8599184f4202ec2093c7e41063f3dd`. |
| `ARC02-REV-05` | S2 | `readFileSync(..., 'utf8')` replacement decoding and parsed JavaScript numbers could lose original bytes/precision. Added fatal UTF-8 checks for v1.1 artifacts and a pre-parse exact safe-integer token check with stable diagnostics; fixtures cover malformed bytes in pack, projection, evaluator, and a fractional number that rounds to an integer. v1.0.0 input handling stays on its accepted path. | `/root/arc02_luna_recheck` passed exact `f0986bb96f8599184f4202ec2093c7e41063f3dd`; fixture batch continued with stable IDs. |
| `ARC02-REV-06` | S2 | Unicode rejection had run on v1.0.0 packs and projections. Scoped strict Unicode checks to v1.1.0 and added `valid-v1.0-legacy-unicode.json` with an escaped lone surrogate in an unprojected answer rationale; it remains accepted. | `/root/arc02_luna_recheck` passed exact `f0986bb96f8599184f4202ec2093c7e41063f3dd`. |

At implementation head `f0986bb96f8599184f4202ec2093c7e41063f3dd`, PR #41 was open and `mergeStateStatus` was `CLEAN`. Its required aggregate `ci`, all six child jobs (`lint`, `typecheck`, `unit`, `content-audit`, `build`, `browser-smoke`), and both Socket Security checks passed. CodeRabbit's aggregate status was `skipping`; all eleven inline threads were resolved, and the three architecture findings have independent Luna rechecks recorded above. The evidence packet update changes the PR head and therefore needs fresh required checks before merge.

At packet commit `b849450ff98c6bb4132ccd46799fd1fc97656d11`, PR #41 remained open and `CLEAN`; `ci`, all six child jobs, and both Socket Security checks passed. CodeRabbit remained skipped and all eleven inline threads were resolved. The packet reviewer `/root/arc02_packet_luna_review` passed this exact packet revision with no findings. This next packet-only update changes the PR head and therefore needs another fresh required-check run before merge.

The packet-path/revision corrections and review history are recorded above. Issue #32 will pin the final packet revision after a separate final packet/Issue/PR record review.

## Author verification at implementation candidate `f0986bb96f8599184f4202ec2093c7e41063f3dd`

- `pnpm schema:fixtures:arc02` — passed; generator completed.
- `node scripts/build-schema-fixtures.mjs` — passed; generated the v1.0.0 compatibility fixture without changing accepted baseline files.
- `pnpm schema:validate` — passed all 24 v1.0.0 and 31 v1.1.0 fixture expectations, including exact error sets, v1.0.0 compatibility, malformed-byte rejection, exact numeric-token checks, and learner/evaluator separation.
- `pnpm lint` — passed.
- `pnpm typecheck` — passed.
- `pnpm unit` — passed: Vitest 2 files / 9 tests; Node schema tests 3 / 3.
- `pnpm content-audit` — passed (`smoke-pack@smoke-pack-1`).
- `pnpm build` — passed.
- `pnpm browser-smoke` — passed (2 tests).
- `git diff --check` — passed.
- Root-level v1.0.0 content/projection schemas and all existing ARC-01 fixtures were compared with merge `735ca1e3096db7d9b0170cce42c1bbe5443f417c`; no existing baseline file changed. The new legacy-Unicode regression fixture was generated separately.

These checks establish deterministic structure and local shell operation only. They do not qualify v1.1.0 content for public release. The protected PR checks at implementation head `f0986bb96f8599184f4202ec2093c7e41063f3dd` passed: `ci`, `lint`, `typecheck`, `unit`, `content-audit`, `build`, `browser-smoke`, and both Socket Security contexts. CodeRabbit aggregate status was skipped, with all eleven inline threads resolved. A final packet recheck and fresh required-check run are pending on this evidence update. The packet commit, latest PR head, and merge commit will be pinned in Issue #32.
