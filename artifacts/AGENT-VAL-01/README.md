# AGENT-VAL-01 — browser simulations

Source [#346](https://github.com/benyue1978/fun-withus-bm-boleh/issues/346). Internal simulation evidence only. See the [independent evidence review](independent-review.md) for findings and recheck status.

## Candidate and method

The host supplied candidate `44d33fbbad8b9acf01c67f5f2585efa5556f70e6`. Integrated main at evidence preparation is `6c9f4874c9c0e98a3001d00cf7d311d910c13525`; both commits have identical trees (`45130a0624de421b025dd0605118452e59f465df`). Simulations used the local production build at `http://127.0.0.1:5176/learn`, Chromium and separate clean Playwright contexts. The recorded roles were keyboard journey, returning learner and informal language sampling. Original records did not include durable agent run IDs or browser version. Role labels describe the recorded simulations and do not independently establish agent identity.

## Observations

| Role | Actions and observed results | Limits |
| --- | --- | --- |
| Keyboard | At 320 × 720, used Tab, Enter, Space and arrows through eight lesson steps. Wrong choices at steps 3, 4 and 7 offered Retry. Feedback and story headings received focus. Opened and saved a glossary word, finished the edition, expanded Archive disclosure and reloaded offline. Progress remained, disclosure expansion reset and focus initially went to BODY. Searched malam, opened the marked result, saved another word and reloaded the story offline. | Offline was enabled after the story loaded. DOM inspection identified focus. No physical keyboard or assistive technology was used. |
| Returning | At 390 × 850, completed Lesson 01, saved jumpa lagi, searched and opened its story, checked Archive and reloaded. Advanced the browser clock three days. Reviewed eight due items using synthetic replies and It fits. Download contained 12 attempts, 1 saved phrase, 16 review events, 1 puzzle session and 1 story opening. Same-profile import preview showed version 1.5.0, 0 additions, 32 duplicates and 0 conflicts. Applying it reported no local records overwritten. | Network remained enabled. Clock advancement is simulated. Same-profile import does not test fresh-device transfer. Self-assessment was synthetic. |
| Language sample | Compared Lesson 01 choices and rendered story with the candidate pack. Opened selamat malam, terima kasih and jumpa lagi and saw evening greeting, thank you and see you again. The greetings and leave-taking appeared plausible in the sampled contexts. | One rendered story and one lesson only. A further story navigation did not complete. No independent dictionary verification or qualified Malay editorial review. |

## Contract observations and risks

The sampled paths showed retry, navigation focus, saved phrases, progress persistence, offline cached recovery and duplicate import behavior consistent with the intended journeys. No blocking defect was confirmed on these paths. Archive disclosure state resets after reload and keyboard focus starts at BODY. Review requires a judgment for every item. These are usability observations for independent review, with no fixes claimed. The original returning script initially assumed radio controls and used an invalid clock format. The corrected run used text entry, self-assessment and milliseconds.

No real learners participated. These observations do not demonstrate comprehension, retention, pronunciation, screen-reader usability, Malay accuracy, rights clearance or launch authorization. No exhaustive storage failure, multi-tab, clock-change or error-path coverage is claimed. Qualified editorial review and real learner validation remain separate gates. This supplements #229 and #231.

## Reproduction

Check out the candidate revision in an isolated worktree. Install the repository dependencies and Chromium with `pnpm install --frozen-lockfile` and `pnpm exec playwright install chromium`. Run `pnpm build` and `pnpm preview -- --host 127.0.0.1 --port 5176` in a separate terminal. From the repository root run `node artifacts/AGENT-VAL-01/keyboard.cjs` and `node artifacts/AGENT-VAL-01/returning.cjs`. These scripts are portable adaptations of the original temporary scripts, with package resolution and temporary output paths changed. They log observations and are not assertion-based tests. The adapted copies have not been rerun as part of this evidence preparation. For the language sample, open Lesson 01, compare its choices and story glossary with `artifacts/PACK-04/candidate/pack.json`, and inspect each word in context.

## Evidence provenance

The source records were `/tmp/bm-agent-keyboard.md`, `/tmp/bm-agent-returning.md`, `/tmp/bm-agent-language.md`, `/tmp/bmwalk4.cjs`, `/tmp/bmwalk4.log`, `/tmp/bm-return.cjs` and `/tmp/bm-return.log`. These temporary files may not persist. The observations above summarize those records. Independent review should record the exact evidence revision, reviewer identity, finding dispositions and any rechecks.
