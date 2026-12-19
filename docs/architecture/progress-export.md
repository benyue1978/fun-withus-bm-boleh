# Portable progress export

The `bm-boleh-progress-export` file is local JSON. The supported format is
[1.6.0](../../src/domain/progress-export.v1.6.schema.json). Export includes
the profile, attempts, saved targets, review records, puzzle sessions and
edition opens, including empty collections.

Import validates the exact format, profile references, duplicate IDs, UTC
instants, review transitions and pinned puzzle/story identities. Preview
reports conflicts before applying changes. Reimporting identical records is
idempotent. Unsupported formats are rejected without changing local progress.
Keep the original file if validation fails.

Saved targets and sessions remain bound to their recorded content checksums.
Unavailable content is not substituted with a different version. Current
format round trips and offline recovery remain supported. Export does not
upload progress or authorize a public release.
