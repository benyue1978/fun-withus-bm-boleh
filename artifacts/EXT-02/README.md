# EXT-02 restricted review handoff

Issue [#327](https://github.com/benyue1978/fun-withus-bm-boleh/issues/327) supplies a portable draft packet for qualified Malay editorial and rights review. The packet covers 30 morphology examples and every choice in eight dialogue graphs. Each item retains its context, source scope and pending language, culture and rights fields. The packet records exact source file hashes and the pack checksum.

This checked-in template is public and contains no completed decisions. Transfer a copy to the authorized review workspace before recording decisions. Do not add names, contact details, private correspondence or confidential review notes to the repository. Store completed reviews in the approved restricted system and bind any eventual release evidence separately to exact content hashes.

From the repository root, run:

```sh
node scripts/editorial-rights-handoff.mjs --check
node --test tests/editorial-rights-handoff.test.mjs
```

Use `--write` to regenerate the packet after an authorized change to the pinned inputs and corresponding pin updates in the exporter. With no flag the exporter writes JSON to standard output. The exporter rejects changed source bytes until the pins are updated. Review source changes and coverage before updating pins.

The packet is unapproved. Reviewers may record decisions and scoped rationale in a separate restricted copy. Language review should address form, sense, register and feedback. Cultural review should address context and appropriateness. Rights review should verify each source scope and intended distribution. Pending fields confer no permission. This exporter cannot authorize publication, alter learner projections or establish qualified review.
