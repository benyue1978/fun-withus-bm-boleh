# RELEASE-DIALOGUE-FIX-01

Bounded correction for issue #437, following RELEASE-SIDECAR-REVIEW-01. Both L50 opening choices now refer to watching a film. Route 1 asks when to meet for the cinema plan and route 2 asks where to watch the film.

The sole byte substitution is the UTF-8 value at lessons[editionId=l50].nodes[id=start].choices[0].text, from `Saya mahu pergi ke taman.` to `Saya mahu menonton filem di pawagam.`. All feedback, routes and other bytes are unchanged. The JSON remains compact with a trailing newline.

## Bindings

- Source `artifacts/AGENT-EDIT-01/candidate/dialogue-practice.json` SHA-256 56783e98306a85555fdc6acb6d4cd2e9532250c60e35ef81462bace898339440
- Source manifest SHA-256 f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334
- Successor dialogue SHA-256 bd4c839341ae58ec6e30a8c99202ac6478c481a3ddf43c619e8493fb1b3ba66d
- Embedded pack checksum c698520b69344b3d563dab89aae09e8dedd401f78ab15467990b278785c0bc88 remains unchanged. Historical candidate 1.3.5 content checksum 027673f6c70889580a54bb554864fc1a50b96aa2b2b36ba06ad00b9ed4a803ce remains historical and does not bind this successor. A successor assembly must bind the new sidecar and regenerate its manifest and content checksum.

## Verification

Run `node scripts/build-release-dialogue-fix-01.mjs --check` and `node --test tests/release-dialogue-fix-01.test.mjs`. The builder without `--check` reproduces the output.

This is a local editorial correction. Independent recheck, successor assembly and other editorial and rights gates remain outstanding. No public authorization is implied.
