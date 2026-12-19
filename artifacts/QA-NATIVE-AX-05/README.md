# QA-NATIVE-AX-05 · Current native accessibility replay

Issue #229. The [recorded replay](evidence.json) ran on macOS with an isolated headed Chrome profile against source revision `b540be48b756f5e70d0be197ce219cc638966d47` and candidate 1.3.4. It found the lesson and theme headings, activated Start, selected a radio option, checked the answer, verified focused feedback, activated Continue and found the next question heading and theme.

The replay uses the native Accessibility API. It does not run VoiceOver speech, verify pronunciation of the Malay text, establish human usability or cover the complete journey. Browser language-attribute and responsive evidence is separately recorded in [UI-05](../UI-05/README.md). Real assistive-technology and device validation remains open.

On macOS with Chrome installed and existing Accessibility permission for Swift, use a clean checkout and run

```sh
node scripts/qa-native-ax-05.mjs
node --test tests/native-ax-05-evidence.test.mjs
```

The first command opens a temporary Chrome profile, builds a local candidate and cleans up its own processes and files. It reports the current source revision and tree, build ID, candidate and tool hashes. The second checks the recorded evidence and tool bindings on any CI platform. The recorded run is scoped to the revision in the evidence; rerun after relevant application changes.
