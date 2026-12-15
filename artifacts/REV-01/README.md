# REV-01 — Review time and prompt vectors

Issue [#120](https://github.com/benyue1978/fun-withus-bm-boleh/issues/120) supplies portable expected/actual vectors for review-v1. The checked-in [report](expected-actual.json) contains the input, independently specified expected output, actual engine output and result for each row. The [runner](../../scripts/rev01-vectors.mjs) loads the TypeScript modules through Vite without a browser or device timezone.

## Reproduce

```sh
node scripts/rev01-vectors.mjs --check
pnpm unit
shasum -a 256 -c artifacts/REV-01/SHA256SUMS
```

Use `node scripts/rev01-vectors.mjs --write` to regenerate after reviewing the contract and implementation changes. The report is deterministic and contains synthetic identifiers only. R04–R24 cover inclusive due boundaries, +1/+3/+7 and reset, late answers, 20:00 deferral, high-water clock changes, zone changes, DST gap/fold and stable queue ordering. R01–R03 and R25–R26 call the accepted journey function with a re-dated synthetic pack, including Day 30, oldest incomplete Day 17, and all-complete selection. R27–R29 cover pinned versions, explicit reviewed migration plans, and withdrawal without a successful answer. Negative mapping cases and unavailable snapshot recovery are included.

## Source pins

| Input | Accepted checkout | SHA-256 |
|---|---|---|
| [docs/architecture/review-v1.md](../../docs/architecture/review-v1.md) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `8a67d88b7246a189aef33f2fffc4419ed25ff12f591cfc8ae3108d9da59154c2` |
| [src/domain/calendar.ts](../../src/domain/calendar.ts) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33` |
| [src/domain/review-scheduling.ts](../../src/domain/review-scheduling.ts) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `e55482c2db93a27d4fceb42857868829bb95be8f04e6860e6a050ef94a5fb364` |
| [src/domain/puzzle-attempt.ts](../../src/domain/puzzle-attempt.ts) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `2c9e767a3af754458efa703fd42885928d85766d352f743c56674ec3ee73cf92` |
| [content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json](../../content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `45505ae33e67179370e30a0783fc64e38b79d0a85d1d3d4465f438d68065f59c` |
| [public/content/offline-example-v1.json](../../public/content/offline-example-v1.json) | `8e9f296d92ce7bb30bf05b1291c8f2a562257c6d` | `ddff58a4faec0fe52e2513106f766e2f720c6229a5a29c1bebb833d8612970b6` |
| [src/domain/daily-journey.ts](../../src/domain/daily-journey.ts) | `f4d10aea41ae4c10953ad60216f2dc7e8264a52e` | `65c11a2ceff61d07ecdb9d101387cb69105c49dc7f4062407a1f80901a752523` |

## Portability and limits

The clock, profile timezone and pinned timezone-rules version are explicit. The scheduler retains absolute deadlines and prompt IDs. [Prompt change planning](../../src/domain/review-prompt-policy.ts) preserves previous schedule fields, emits a proposed migration or withdrawal event, and refuses unreviewed or mismatched mappings. It does not persist those events, redact stored data, or authorize a release. The client currently fails closed for an unavailable version. Applying a future migration requires an atomic persistence and redaction adapter and a reviewed content release. Offline devices cannot receive a withdrawal while disconnected.

The vectors test algorithm behavior and plan shapes. They do not establish learner benefit, Malay quality, rights clearance or real device accessibility. Independent temporal and portability review is recorded on the PR.
