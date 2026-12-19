# READINESS-DOC-01

Issue [#410](https://github.com/benyue1978/fun-withus-bm-boleh/issues/410) aligns the current launch plan with the real-learner requirement in [#231](https://github.com/benyue1978/fun-withus-bm-boleh/issues/231).

The plan retains the 14-day primary period and describes the separately consented extension as a proposal requiring study and privacy approval. Recruitment requires at least 30 real target learners and a 30-day observation window. Report actual coverage, withdrawals and missing data. Only fully observed, consented activation-anchored day-30 windows enter the descriptive metric. No study or release approval is recorded.

## Verification

`node scripts/verify-rel-05.mjs --guard` and `node --test tests/rel-05-config-transition.test.mjs tests/pilot-prep-02.test.mjs` passed. The REL-05 current-file pins were updated to the new planning bytes. Historical ledger pins and the pinned research protocol remain unchanged.

## Independent review

`arc00_final_reviewer` reviewed static links, the issue requirement, time windows, consent and the historical/current pin distinction. No blocking findings remained. The reviewer requested explicit proposal wording in the launch plan. That wording was added and independently rechecked with no remaining findings.

Final SHA-256
546294ff07f380459763fca9e47d90621b1daad8eb822a74035c76248e07c2e7  docs/planning/public-launch.md
1546742b85f414354e72b3c78038b3302df54f9d6ba3e239a092e4802cfed18b  docs/planning/launch-readiness.md
65f0c14e0824351b27c33e54490cbd9c16c34df766546412ee2a82bce2312ac3  scripts/rel-05-config-transition.mjs
