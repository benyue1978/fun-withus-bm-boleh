# CNT-19 · Balance the four puzzle templates

[Issue #176](https://github.com/benyue1978/fun-withus-bm-boleh/issues/176) addresses the allocation discovered during CNT-16 intake. The accepted first 28 editions used the four templates 8/8/8/4. Matching capstones for Days 29–30 alone would leave the counts at 8/8/8/6.

## Deliverable

The [portable override](../../content/overrides/cnt-19-template-balance.json) replaces the interaction of Days 25 and 26 with context-expression matching. It preserves puzzle, step, target and first-transfer IDs. Its supersession list records the old answer and editorial records. The original CNT-14 draft and historical reviews remain unchanged.

Apply `applyPuzzleBalance(graph, overlay)` from [apply.mjs](apply.mjs) once to the assembled original graph. It checks original puzzle checksums, refuses stale or repeated application, and replaces the corresponding editorial records with provisional records for the new copy. Preserve the original artifacts as history. CNT-18 and PACK-02 must audit the effective graph. [Input revisions](input-revisions.json) pin the exact source bytes and Git revisions.

## Reproduce

```sh
pnpm install --frozen-lockfile
node artifacts/CNT-19/build.mjs
node --experimental-strip-types artifacts/CNT-19/verify.mjs --write
node --experimental-strip-types artifacts/CNT-19/verify-render.mjs --write
shasum -a 256 -c artifacts/CNT-19/SHA256SUMS
```

The verification checks 20 typed routes and the actual matching component with synthetic surrounding content. It also counts the 28 accepted puzzles after applying the override. Two matching capstones would produce 7/7/8/8. The final count remains subject to CNT-18. The source archive can reproduce the output without Git; verify input revisions against repository history separately.

The [independent five-lens review](review.json) records two S2 fixes and one deferred S3 language observation. Run `node artifacts/CNT-19/verify-review-record.mjs` to check the recorded evidence.

## Limits

The new text is original provisional agent-authored copy. Lexical source links retain their original limited scope. No qualified Malay-editor decision, public rights clearance or learner validation is implied. Candidate eligibility remains blocked pending full evidence reconciliation.
