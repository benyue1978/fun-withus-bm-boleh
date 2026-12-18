# GAME-05 · Branching dialogue

[Issue #319](https://github.com/benyue1978/fun-withus-bm-boleh/issues/319) adds an optional conversation for each of eight curriculum arcs. Each starts with two accepted responses leading to distinct follow-up scenes. A response that does not answer the scene offers feedback and can be retried. Clarification remains useful in real conversations; the exercise asks for a direct response. Dialogue does not change the scored lesson or store replies.

The original dialogues are bound to the PACK-04 checksum. Local legacy packs omit this activity. Public builds require separate dialogue editorial and rights records bound to the exact content hash and reject mismatched content. Source references describe their limited scope. Qualified language and rights decisions remain pending.

[Mobile](captures/l01.png) and [desktop](captures/l29.png) show the local candidate. Browser tests cover keyboard selection, feedback, branch continuation, focus and offline completion.

```sh
node --test tests/dialogue-practice.test.mjs
GAME05_CAPTURE=1 pnpm exec playwright test tests/browser/dialogue-practice.spec.ts
```

These checks establish structure and behavior. They do not establish language quality, rights clearance or learning outcomes.
