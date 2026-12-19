# LANG-FIX-02-MIGRATE

Issue #379. Author role `blind_b`. Base revision
`aeb559f0b52035eaa154c1f5c0df15c06aaac85c`. This is a local internal
evaluation candidate only. No public release or deployment is authorized.

## Bindings

The local candidate uses the accepted #378 manifest at
`artifacts/LANG-FIX-02-BUILD/candidate/manifest.json`, SHA-256
`29a00c0c077877a40bebe39895e6a6d1a41aaeb1a84fe586c88b3c3e5f8c002c`.
The target is pack 1.3.2, content checksum
`f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8`.
The registry binds exact pack, puzzle, template and step identities for
1.3.0 and 1.3.1. The manifest and all listed candidate file hashes are
checked before local bundling. Hosted internal builds remain blocked.

## Migration behavior

Historical records and review schedules remain intact. Compatible steps
receive credit only when the target, prompt, visible interaction and
evaluation routes agree. A changed task returns the learner to the earliest
changed step at or before the checkpoint. Drafts and hints transfer only
when the complete step is unchanged and the draft is recognized. Historical
accepted submissions are checked against the pinned routes. Conflicting
identities block substitution. Review schedules retain their original version,
dates and stage while using the explicitly bound corrected prompt and model.
Practice-error records retain the checksum of the schedule's source version.
Export/import continues to use the existing portable format.

The compatibility generator verifies unchanged route structure and emits
`src/domain/lang-fix-02-compatibility.json`. Run

```sh
node scripts/lang-fix-02-compatibility.mjs --check
pnpm typecheck
pnpm lint
pnpm unit
pnpm content-audit
pnpm build
pnpm browser-smoke
```

Focused tests cover both sources, mixed history, changed tasks and meanings,
forged submissions, stale references, corrected review models, portable
round trips, runtime asset bindings and hosted rejection. Browser coverage
includes the local 60-lesson candidate, offline resume and review. Independent
review and required CI remain necessary. These checks do not establish
qualified Malay-editor approval, rights clearance or learner validation.
