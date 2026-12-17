# WARM-01 CI unit follow-up

[Run 50167228083, job 154705780205](https://github.com/benyue1978/fun-withus-bm-boleh/actions/runs/50167228083/job/154705780205) reported an unhandled TypeError from the research-entry test. Its mocked attempt context contains an incomplete reference. The warm-up resolver accessed the missing pack reference during render, preventing the edition-start effect.

The resolver now checks the nested pack, puzzle and template references before reading them. Incomplete references suppress the optional disclosure. The warm-up unit test covers missing and partial references.

Verification passed locally with the focused research-entry and warm-up tests, `pnpm typecheck` and the full `pnpm unit` command. Independent recheck is requested.
