# QA-NATIVE-AX-04 · Candidate 1.3.4

The [recorded macOS native AX run](evidence.json) used an isolated headed Chrome profile and the [134 runner](../../scripts/qa-native-ax-134.mjs). It checked the first lesson heading, start, radio selection, check, feedback focus and continue. It does not establish VoiceOver speech, real assistive-technology usability or a full journey.

On macOS with Chrome and existing Accessibility permission for the Swift process, run `node scripts/qa-native-ax-134.mjs`. It opens a temporary Chrome profile and removes its own processes and files afterward. The tool does not alter system permissions. Run `node --test tests/native-ax-134-evidence.test.mjs` to verify the recorded pins on any CI platform. Human verification remains required under #229.
