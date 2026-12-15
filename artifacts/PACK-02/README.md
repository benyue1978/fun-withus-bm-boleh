# PACK-02 · Local internal candidate

[Issue #154](https://github.com/benyue1978/fun-withus-bm-boleh/issues/154) binds the actual [30-edition pack](../../content/packs/bm-boleh-internal-v1.json) to the static learner build for local internal draft evaluation. The [independent content review](review.json) records the five review lenses, the exact pack hash, and the remaining S3 language limitation. The [bindings](release-bindings.json) and [input pins](review-inputs.json) identify 75 repository inputs. The [runtime configuration](../../content/runtime-candidate.json) selects this report and these bindings only after the gate passes.

## Scope and evidence

The pack SHA256 is `889c214df6ada9f9e7e9b136515d682f036bb4cbd0b2171f34d97aa720d70e22`. The learner projection SHA256 is `476bc70130f83e3b7e87edcbf673737c4b52f457233021d3f8be7cde06f81c70` and the evaluator SHA256 is `329bc3dab7499676191062b6a509f7191cd0a775c4cbf874f9510e1f2ea67bba`. The production-mode build emits both content-addressed assets and pins them in the offline manifest. The client verifies their hashes and content binding before starting a route. The build omits the smoke pack and development projection.

The [CNT-18 audit](../CNT-18/audit.json) covers 150 steps, 140 targets and first transfers, 150 highlights, 280 linguistic records, and 313 typed routes. The fixed 1 December 2026 Kuala Lumpur start is a repeatable local test calendar. It is not a launch date. The [rights scope](../CNT-18/rights-scope.json) limits original copy to internal draft evaluation. Source permissions cover only their recorded scope. Qualified Malay editorial approval, public rights clearance, and real learner validation remain pending. No public release or deployment is authorized. A Vercel Production build rejects this internal candidate.

The [screenshots](captures/) show the real candidate on the local production-mode server. Today and puzzle are captured at 320, 390, 768, and 1440 pixels. Spark and due review are also captured. The [browser scenarios](../../tests/browser/internal-candidate.spec.ts) exercise four templates, hints, rejection and retry, resume, offline completion and reload, saved stories, and due review. Keyboard, overflow, DOM, text, and accessibility snapshots are checked at the four widths. The browser coverage is Chromium. Existing smoke and development conformance suites explicitly select the unconfigured test shell. The real candidate uses a separate server.

## Reproduce

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
node --test tests/content-release/gate.test.mjs
node --test tests/content-operations/coordinator.test.mjs
pnpm exec eslint scripts/production-pack.mjs artifacts/PACK-02/verify.mjs
node artifacts/PACK-02/verify.mjs --git
pnpm build
node artifacts/PACK-02/verify.mjs --dist
CI=1 pnpm browser-smoke
git diff --check
```

The Git check requires the pinned commits in local history. Without Git history, omit `--git` to check the bytes against the recorded pins. The verifier checks self-review, stale content, a missing lens, revoked rights, and the Vercel Production guard. The build check verifies every offline asset hash. The unit suite also builds and checks the candidate in an isolated temporary directory. For opt-in screenshot reproduction, run `PACK02_CAPTURE=1 pnpm exec playwright test tests/browser/internal-candidate.spec.ts --workers=1`. The build reports an existing large initial JavaScript chunk. It remains a performance improvement candidate.

## Findings

- **PACK02-R1 · S3 · deferred** The historical `bungkus` source does not establish contemporary register or naturalness. The [review](review.json) binds the finding to the exact pack. A qualified Malay editor must assess it before public beta. The [rights ledger](../CNT-18/rights-scope.json) also retains unestablished public clearance for original materials.
- No S1 or S2 is open in the scoped content review. Independent technical review and its disposition are recorded on the pull request.
