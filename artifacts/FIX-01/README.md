# FIX-01 — Keyboard checkpoint focus

Issue [#155](https://github.com/benyue1978/fun-withus-bm-boleh/issues/155). The accepted QA-03, REV-01 and ACC-01 evidence contains no open S1/S2 internal journey findings. This change resolves the limited S3 focus loss recorded as ACC01-R3. Other findings remain tracked below.

## Before and after

The situation puzzle disabled its entire radio fieldset while saving a checkpoint. In Chromium, keyboard selection could move focus to the document body. The next Tab could reach Check answer, but arrow navigation required refocusing the choices.

The fieldset remains focusable during a pending checkpoint and exposes its busy state. Selection is guarded while the checkpoint is in flight. Failed checkpoints and submission retries still disable the choices. The regression fixture holds a checkpoint open, checks focus during the wait, releases it and verifies arrow navigation.

| Finding | Severity | Disposition |
| --- | --- | --- |
| ACC01-R3 | S3 | Fixed in this change. Independent recheck required against the final head. |
| QA03-R1 | S3 | Deferred. Frontend maintainer owns initial chunk measurement and optimization before launch. |
| QA03-R2 | S4 | Deferred. Accessibility owner owns real assistive-technology validation. Browser accessibility snapshots do not establish speech behavior. |

ACC01-R1 and R2 were independently rechecked with PACK-01. No S1/S2 was reported in the scoped QA-03 review. REV-01 vectors are synthetic conformance evidence.

## Verification

Run `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit`, `pnpm build`, and `CI=1 pnpm browser-smoke --workers=4`. The focused case is in [situation-puzzle.spec.ts](../../tests/browser/situation-puzzle.spec.ts). [SHA256SUMS](SHA256SUMS) pins the changed implementation and fixture. The [captures](captures/) show the focused radio during a held checkpoint at 320, 390, 768 and 1440 pixels. Set `FIX01_CAPTURE=1` for the focused case to regenerate them. Local standard checks passed with 126 Chromium tests, and the capture case passed separately. Independent review and exact-head CI are recorded on the linked PR.
