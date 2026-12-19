# REV-01 — Review time and prompt vectors

Issue [#120](https://github.com/benyue1978/fun-withus-bm-boleh/issues/120) supplies portable expected/actual vectors for review-v1. The checked-in [report](expected-actual.json) contains the input, independently specified expected output, actual engine output and result for each row. The [runner](../../scripts/rev01-vectors.mjs) loads the TypeScript modules through Vite without a browser or device timezone.

## Reproduce

```sh
node scripts/rev01-vectors.mjs --check
pnpm unit
shasum -a 256 -c artifacts/REV-01/SHA256SUMS
```

Use `node scripts/rev01-vectors.mjs --write` to regenerate after reviewing the contract and implementation changes. The report is deterministic and contains synthetic identifiers only. R04–R24 cover inclusive due boundaries, +1/+3/+7 and reset, late answers, 20:00 deferral, high-water clock changes, zone changes, DST gap/fold and stable queue ordering. R01–R03 and R25–R26 call the accepted journey function with a re-dated synthetic pack, including Day 30, oldest incomplete Day 17, and all-complete selection. Missing or mismatched snapshots are unavailable.

## Source inputs

The runner loads the current scheduler, calendar, journey and pinned-attempt
contracts. The report checksum is recorded in `SHA256SUMS`.

## Portability and limits

The clock, profile timezone and pinned timezone-rules version are explicit.
The scheduler retains absolute deadlines and prompt IDs. A mismatched content
version is unavailable. There is no migration or substitution of progress.

The vectors test scheduler and pinned-attempt behavior. They do not establish learner benefit, Malay quality, rights clearance or real device accessibility. Independent temporal and portability review is recorded on the PR.
