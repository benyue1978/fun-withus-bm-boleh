# LANG-FIX-04 · Internal candidate 1.3.4

This is a local, unapproved successor to [1.3.3](../LANG-FIX-03-BUILD/README.md). Two English prompts now distinguish an evening greeting from a welcome and a general event from a party. Answer options and evaluation decisions are unchanged. The candidate remains subject to qualified Malay review and public rights clearance.

The [manifest](candidate/manifest.json) pins every generated file. Reproduce it with `node scripts/build-lang-fix-04.mjs --check`. The builder checks the prior candidate and regenerates the projection, evaluator, practice descriptors, gloss bindings and structural audit.

The [changed-subject handoff](../EDIT-CLARITY-04/handoff.json) and [first-lesson scaffolding handoff](../EDIT-SCAFFOLD-04/handoff.json) require fresh decisions. Review the [original nine packets](../EDIT-CANDIDATE-133/README.md) alongside the successor and verify unchanged identities and references before carrying any decision forward. No previous decision automatically approves this candidate.

Use the [Chinese owner checklist](../../docs/research/validation-owner-checklist-zh.md) for real-person validation. No public launch or hosted deployment is authorized.

## Responsive evidence

[Capture manifest](captures/manifest.json) binds the two corrected prompts at 320, 390, 768 and 1440 CSS pixels. The browser test verifies visible prompts, no horizontal overflow and accepted answers.
