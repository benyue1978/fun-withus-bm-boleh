# #229 candidate journey review

Role: independent agent journey and accessibility-evidence reviewer. Runtime revision `05018515e0baa02ed34f9348a42a95ffa6543a90`. Candidate manifest `c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e`. Evidence SHA256 `8ff0ab53aed0dd14edda6719a64379306c59ac8fcb2dfb4c16ef21d3ae0a65bd`.

## Scope and findings

- QA-J01 · informational · resolved. The scoped matching test `contextual-matching-corrections.spec.ts` (`65d0cef7acc6c662d6f46bcf1a775f9df874478c2ff87fe3b8167b7cd8fe8b74`) opens lessons 32 and 46, asserts the changed contexts at steps 6/7, checks overflow and controls at 320/390/768/1440, and completes the eight steps after going offline. Its pointer-driven selection is not keyboard coverage. Pair and hint content is reviewed in LANG-FIX-03-BUILD/language-review.md.
- QA-J02 · informational · resolved. Keyboard spec `qa-candidate-133-keyboard.spec.ts` (`aaed34b894f40177da9f039ab4a15ebd1d93dff04aa43b531b5eba5fb7ebe80e`) tabs to controls, uses arrows/Space on radios and Enter for actions, checks focused feedback and status, saves a story, opens a hint, reloads offline and checks the restored hint. It reconnects before native select typeahead and matching feedback. CDP checks named headings and comboboxes. The recorded targeted run in /tmp/qa133.log passed 1 test. This covers selected paths, not every control.
- QA-J03 · informational · accepted with limits. Persisted-review tests explicitly cover 04:59:59/05:00 MYT, defer, reload, clock rollback and later offline response. Puzzle recovery tests cover interrupted saves and day recovery. Production journey tests cover current export/import into a clean context and unsupported format rejection before apply. Offline recovery tests cover failed cache updates and pending writes. These are synthetic test scenarios and do not establish real-world device or network reliability.
- QA-J04 · informational · accepted with limits. The verifier passed against the rebuilt local candidate. It binds the candidate projection, evaluator, offline files and test hashes, and checks absent public and launch authorization. Export/import is current-format only. Test execution and artifact generation are separate from deterministic verification. The build ID is supplied and does not attest provenance on its own.

## Limitations

Chromium accessibility-tree inspection and focus/status assertions do not constitute a real screen-reader session. No qualified Malay-editor approval, legal rights clearance or real learner validation was performed. The offline keyboard path reconnects before the matching selection. Static review of other test assertions does not constitute a fresh run of every historical test.
