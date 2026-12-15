# VS-08 — Persisted due-review integration

Issue [#97](https://github.com/benyue1978/fun-withus-bm-boleh/issues/97) connects the [VS-05 view](../VS-05/README.md) to the [VS-07 local review adapter](../VS-07/README.md). The accepted [VS-03 shell](../VS-03/README.md) remains responsible for Spark navigation and pending-write guards.

## Dependencies

| Artifact | Accepted revision |
| --- | --- |
| VS-05 standalone view | `3b22488a4217f8f6146f34a5255b41c2de8a870c` |
| VS-07 review persistence | `cac105529826e76906970836f685011c5c50eaf3` |
| VS-03 learner shell | `f40209376e972e1cfea3badc04ef2a307a18cc9f` |

## Behavior and boundaries

The development-only puzzle bridge schedules the primary target after an accepted step. [ReviewSessionStore](../../src/learner/review-session.ts) uses the accepted review-v1 transitions, checks the pinned prompt version and current schedule, and waits for a persisted acknowledgement. The repository records immutable events and the profile clock high-water mark. Pending writes retain their action ID for retry. Journaled changes recover on reload. Unconfirmed changes block navigation and warn before closing.

[DueReview](../../src/components/DueReview.tsx) shows one due item, queue position, the introduction day, and the profile-local deadline. A literal normalized model match can continue directly. Other replies show the model and ask the learner to choose whether the reply fits or needs practice. This self-check does not assess Malay meaning automatically. Raw reply text is not written to the review journal. The model is displayed after submission. Deferral uses the committed transition's actual clock and deadline.

The development bridge uses the existing synthetic conformance projection, whose transfer contexts and answer models are placeholders. The VS-05 visual study contains illustrative scenarios. Production content, language quality and release eligibility remain separate gates. The bridge is excluded from production builds until an accepted pack and runtime integration are available. Offline navigation after loading a verified puzzle uses a shared in-memory projection, a preloaded review bridge and native IndexedDB. The review heading receives focus after the bridge loads. Offline reload of the development server is outside this bridge's coverage. The static PWA cache is covered by the existing offline tasks.

## Evidence

The [capture index](capture-index.json) maps real development-journey captures at 320, 390, 768 and 1440 CSS px. It includes self-check, defer and empty states at 390 and 1440. The capture script uses a fresh browser context per width, a fixed clock and reduced motion. Native browser tests exercise the due boundary, keyboard focus, offline writes, reload, rollback, self-check and mismatched content versions. Unit tests cover stable retry, stale schedules and response privacy.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
CI=1 pnpm browser-smoke
node artifacts/VS-08/capture.mjs
shasum -a 256 -c artifacts/VS-08/SHA256SUMS
git diff --check
```

Independent review and any findings are recorded on [issue #97](https://github.com/benyue1978/fun-withus-bm-boleh/issues/97). VS-06 covers the complete integrated journey after VS-09 is accepted.
