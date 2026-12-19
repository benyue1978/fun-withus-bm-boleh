# FOLLOWUP-DUE-01

Issue [#408](https://github.com/benyue1978/fun-withus-bm-boleh/issues/408) addresses the Today review count becoming stale in an open tab. The accepted review schedule and local progress remain unchanged.

## Output

The overview returns the next effective review deadline after validating the stored schedules. A one-shot timer refreshes the overview at that deadline. Long delays are bounded and rearmed, and a backward clock adjustment rechecks the deadline. Focus and visibility changes continue to refresh suspended tabs. Active learning components stay mounted.

## Verification

- `tests/review-due-snapshot.test.ts` covers scheduled and deferred boundaries, profile validation and the observed-clock high-water mark.
- `tests/due-count-refresh.test.tsx` covers successive deadlines, clock rollback, focus/visibility and an unfinished reply.
- `tests/browser/due-count-refresh.spec.ts` seeds real IndexedDB review transitions and checks the Today count at deferred and scheduled deadlines with a browser clock.
- Focused Vitest and Chromium tests, lint and typecheck passed. Required hosted CI remains the merge gate.

## Review

Independent reviewer `arc00_final_reviewer` reviewed the clock, timer, lifecycle and task-preservation changes. No blocking finding was identified. The suggested clock rollback and focus/visibility test gaps were covered in the final tests. Exact revision evidence follows.

Independent recheck passed with no new findings. Reviewed SHA-256

- `src/App.tsx` c8111a22b969aa15b55fefe6da4b74ce01f32b3fe10fc04797fc1c930645c97d
- `src/domain/review-scheduling.ts` df52b09a24c48c94dcb1790f001132c0914b3dca3f8d9c242c4e22ad50aea488
- `src/learner/journey-overview.ts` 198a87e5b3547c3bcab285b53e323e2a123e7fd9f67516d915d9d4fc27eab011
- `tests/due-count-refresh.test.tsx` 2289c1502927904f1def1cdcf8a82f814357b76b757c64f647051d714ef72a83
- `tests/review-due-snapshot.test.ts` b2a5d0cc21129fb94af5f55892d88318857673bf4e55e10dffb653ee9ff0e1c5
- `tests/browser/due-count-refresh.spec.ts` 39351569e4d3a4287b4bcdfc13fecd23eedc0dfeac017eeacaf2c1b3f5cdb076
