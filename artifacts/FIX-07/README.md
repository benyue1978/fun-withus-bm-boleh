# FIX-07 observed handoffs

Issue [#273](https://github.com/benyue1978/fun-withus-bm-boleh/issues/273). The execution environment exposes agent identities but does not expose model-run IDs. The content-author skill requires recording that limitation. The v1.1 bounded contract binds coordinator-observed author and reviewer evidence without manufacturing IDs. The v1.0 validator and its historical inputs remain unchanged.

Run `node --test tests/content-operations/observed-batch.test.mjs tests/content-operations/bounded-batch.test.mjs`. The tests use synthetic observations. They exercise structural binding, independence, stale evidence and synthesis receipt checks. They do not establish actual agent execution or release rights.

The full public release report and coordinator contracts still require run IDs. Their successor contracts must be independently versioned before full public gate use in this environment. No public release is authorized by this change.
