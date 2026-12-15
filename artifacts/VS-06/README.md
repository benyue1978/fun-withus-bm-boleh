# VS-06 — Independent vertical slice review

Issue [#84](https://github.com/benyue1978/fun-withus-bm-boleh/issues/84). Reviewer `/root/vs06_audit` did not author VS-01–VS-09. Source under review is merge `15b422ee52bb14dfd5b7431504aec79a6aedb900`. The review covers the development integration and the separate production static boundary. No learner study, qualified language review or rights clearance is claimed.

## Accepted inputs

| Slice | Merge revision | Artifact |
| --- | --- | --- |
| VS-01 | `95d67dedd5f2ca9f92dd49eaa58f35c110fa154b` | [Today and feedback](../VS-01/README.md) |
| VS-02 | `9f3c4edfcfd2bbbabb04670c0154753afc6fd13a` | [Situation puzzle](../VS-02/README.md) |
| VS-03 | `f40209376e972e1cfea3badc04ef2a307a18cc9f` | [Spark and save](../VS-03/README.md) |
| VS-04 | `00cb11d636e117ea976300ab8070e8bf37c68de3` | [Local progress](../VS-04/README.md) |
| VS-05 | `3b22488a4217f8f6146f34a5255b41c2de8a870c` | [Due review view](../VS-05/README.md) |
| VS-07 | `cac105529826e76906970836f685011c5c50eaf3` | [Review history](../VS-07/README.md) |
| VS-08 | `29b5944cedd962476313223c883438c43c8923f3` | [Integrated review](../VS-08/README.md) |
| VS-09 | `15b422ee52bb14dfd5b7431504aec79a6aedb900` | [Puzzle recovery](../VS-09/README.md) |

## Review results

| Lens | Evidence and result |
| --- | --- |
| Static relationships | Followed `openAttemptContext` in [puzzle binding](../../src/domain/puzzle-attempt.ts), the [evaluator](../../src/domain/response-evaluator.ts), [Spark](../../src/components/SparkReading.tsx) edition → puzzle → target → highlight checks and SHA-256 verification, and [review session](../../src/learner/review-session.ts) prompt/version selection. Invalid references are rejected; save and undo acknowledge and read back the stored target. `content-audit` validates structural records and reports blocked synthetic candidates. |
| Time | Compared the pinned MYT release in [route release](../../src/learner/route-release.ts) with the independent profile clock in [review scheduling](../../src/domain/review-scheduling.ts). Reviewed inclusive deadlines, local calendar scheduling, high-water rollback and the checkpoint scheduling anchor. [Recovery tests](../../tests/browser/puzzle-recovery.spec.ts) cover crash and rollback; [review tests](../../tests/browser/review-progress.spec.ts) cover stale clocks and concurrent writers. |
| Learner journey | [Full journey regression](../../tests/browser/vertical-slice.spec.ts) checks prelaunch, hint, rejection, reload, retry, five accepted steps, accepted checkpoint reload, linked Spark, save/undo, all five due deferrals, reload, clock rollback and self-check. [Persisted review tests](../../tests/browser/persisted-review.spec.ts) cover offline writes and reload. [Spark tests](../../tests/browser/spark-reading.spec.ts) cover journal recovery and conflicting tabs. |
| Production handoff and portability | Inspected [app entry](../../src/App.tsx), [development bundle binding](../../src/learner/dev-projection-cache.ts), [IndexedDB adapter](../../src/adapters/indexeddb-progress.ts) and [portable transfer](../../src/domain/progress-transfer.ts). Development bridges are excluded from production JS; the production route remains unavailable pending accepted content integration. The built static output retains the existing offline synthetic fixture. Export/import validates versioned history and reserves pending writes; browser storage can be evicted. |
| Accessibility | Inspected native radio/input/button semantics, focus transfer, status/error announcements, reduced-motion styles and responsive captures. [VS-09 captures](../VS-09/capture-index.json), [VS-08 captures](../VS-08/capture-index.json), [VS-03 captures](../VS-03/README.md#evidence) and [VS-02 captures](../VS-02/README.md#evidence) provide 320/390/768/1440 or 390/1440 evidence as applicable. Browser tests exercise keyboard focus and narrow reflow. Real assistive-technology testing remains open. |

## Findings and disposition

No S1 or S2 finding was identified in this review. The integrated test initially assumed one due item after five accepted steps. The fixture schedules five distinct targets; the test now verifies each deferral and the empty queue. The focused rerun passed. This was a test expectation correction and does not change runtime behavior.

| ID | Severity | Evidence | Disposition / owner |
| --- | --- | --- | --- |
| VS06-R1 | S3 | Browser automation and historical captures cannot establish real screen-reader or device behavior. | Open, nonblocking. ACC-01 owns device and assistive-technology validation. |
| VS06-R2 | S3 | Synthetic placeholders and development bridges cannot establish Malay accuracy, rights or public release readiness. Production route is guarded in App. | Open, nonblocking for this slice. Content operations and PACK-01 own approved content integration; qualified editor and rights clearance remain separate gates. |
| VS06-R3 | S3 | Offline development reload requires cached app modules; the dev harness simulates resource replay. Native production offline shell behavior is tested separately in [shell tests](../../tests/browser/shell-offline.spec.ts). | Open, nonblocking. OFF-01 and subsequent pack/offline work own production integration validation. |

VS06-R4 (S2) — Independent PR review found that the initial regression changed the clock twice without observing the later time and never exercised a backward jump. The test now reloads at 2 Feb 12:00 UTC, verifies the persisted profile high-water, rolls back to 1 Feb 16:00 UTC, reloads, and verifies all five due items and the unchanged high-water before completing a self-check. The original finding remains open pending independent recheck of the fix at the updated PR head.

The independent PR reviewer should verify this evidence and the regression at the PR head before merge.

## Verification

From the repository root with Node 24.21.0, pnpm 12.9.1 and Playwright Chromium.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
CI=1 pnpm exec playwright test tests/browser/vertical-slice.spec.ts --workers=1
git diff --check
```

At the reviewed source revision, lint, typecheck, unit, content-audit and build passed, and browser-smoke passed 77 tests. The added focused regression passed in Chromium. Content audit reported three blocked synthetic candidates and 90 Spark word-count findings; it checks recorded structure and evidence only. Production output was inspected for quoted internal workflow state values in `dist/content` and `dist/assets`, with no matches. The existing offline fixture is synthetic. This inspection is not a general proof of absence of metadata or a release authorization.
