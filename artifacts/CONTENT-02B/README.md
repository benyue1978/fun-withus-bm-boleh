# CONTENT-02B

Issue [#250](https://github.com/benyue1978/fun-withus-bm-boleh/issues/250)
contains the acceptance criteria. The [scope ledger](scope-ledger.md)
records curriculum substitutions and unresolved checks. The author handoff
pins the outputs and accepted dependencies. Independent review is required.

Run from the repository root.

```sh
node scripts/build-content-02b.mjs
node scripts/check-content-02b.mjs
node --test tests/content-02b.test.mjs
node scripts/verify-content-02b-source.mjs /path/to/data_zsm.txt /path/to/data_eng.txt
```

The last command needs the pinned TALPCo Malay and English files identified in
the handoff. It verifies their hashes and the recorded locators. External
sources and contextual senses require independent review. Generated pack and
word challenge bindings are deterministic. Keep all evidence outside the
learner projection.
