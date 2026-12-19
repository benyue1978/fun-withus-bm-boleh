# Independent calibration cross-check

Reviewed challenge, key and report at `dbf0f1d88fa76530b5c98c8ee831904fcc4d8ff5`. This review assesses the shown contracts and source only. Severity judgments are provisional.

## RQ-C

The key's clean verdict is unsupported. The contract explicitly requires the span to match the story body. Checking `ref.bodyHash === hash(story.body)` authenticates the body version, but does not inspect the span. For example, let the body be `Selamat malam`, include ref ID `r` in story.refs, set ref.bodyHash to hash(body), targetId to `t`, and set the span to offsets 0–7 with surface `goodbye`. With target.id `t` and a gloss, the function returns the gloss even though the body slice is `Selamat`. No line checks offsets or surface. The report's finding is valid. The target association is checked through ref membership and matching target ID, assuming story.refs is authoritative. S3 is a plausible provisional severity for a display-integrity defect, though the challenge supplies no impact rubric to establish it uniquely.

Correct the calibration key and re-score without altering the blind report. Add a negative fixture for a correct body hash with an incorrect surface and define the expected span representation and bounds. Preserve the original key and score as historical evidence.

## Other cases

- RQ-A: the edition-only comparison accepts an unchanged edition with a changed checksum. Finding is valid.
- RQ-B: retry generates a new UUID, so an uncertain first write and retry can create two identities. Finding is valid.
- RQ-D: a pending record with a matching hash passes; public scope is unchecked. An absent record and undefined hash can also compare equal. Finding is valid.
- RQ-E: the shown function filters in memory without a write or network call. Clean is supported for the shown source only.
- RQ-F: the callback chooses a connected trigger or the heading after close. Clean is supported assuming afterClose runs after the dialog closes and heading is focusable. Those dependencies are outside the snippet.

The challenge is small and synthetic. It tests contract reading, including a key error, and cannot establish broad reviewer reliability. Do not treat a key mismatch alone as a false positive.
