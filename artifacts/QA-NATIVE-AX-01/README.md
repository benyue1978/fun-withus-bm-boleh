# QA-NATIVE-AX-01 · Native accessibility evidence

[Issue #229](https://github.com/benyue1978/fun-withus-bm-boleh/issues/229) covers candidate QA. This supplement exercises the macOS Accessibility API against an isolated headed Chrome instance for candidate 1.3.3. The [recorded result](evidence.json) binds the candidate manifest, content checksum and exact tool hashes. The [independent review](review.md) records scope and findings.

## Reproduce on macOS

Install the repository's Node and pnpm versions and dependencies. Google Chrome must be installed at its standard application path. The Swift process needs existing macOS Accessibility permission. The tool does not change permissions or system settings.

```sh
node scripts/qa-native-ax.mjs
node --test tests/native-ax-evidence.test.mjs
```

The first command builds the local candidate into a temporary directory, starts a loopback preview and a separate Chrome profile, and uses native AX actions on that Chrome process. A visible window opens briefly. The tool removes its temporary profile and stops its own processes afterward. The second command checks recorded bindings on any supported development platform. CI runs the binding test, which cannot execute the macOS interaction.

## Scope

The native client found the first lesson heading, activated Start lesson, selected a radio answer, activated Check answer, verified the feedback heading held native accessibility focus, and found Continue. The run passed. [The keyboard browser journey](../../tests/browser/qa-candidate-133-keyboard.spec.ts) provides separate, broader automated coverage.

The native AX check does not run VoiceOver, verify speech or announcements, or cover a complete screen-reader journey. Real screen-reader and device verification remain outstanding. It does not establish language quality, rights clearance, learner outcomes or launch authorization.
