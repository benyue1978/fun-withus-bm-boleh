# CONTENT-OPS-02 — Independent content review protocol

Issue [#6](https://github.com/benyue1978/fun-withus-bm-boleh/issues/6) adds the portable [review skill](../../skills/bm-boleh-content-review/SKILL.md), [five checklists](../../skills/bm-boleh-content-review/checklists.md), and [report schema](../../content/reviews/review-report.schema.json). The [sample report](sample-review.json) reviews the bounded [CONTENT-OPS-01 packet](../CONTENT-OPS-01/sample-author-packet.v1.2.0.json), using its reproducible synthetic pack as supporting evidence.

## Reproduce

From the repository root with the pinned Node and pnpm installed:

```sh
pnpm install --frozen-lockfile
node artifacts/CONTENT-OPS-01/build-sample.mjs --out /tmp/bm-content-ops02-sample
node --test tests/content-reviews/review-report.test.mjs
```

The test checks schema shape, exact input hashes and recorded Git revision format, actor separation, lens coverage, finding references, and negative schema mutations. The release gate belongs to CONTENT-OPS-03. Schema validation alone cannot establish actor independence or that review occurred.

## Review scope and evidence

The sample binds the packet bytes to SHA-256 and separately pins the content schema, author and reviewer skills, accepted graph/template/calendar/vertical-slice artifacts, and author validation evidence. The packet's content-version ID refers to the generated pack recorded in the author validation report. Generated outputs are recreated locally and are not published.

The reviewer inspected all five lenses and rebuilt the author packet. The report preserves open S2 findings on language/source usage, timing evidence and transfer. Structural validation passes while candidate status remains blocked. Historical finding RECHECK-R1 references the independent packet review documented in CONTENT-OPS-01. Its earlier reviewed hash differs from the final packet hash and the final integration review is recorded separately in that handoff. This historical evidence concerns workflow wording and locale/register tags only. It supplies no qualified language approval.

Review metadata, answer routes, rights records and actor identities remain internal. The protocol requires a different agent for review and independent recheck after fixes. It cannot prove semantic truth, Malay fluency, legal rights or real learner suitability. Qualified Malay-editor review is optional evidence for internal MVP and required for public beta alongside rights clearance and learner validation. No release is authorized.

## Independent workflow review

Pending independent review of the exact PR revision. Record reviewer identity, reviewed revision, findings, dispositions and independent rechecks before acceptance.
