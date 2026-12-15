# CONTENT-OPS-04 — Portable workflow coordination

Issue [#19](https://github.com/benyue1978/fun-withus-bm-boleh/issues/19) defines the coordinator. The [skill](../../skills/bm-boleh-content-operations/SKILL.md), [runbook](../../docs/content/workflow-runbook.md), and [runner contract](runner-contract.json) describe the portable dispatch and evidence interface.

The [run record](agent-run-record.json) links the source Issue, accepted dependency revisions, actual agent event records, PR and candidate manifest. The [#117](https://github.com/benyue1978/fun-withus-bm-boleh/issues/117) trigger requests a replay of the accepted Day 08 packet without authoring a CNT edition. The original source packet and claims are retained as provenance. Agent IDs identify the actual dispatched agents. Run IDs are recorded as unavailable where the runtime does not expose them. The initial review found the source-issue mismatch, the author corrected it, and the independent recheck verified that fix. Language and transfer findings remain open for candidate use.

## Reproduce

```sh
pnpm install --frozen-lockfile
node tools/content-operations/coordinate.mjs artifacts/CONTENT-OPS-04/agent-run-record.json --intake
node tools/content-operations/coordinate.mjs artifacts/CONTENT-OPS-04/agent-run-record.json
node --test tests/content-operations/coordinator.test.mjs
node tools/content-operations/replay-evidence.mjs artifacts/CONTENT-OPS-04/fixture/fixed-packet.json
node tools/content-operations/gate-evidence.mjs
node tools/content-operations/index-review.mjs --write
node tools/content-operations/build-record.mjs https://github.com/benyue1978/fun-withus-bm-boleh/pull/119
pnpm content-audit
git diff --check
```

The replay audit reconstructs the original source pack and verifies that the replay preserves its authored patch, scope and inputs. The source pack remains blocked by unresolved source usage and editorial status. The separate gate vector exercises a positive internal candidate, negative cases and a clean learner projection using synthetic recorded fields. Its projection is a test artifact and cannot authorize the replayed source for release.

The coordinator checks recorded dispatch separation, hashes, lens coverage, fix/recheck links, the replay audit, gate vector and projection. CI performs deterministic validation only. Recorded actor IDs do not prove that review took place. No qualified Malay-editor approval, rights clearance or learner validation is claimed. Public beta requires separate evidence and a launch decision.

The review indexes are derived from the agent-authored schema reports. The coordinator verifies the indexes against those reports. The historical #5 issue snapshot is retained as original provenance; #117 is the replay trigger.
