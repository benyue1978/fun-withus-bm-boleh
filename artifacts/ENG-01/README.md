# ENG-01 — Portable response evaluator

Issue [#65](https://github.com/benyue1978/fun-withus-bm-boleh/issues/65) delivers a headless, pure TypeScript evaluator. Independent game-system and portability review is pending. No player screen, persistence, network request or release action is included.

## Accepted inputs

- ARC-02B merge `e4bb163e9d55449a264e2cd32fb939dee8593602` provides v1.2 schemas, source fixture and separate learner projection and evaluator manifest.
- ARC-03 merge `d347e20cfdf3d53803bf9c190b1d0baea0be5e14` provides the four template contracts and 25 independently specified expected cases.
- The [ARC-03 runner](../../scripts/arc03-conformance.mjs) validates source, projection and manifest against their schemas before binding the [domain evaluator](../../src/domain/response-evaluator.ts). The historical ARC-02B manifest builder remains byte-identical to its accepted hash. Its older exported helpers remain for historical tooling and tests. The active ARC-03 response conformance path uses the TypeScript identity and evaluator directly.

## Boundary and use

1. Validate source pack, generated projection and evaluator manifest against the pinned v1.2 schemas and source integrity checks before use. Verify the pack checksum in the build pipeline. The evaluator does not calculate a cryptographic checksum or authenticate a source.
2. Call `bindEvaluationManifest(manifest, projection)` once for the matching verified pack. It checks version, pack identity/checksum agreement, unique puzzle and step IDs, supported template versions, interaction kind, complete offered-ID membership, feedback references and unique response identities. A malformed or ambiguous binding returns `null`. Retained data is copied and frozen.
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
| `pnpm unit` | Passed, Vitest 13/13 and Node 46/46 including 7 evaluator tests. |
| `pnpm content-audit` | Passed, 3/3 schema versions structurally valid, 3 synthetic candidates blocked, 90 Spark word-count findings. |
| `pnpm build` | Passed, production smoke shell build. |
| `pnpm browser-smoke` | Passed, 22/22 existing browser tests. |
| `git diff --check` | Passed. |

[Evaluator tests](../../tests/domain/response-evaluator.test.mjs) reuse the independently specified ARC-03 expectations and cover malformed keys, sparse/duplicate IDs, wrong content/puzzle/step/template versions, incomplete routes, ambiguous routes, feedback leakage, sequence and pair ordering, and snapshot isolation. A Vite library build verifies the module bundles for the browser with zero imports and executes the resulting module against a fixture. The browser-smoke suite covers existing shell and persistence behavior, not a player UI.

The QA-01 expected report and checksum list were refreshed for the changed package scripts and ARC-03 runner. The report's structural outcomes are unchanged. [SHA256SUMS](SHA256SUMS) pins the changed source and test inputs.

## Independent review handoff

The reviewer should inspect the exact proposed commit across the following lenses and record findings, fixes and independent rechecks.

| Lens | Review focus |
|---|---|
| Static relationships | Bind IDs, template kinds, complete routes and feedback references to the same validated projection. |
| Time and version | Reject stale content references and template versions. Replay requires the original verified snapshot. |
| Learner journey | Accepted/rejected routes expose feedback IDs only; unmatched supports generic recovery. |
| Process and handoff | Reproduce commands and verify the independent expectations and refreshed QA-01 hashes. |
| Portability | Inspect browser bundle, exact JSON identity rules and absence of framework or storage dependencies. |

The fixture is synthetic and does not establish Malay correctness, rights clearance, learner validation or release authorization. DES-11 and FONT-01 remain gates for player-facing screens.
