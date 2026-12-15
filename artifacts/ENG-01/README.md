# ENG-01 — Portable response evaluator

Issue [#65](https://github.com/benyue1978/fun-withus-bm-boleh/issues/65) delivers a headless, pure TypeScript evaluator. Independent game-system and portability review passed at `a8d6180e24d7bd009cdd7b0dab7fedfa061314ec` after both S2 findings were closed. The packet-only disposition update awaits final consistency recheck. No player screen, persistence, network request or release action is included.

## Accepted inputs

- ARC-02B merge `e4bb163e9d55449a264e2cd32fb939dee8593602` provides v1.2 schemas, source fixture and separate learner projection and evaluator manifest.
- ARC-03 merge `d347e20cfdf3d53803bf9c190b1d0baea0be5e14` provides the four template contracts and 25 independently specified expected cases.
- The [ARC-03 runner](../../scripts/arc03-conformance.mjs) validates source, projection and manifest against their schemas before binding the [domain evaluator](../../src/domain/response-evaluator.ts). The live [manifest builder](../../scripts/evaluation-manifest.mjs) re-exports the same TypeScript identity used by evaluation, schema validation and content audit. The original ARC-02B tool is preserved byte-for-byte as a [historical text snapshot](historical/evaluation-manifest.v1.2.mjs.txt). ARC-03 verifies its accepted historical pin against that snapshot, while the current builder and evaluator are pinned by QA-01. The old unbound evaluator export was removed and its tests now use the bound domain API.

## Boundary and use

1. Validate source pack, generated projection and evaluator manifest against the pinned v1.2 schemas and source integrity checks before use. Verify the pack checksum in the build pipeline. The evaluator does not calculate a cryptographic checksum or authenticate a source.
2. Call `bindEvaluationManifest(manifest, projection)` once for the matching verified pack. It checks version, pack identity/checksum agreement, unique puzzle and step IDs, supported template versions, interaction kind, complete offered-ID membership, feedback references and unique response identities. A malformed or ambiguous binding returns `null`. Partial rejected ordering/matching routes permitted by the source contract are retained in the source artifact but omitted from the executable index. Incomplete requests therefore return unmatched without invalidating the rest of the pack. Retained data is copied and frozen.
3. Pass the binding and a request containing `contentRef`, `puzzleId`, `stepId`, `templateRef` and `response` to `evaluateResponse`. The content reference includes schema version, pack ID/version and checksum. The request must match the bound template ID/version and exact puzzle and step.
4. A routed response returns only `{outcome: "accepted" | "rejected", feedbackRefId}`. All other requests return `{outcome: "unmatched"}`. Resolve feedback only in the matching learner projection step. A caller should preserve incomplete input as a draft and offer generic retry/exit on unmatched.

Choice compares exact option IDs. Word/meaning compares the exact form and meaning IDs. Ordering compares the complete sequence without sorting. Matching compares directed pairs with each offered endpoint used once and ignores pair-record order. IDs are never trimmed, translated or case-folded. The input boundary accepts JSON values. The domain has no browser or Node imports.

The static evaluator and its routes are inspectable in a client. The projection excludes answer routes and workflow metadata, but this is not an anti-cheat or secrecy boundary. Do not serialize the bound evaluator into learner content or display internal identifiers as feedback.

## Verification

| Command | Observed result |
|---|---|
| `pnpm template:conformance:arc03` | Passed, 4 templates / 25 cases, accepted 5 / rejected 5 / unmatched 15. |
| `pnpm lint` | Passed. |
| `pnpm typecheck` | Passed. |
| `pnpm unit` | Passed, Vitest 13/13 and Node 48/48 including 9 evaluator tests. |
| `pnpm content-audit` | Passed, 3/3 schema versions structurally valid, 3 synthetic candidates blocked, 90 Spark word-count findings. |
| `pnpm build` | Passed, production smoke shell build. |
| `pnpm browser-smoke` | Passed, 22/22 existing browser tests. |
| `git diff --check` | Passed. |

[Evaluator tests](../../tests/domain/response-evaluator.test.mjs) reuse the independently specified ARC-03 expectations and cover malformed keys, sparse/duplicate IDs, wrong content/puzzle/step/template versions, incomplete routes, ambiguous routes, feedback leakage, sequence and pair ordering, and snapshot isolation. A Vite library build verifies the module bundles for the browser with zero imports and executes the resulting module against a fixture. The browser-smoke suite covers existing shell and persistence behavior, not a player UI.

The QA-01 expected report and checksum list were refreshed for changed package scripts, ARC-03 runner, shared identity, audit and source snapshot pins. The report's structural outcomes are unchanged. The audit now reports invalid typed identities, including repeated matching endpoints. [SHA256SUMS](SHA256SUMS) pins the changed source and test inputs.

## Independent findings and fixes

The independent game-system / portability review of `d232daa75c1e4ca2bd34e939ad44accb77f89d94` raised two S2 findings. Fix implementation is `5c7524b20a22f592a22f09f40beacc4ea18c2482`. Independent reviewer `arc04_review` rechecked exact revision `a8d6180e24d7bd009cdd7b0dab7fedfa061314ec` and returned PASS with both S2 findings closed.

| Finding | Evidence | Fix and recheck status |
|---|---|---|
| ENG-R1 / S2 | Live schema validation and audit used a separate identity implementation, allowing divergent handling of duplicate ordering IDs, whitespace and repeated matching endpoints. | Fixed in `5c7524b`. All live identity consumers share the TypeScript function. Removed the old live unbound evaluator, added invalid-identity audit reporting and cross-consumer tests. Historical source bytes remain available in the pinned text snapshot. Closed by `arc04_review` at `a8d6180`. |
| ENG-R2 / S2 | Full-coverage checks on rejected ordering and matching routes rejected packs allowed by the source contract. | Fixed in `5c7524b`. Bind partial rejected routes without indexing them; partial submissions return unmatched and complete accepted routes remain usable. Regression constructs a checksummed pack and verifies audit structural pass and evaluation. Closed by `arc04_review` at `a8d6180`. |

## Independent review handoff

The independent game-system / portability recheck at `a8d6180e24d7bd009cdd7b0dab7fedfa061314ec` passed. The following lenses define the portable review scope. This packet-only update records that verdict and awaits final consistency recheck.

| Lens | Review focus |
|---|---|
| Static relationships | Bind IDs, template kinds, complete routes and feedback references to the same validated projection. |
| Time and version | Reject stale content references and template versions. Replay requires the original verified snapshot. |
| Learner journey | Accepted/rejected routes expose feedback IDs only; unmatched supports generic recovery. |
| Process and handoff | Reproduce commands and verify the independent expectations and refreshed QA-01 hashes. |
| Portability | Inspect browser bundle, exact JSON identity rules and absence of framework or storage dependencies. |

The fixture is synthetic and does not establish Malay correctness, rights clearance, learner validation or release authorization. DES-11 and FONT-01 remain gates for player-facing screens.

## Integration with ENG-02 and OFF-01

ENG-02 (#68) and OFF-01 are now on main. The integration merge at 6436b8373d48455bedbdde404c4eca27251d88f5 changes the shared package and lockfile and adds offline shell behavior; it does not change the evaluator API or conformance contract. QA-01 report and checksum evidence were regenerated from the combined sources. On the merged tree, lint, typecheck, unit, content-audit, build and ARC-03 conformance pass. Browser-smoke exercises 32 cases; its first integrated run exposed ENG01-IR1 below. The checksums below identify the merged revision. Independent review of this merge delta and final CI are required for this PR.

Integration review found ENG01-IR1 (S2): the old offline test adapter imported the Node manifest builder and expected its former evaluator API. The shared evaluator exports the bound domain API, so that test failed after merge because evaluateResponse was not exported. The offline adapter now imports and calls the same canonical domain binder/evaluator as the browser engine and injects that exact module into its data-URL harness. This keeps private routes in the test input and learner feedback in the projection. The focused offline browser case and the full 32/32 browser suite pass. Independent reviewer arc04_review passed the implementation at 1287cd838498331eb6b553f245b3d1d9943e781d, including the offline projection and checksum checks. The reviewer raised S3 ENG01-IR2 because this packet still described the full suite as running; this update records the completed result. Final packet consistency recheck remains required.
