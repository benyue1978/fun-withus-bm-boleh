# PACK-05 — Local assembled candidate build

Issue [#288](https://github.com/benyue1978/fun-withus-bm-boleh/issues/288). The explicit `assembled-internal` mode verifies a pinned PACK-03 manifest and assembles its content before producing the same content-addressed projection and evaluator assets used by the existing runtime. The default configured path remains unchanged. Vercel environments reject this mode.

From the repository root, supply the repository-relative manifest path and its byte SHA-256:

```sh
BM_PACK_MODE=assembled-internal \
BM_CANDIDATE_MANIFEST=artifacts/PACK-04/manifest.json \
BM_CANDIDATE_MANIFEST_SHA256=<sha256> pnpm build
```

The manifest must exist and pass the full assembler. This is a local evaluation mode. PACK-06 will verify the actual accepted candidate in a browser. Public release remains separately gated.

```sh
node --test tests/assembled-internal-pack.test.mjs tests/public-candidate-assembly.test.mjs tests/production-pack.test.mjs
pnpm exec eslint scripts/production-pack.mjs tests/assembled-internal-pack.test.mjs tests/fixtures/public-candidate-assembly.mjs tests/public-candidate-assembly.test.mjs
```
