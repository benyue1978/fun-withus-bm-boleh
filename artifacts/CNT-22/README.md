# CNT-22 internal evidence for Days 16–24

This packet records provisional agent content review, not public release approval. It covers the original accepted CNT-08/09/10/11/12/13 material for editions 16–24. The accepted main tree and exact file revisions and byte hashes are in `baseline.json` and `input-pins.json`. The latter also pins the schema, skills, checklists, projection and response contracts. No historical draft is edited.

## Review and scope

`evidence.json` contains 369 reviewed objects, comprising 45 targets, 90 linguistic records, 45 steps, 90 answer variants, 45 transfers, 9 Sparks and 45 highlight references. Object hashes use the repository's canonical JSON SHA-256 implementation. File hashes cover exact bytes. Each record binds the object, source path and revision, reviewer actor and role, decision, specific evidence, linked source and findings. The original editorial records and source rights records remain visible. Original source files carry the full unmodified history.

The CNT-08 author is /root/eng04_finish. The 70 Day 16–17 target/linguistic/step/variant/transfer decisions in `delegated-review.json` were supplied by independent reviewer /root/design_merge. This file retains the received review bytes. The generator adds mechanically derived source references and normalizes the reviewer's `reviewPrompt` subject label to `transfer` in the output. /root/eng04_finish reviewed the remaining subjects, including the Day 16–17 Sparks authored by /root/design_merge. Actor run IDs were not exposed by the runtime. The independent reviewer for this evidence packet is assigned separately through the PR.

`observations.tsv` and `spark-observations.json` contain the semantic observations used with each object's actual text, options, hints, feedback, transfer and source pins. `findings.json` records the deferred S3 register/region limitation. The review is bounded to internal provisional use. It does not establish qualified Malay-editor approval, real learner validation, public clearance, semantic truth or legal clearance.

## Sources and permissions

The 45 source records bind original source and rights objects, individual Wikidata Lexeme sense and entity-byte pins, attribution and the Wikidata licensing statement. Only CC0 structured lexical facts are within the proposed internal projection scope. The original prose, examples, context, register and source-page text receive no permission or verification from those pins. Original editorial decisions remain not-reviewed. Public clearance is not established. No overrides are applied within this batch. The packet does not authorize a release or change learner projections.

## Reproduce

From the repository root, with Node 24 and `shasum` available:

```sh
sh artifacts/CNT-22/replay.sh
```

The replay checks the generated output, independently validates complete object coverage, hashes, source mapping, source rights, editorial history and actor separation, exercises four negative mutations, and verifies the packet checksum list. It does not need Git or a network. To regenerate after an independently reviewed change, run `node artifacts/CNT-22/generate.mjs`, then the replay checks and refresh `SHA256SUMS`.

Live source verification requires network access and Python 3:

```sh
for n in 08 09 10 11 12 13; do python3 artifacts/CNT-$n/verify-sources.py || exit 1; done
```

The original packet verifiers also check typed routes and synthetic complete-pack structural audit. Their successful results are evidence of structure and recorded source pins, not proof of language quality or permission. The separate public-beta gates remain qualified Malay-editor review, rights clearance and real learner validation.
