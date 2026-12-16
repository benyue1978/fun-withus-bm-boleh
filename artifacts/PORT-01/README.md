# PORT-01 · Local progress transfer

[Issue #202](https://github.com/benyue1978/fun-withus-bm-boleh/issues/202) exposes local progress file transfer in the learner's `/learn/progress` route. Export happens only after the learner presses **Download progress JSON**. The screen names confirmed collections and reports journaled/session-only actions excluded from the file. File selection is local. It validates the existing v1.0–v1.4 contract, presents the collection counts and additions/duplicates/conflicts, then requires an explicit confirmation before applying. Conflicts disable Apply. Cancel only discards the preview. The import adapter recomputes under its write lock and rejects a stale preview atomically.

The screen supports checksum-pinned saved phrases from v1.4 and identifies older saved records without checksums. Those older records remain accepted under their original schema and are treated as unavailable by Pocket until their exact version can be verified. The stable local profile can be restored from a backup initialized at a different creation time, while profile ID or timezone conflicts remain explicit. Import never uploads data or includes review findings, source research, notes, tokens, or pending journal actions.

## Evidence

- Base revision `365694bd18be6272ecdc5afe78921d9aec89047a`. The implementation and browser evidence are in the linked PR revision.
- [`LearnerProgressTransfer.tsx`](../../src/components/LearnerProgressTransfer.tsx) implements explicit download, local file preview, confirm/cancel and stale-preview recovery.
- [`progress-file-transfer.spec.ts`](../../tests/browser/progress-file-transfer.spec.ts) exercises versions 1.0–1.4, clean-profile import, duplicate replay, conflict/invalid/cancel, pending exclusion, offline operation, keyboard and 320/390/768/1440 CSS-pixel layouts against the real configured candidate.
- [`verification.json`](verification.json) records the local run and content identity. [Captures](captures/) show the transfer page at all four widths.
- [`SHA256SUMS`](SHA256SUMS) binds the report and screenshots.

## Reproduce

```sh
pnpm exec eslint src/components/LearnerProgressTransfer.tsx tests/browser/progress-file-transfer.spec.ts src/domain/progress-transfer.ts tests/progress-transfer.test.ts src/App.tsx
pnpm exec vitest run tests/progress-transfer.test.ts
pnpm exec playwright test tests/browser/progress-file-transfer.spec.ts --workers=1
pnpm lint
pnpm typecheck
pnpm unit
pnpm content-audit
pnpm build
pnpm browser-smoke
shasum -a 256 -c artifacts/PORT-01/SHA256SUMS
```

The focused browser suite uses Chromium, a fixed clock and the configured internal candidate server. No deployment or data migration is part of this task. Review is independently assigned.
