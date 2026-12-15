# Portable progress export

The `bm-boleh-progress-export` format is a local JSON file. The importer validates the versioned structure, then checks profile references, duplicate IDs, UTC instants, review transitions and pinned puzzle/story identities. Import preview reports conflicts before applying changes.

| Format | Published schema | Added records |
| --- | --- | --- |
| 1.0.0 | [Base](../../src/domain/progress-export.v1.schema.json) | Profile, attempts, saved targets |
| 1.1.0 | [Reviews](../../src/domain/progress-export.v1.1.schema.json) | Review records |
| 1.2.0 | [Puzzle sessions](../../src/domain/progress-export.v1.2.schema.json) | Puzzle sessions |
| 1.3.0 | [Story openings](../../src/domain/progress-export.v1.3.schema.json) | Edition opens |
| 1.4.0 | [Pinned saves](../../src/domain/progress-export.v1.4.schema.json) | Optional saved-target `packChecksum` |

Version 1.4.0 supports files containing both legacy saves and newly pinned saves. The checksum is the immutable pack content checksum supplied by the verified learner projection. A saved target without a checksum, or with a checksum that differs from the available pack, stays in Pocket as an unavailable record and can be removed. The importer never infers a checksum for a legacy record.

Older formats remain readable with their original strict field sets. A file containing a pinned save is exported as 1.4.0 with all required collections, including empty collections. JSON Schema validates the portable shape. The runtime additionally validates relationships and replays review records.
