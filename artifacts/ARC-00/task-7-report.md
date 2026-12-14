# Task 7 — ARC-00 implementation report

**Issue:** #26
**Original implementation base:** `7d4aa31d4daabf248dcdd9a38a7fb70e298fe783` (historical task-worktree base).
**Integration base:** `07607a425d638c447633fc4c4b3136850feb642e` (accepted `main` after DISC-05 PR #34).
**Author:** `/root/arc00_implementer`
**Status:** Implemented and self-reviewed; independent portability review and Issue acceptance remain pending.

## Output

- Added [`content/packs/arc-00-portable-sample.v0.json`](../../content/packs/arc-00-portable-sample.v0.json), a versioned, design-only content-pack sample with stable IDs taken from the pinned Day 08 fixture/contract. It intentionally contains only one of the five Day 08 review prompts and does not claim full-pack cardinality or production schema validity.
- Updated [`docs/planning/01-portable-architecture.md`](../../docs/planning/01-portable-architecture.md) with an explicit source-to-pack-to-client flow, a distinct tiny progress-export example, and a boundary table naming producers, consumers, source of truth, storage adapters, export/import behavior, and future migration.
- Added [`artifacts/ARC-00/README.md`](README.md) to bind the pinned inputs, output hash, validation evidence, self-review dispositions, and independent review requirement.

The content and progress examples are separate. The progress JSON is only an example in the boundary map; it points to stable fixture content IDs/version but is not nested in or projected from the content pack. Browser/cache/storage/provider APIs remain adapter details. No application backend or database is introduced.

The sample and progress example omit editorial/release/review workflow states, agent/editor identities, and run identifiers. The Day 08 fixture remains design-only. The unresolved template identity is omitted, not guessed. The sample introduces no source, rights, editorial-review, template, or answer-variant IDs absent from the handoff.

## Self-review

- Confirmed all content IDs used in the sample against the pinned fixture manifest and accepted graph/contract. The option keys `a`, `b`, and `c` remain local fixture keys, not canonical product IDs.
- Confirmed the content sample itself contains no editorial/release/review workflow fields or agent/run identifiers. The progress export contains only illustrative learner progress identifiers and a stable content reference/version.
- Confirmed the architecture explicitly labels the Day 08 content as provisional design data, the pack sample as incomplete, and progress as separate local source-of-truth data.
- Confirmed no implied reviewer approval, language/editorial approval, rights clearance, or learner validation.

### Author findings

| ID | Severity | Disposition |
|---|---|---|
| ARC-00-AUTHOR-01 | Informational | Partial fixture sample is explicitly labeled; it is not a complete pack or schema-v1 fixture. |
| ARC-00-AUTHOR-02 | Open dependency | Template ID/version remains unresolved and is omitted. |
| ARC-00-AUTHOR-03 | Open gate | Malay copy/editorial quality, rights, and learner suitability remain unapproved; the fixture stays design-only. |

At the original implementation stage, no independent-review findings had yet been recorded. Subsequent reviewer findings and dispositions are preserved in the tracked packet. This report does not claim ARC-00 acceptance.

## Pinned source revisions

| Input | Revision | Identity |
|---|---|---|
| Accepted DISC-05 entity graph | `07607a425d638c447633fc4c4b3136850feb642e` | Git blob `a7816e5112ce01ac8096f0255e2226f4c35e058c`; SHA-256 `c6ad3e04bc82093c5f63ca0bac121c7248f1e9b3ab5197ce10a44ea2ecff9f8e` |
| Shared Day 08 concept contract | `07607a425d638c447633fc4c4b3136850feb642e` | Git blob `de1dbfcfab5e28298f30074aa6f9176745ec8af7`; SHA-256 `b8963325532e279bdb773715e863d269f7b9fea518dab3fe7970510f49aab6bd` |
| Day 08 payload | `07607a425d638c447633fc4c4b3136850feb642e` | Git blob `5dcee7c081342ce16af39305197e8137e61a90e8`; SHA-256 `4f52de72213e32975c1f312c35b2a85061d815648db4ad95f6d7e137913877f4` |
| Day 08 sidecar | `07607a425d638c447633fc4c4b3136850feb642e` | Git blob `4af84d76b2adff62f6c1efbc8a3df78da7dfd6fe`; SHA-256 `f8c794575a8cc5a6f39cc1610ad3ee2070a97ffd74fd342dda0d908d86820df9` |
| Accepted architecture handoff base | `07607a425d638c447633fc4c4b3136850feb642e` | Git blob `3d4fb7df37dcf105eb5de7bdc9c1d97395fdeb57`; SHA-256 `b917ae900a41d84ca9964dfcf71ed7614caecc7ac0096254e4296ee4cdf25463` |

## Fixture reference and projection-boundary check

Run this from the repository root. It compares the sample's canonical Day 08 IDs with the pinned design contract/sidecar, checks the fixture payload checksum, validates the sample's local relationships, and rejects editorial/release workflow state or learner progress embedded in the content-pack file. The Arc ID is included only as a candidate from the graph and remains provisional.

```sh
python3 - <<'PY'
import hashlib
import json
from pathlib import Path

sample_path = Path('content/packs/arc-00-portable-sample.v0.json')
payload_path = Path('docs/design/concepts/day08-fixture.json')
manifest_path = Path('docs/design/concepts/day08-fixture.manifest.json')
contract_path = Path('docs/design/MVP_GAME_UI_CONCEPTS.md')
graph_path = Path('docs/architecture/content-entity-graph.md')
sample = json.loads(sample_path.read_text(encoding='utf-8'))
payload = json.loads(payload_path.read_text(encoding='utf-8'))
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
assert hashlib.sha256(payload_path.read_bytes()).hexdigest() == manifest['payloadSha256']
contract = contract_path.read_text(encoding='utf-8')
graph = graph_path.read_text(encoding='utf-8')
arc = sample['arcs'][0]
edition = sample['editions'][0]
puzzle = sample['puzzleInstances'][0]
step = puzzle['steps'][0]
target = sample['targets'][0]
spark = sample['sparks'][0]
prompt = sample['reviewPrompts'][0]
assert edition['id'] == manifest['editionId']
assert step['id'] == manifest['fixtureId']
assert target['id'] == manifest['learningTargetId']
assert prompt['id'] == manifest['reviewPromptId']
assert sample['packId'] and manifest['contentVersion'] in graph
for entity_id in ['edition-08-puzzle-01', 'spark-08']:
    assert entity_id in contract and entity_id in graph
assert arc['id'] == 'arc-02' and '`arc-02`' in graph
assert edition['arcId'] == arc['id'] and edition['puzzleInstanceId'] == puzzle['id']
assert puzzle['editionId'] == edition['id'] and puzzle['stepIds'] == [step['id']]
assert puzzle['targetIds'] == [target['id']] and step['targetId'] == target['id']
assert edition['sparkId'] == spark['id'] and spark['editionId'] == edition['id']
assert edition['reviewPromptIds'] == [prompt['id']] and prompt['targetId'] == target['id']
def walk(value):
    if isinstance(value, dict):
        for key, child in value.items():
            yield key
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)
forbidden = {'status', 'reviewer', 'reviewerId', 'editorialReviewIds', 'agentRunId', 'runId', 'attempts', 'profile'}
assert not forbidden.intersection(walk(sample))
print('Day 08 fixture references, sample relationships, and learner projection boundary: PASS')
PY
```

Observed output: `Day 08 fixture references, sample relationships, and learner projection boundary: PASS`.

## Validation

Commands and observed output:

```text
$ python3 -m json.tool content/packs/arc-00-portable-sample.v0.json >/dev/null
JSON parse: PASS

$ git diff --check
git diff --check: PASS

$ sha256sum content/packs/arc-00-portable-sample.v0.json
b21e6321a0242fde5fd708f21685ef9e41858645f5ae55e4f810c4f4ddaf3d08  content/packs/arc-00-portable-sample.v0.json
```

The original link-check invocation was not retained and is not evidence. See [Fix round 1](#fix-round-1-link-check-evidence-and-recheck) for the fresh, reproducible check over the architecture document, tracked packet, and this report, including the repaired heading fragments. The recorded checks establish JSON parsing, link destinations, whitespace, and the sample checksum only; they do not validate semantic truth or fluency, rights, production-schema compliance, or actual independent review.

## Fix round 1 link-check evidence and recheck

**Finding:** `ARC-00-REVIEW-01 — S2, reproducible link-check evidence missing.` The original validation entry used a placeholder instead of an executable command, so its “8 checked” result was unsupported. That result is superseded; the fresh run below is the recorded evidence. No content model, sample, or architecture semantics changed in this fix.

**Recheck state:** `/root/arc00_reviewer` reviewed exact head `a0b192a084b0640ed71060ca8dc6ed7baee3cc14`; `ARC-00-REVIEW-01` is **ADDRESSED** and scoped portability recheck approval was granted. The reviewer confirmed the command/output are reproducible and did not rerun checks. The repository workflow requires durable recording of reviewer evidence; the reviewer did not state that as an additional approval condition. The reviewer found `ARC-00-REVIEW-02` (S3 / Minor): this heading originally used an em dash, which generated a fragment that did not match the packet link. The heading has now been corrected to remove the em dash, so the generated anchor and packet destination match. Independent exact-revision recheck is pending.

**Scope:** Run from the repository root. The standard-library Python command checks local Markdown link destinations and heading fragments in the architecture map, tracked packet, and this tracked report. It skips absolute `http`, `https`, and `mailto` URLs; verifies each local file; generates GitHub-style slugs for Markdown headings; and reports local link and fragment failures. It does not check remote URL availability.

```sh
python3 - <<'PY'
from pathlib import Path
import re

sources = [
    Path('docs/planning/01-portable-architecture.md'),
    Path('artifacts/ARC-00/README.md'),
    Path('artifacts/ARC-00/task-7-report.md'),
]
def slug(text):
    text = re.sub(r'[^a-z0-9 -]', '', text.lower())
    return re.sub(r'\s+', '-', text.strip())

links = 0
failures = []
for source in sources:
    text = source.read_text(encoding='utf-8')
    for match in re.finditer(r'\[[^\]]+\]\(([^)]+)\)', text):
        target = match.group(1).strip()
        if target.startswith(('http://', 'https://', 'mailto:')):
            continue
        path_text, sep, fragment = target.partition('#')
        destination = (source.parent / path_text).resolve() if path_text else source.resolve()
        links += 1
        if not destination.exists():
            failures.append(f'{source}: missing file for {target}')
            continue
        if sep and fragment:
            destination_text = destination.read_text(encoding='utf-8')
            headings = {
                slug(line.lstrip('#').strip())
                for line in destination_text.splitlines()
                if re.match(r'^#{1,6}\s+', line)
            }
            if fragment not in headings:
                failures.append(f'{source}: missing heading #{fragment} in {path_text or source}')
print(f'{links} local Markdown links checked; {len(failures)} failures')
for failure in failures:
    print(failure)
if failures:
    raise SystemExit(1)
print('Result: PASS')
PY
```

Fresh observed output:

```text
16 local Markdown links checked; 0 failures
Result: PASS
```

Fix-patch whitespace check:

```text
$ git diff --check
git diff --check: PASS (exit 0)
```

The fresh result supersedes the earlier unsupported link-check claim. Independent re-review at `a0b192a084b0640ed71060ca8dc6ed7baee3cc14` confirmed this command and output as reproducible; the reviewer did not rerun checks. The scoped approval and findings are recorded in `artifacts/ARC-00/README.md`.

## Packet-only review evidence update

`/root/arc00_reviewer` reviewed exact packet head `b010c0e2121464de593b704ef691d4a57113a4bd` and granted scoped portability approval with one new S3/Minor wording finding, `ARC-00-REVIEW-03`: the earlier report and packet attributed a “conditioned on durable recording” statement to the reviewer, though the reviewer had not stated that condition. This packet-only update corrects the attribution: the reviewer granted scoped approval, and the repository workflow separately requires durable recording. The finding is marked corrected here; re-review of this corrected packet revision is pending. No content sample or architecture semantics changed.

`ARC-00-REVIEW-02` is fixed in this tracked report by correcting the heading anchor. `ARC-00-REVIEW-03` attribution wording is corrected in the packet update. An independent exact-revision recheck of the updated report, architecture map and packet is pending; Issue #26 remains open.

Focused check for this packet-only update:

```text
$ git diff --check
git diff --check: PASS (exit 0)
```

## Concerns / next gate

- `ARC-00-REVIEW-01` is addressed under scoped portability recheck approval. `ARC-00-REVIEW-02` is fixed by correcting the report heading anchor. `ARC-00-REVIEW-03` attribution is corrected. Independent exact-revision recheck remains pending; Issue #26 remains open.
- The sample is deliberately partial. ARC-01 must define and validate the complete schema/cardinalities and may refine v0 only with a documented revision.
- The Day 08 template identity, production content provenance/rights/editorial approvals, and learner validation remain unresolved external gates.
