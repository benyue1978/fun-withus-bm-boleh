# AGENT-VAL-01 independent evidence review

Source issue [#346](https://github.com/benyue1978/fun-withus-bm-boleh/issues/346). Reviewer role ID `val_independent_review` reviewed evidence commit `2e35f9c56fa70f6e31d4dc5694b413f884f2264d`. This reviewer did not author the evidence. Review covers the README, adapted scripts, available temporary records and browser reruns.

## Provenance and limits

Compared the README with the three /tmp/bm-agent-*.md records, /tmp/bmwalk4.cjs and .log, /tmp/bm-return.cjs and .log, and the build log. The records describe simulated Chromium contexts and synthetic answers, consistent with the scripts and sampled log results. Temporary records do not independently authenticate agent identity. No durable original run IDs or original browser version were recorded. No real learner, physical keyboard, assistive technology or qualified Malay editor participated. The language sample compares one rendered story and lesson with the candidate pack and lacks independent dictionary verification. No learning, accessibility certification, editorial approval, rights clearance or launch authorization follows.

## Independent reproduction

Used the existing 127.0.0.1:5176 preview without changing its process. From this worktree ran both commands below with the Playwright dependency from the a11y-03 worktree because this checkout lacked installed dependencies.

```sh
export NODE_PATH=/Users/song.yue/.codex/worktrees/a11y-03/fun-withus-bm-boleh/node_modules
node artifacts/AGENT-VAL-01/keyboard.cjs
node artifacts/AGENT-VAL-01/returning.cjs
```

Both exited 0. Keyboard output showed eight steps, successful retries at 3, 4 and 7, marked malam, and offline story reload with heading Jiran baharu di hujung jalan and H1 focus. Returning output showed 12 attempts, 1 saved phrase, 16 review events, 1 puzzle session and 1 story opening. Preview version 1.5.0 reported 0 additions, 32 duplicates and 0 conflicts; import reported no local records overwritten. Logs were captured in /tmp/ind-val-key.log and /tmp/ind-val-return.log. The scripts log observations without assertions. The preview's served revision was not independently attested during this rerun. Keyboard offline mode began after story load. Returning used a simulated clock and synthetic self-assessment with same-profile import and networking enabled.

## Findings

VAL-REV-01, S3, open, documentation accuracy. README says the only tree difference between candidate 44d33fb and main 6c9f487 is FB-01 through FB-04 artifacts. Both commits have tree SHA `45130a0624de421b025dd0605118452e59f465df`; `git diff --name-only 44d33fb 6c9f487` returned no paths. Author should correct the statement to identical trees. Independent recheck remains pending on the correction commit.

No blocking defect identified in the sampled reruns. Portable handoff is usable with the documented dependency installation and preview prerequisite. The original temporary files are ephemeral and the scripts target a fixed port. The original language assessment remains informal. No claim of exhaustive error-path or fresh-device transfer coverage is made.

## Independent recheck

VAL-REV-01, S3, closed after recheck by `val_independent_review`. Fix `7ea861b9a4b9e42efbf772b17f6c7848c84d8ba7` corrects the README to state that candidate `44d33fb` and integrated main `6c9f487` have identical trees. Re-ran `git show -s --format='%H %T' 44d33fb 6c9f487` and `git diff --name-only 44d33fb 6c9f487`. Both tree hashes were `45130a0624de421b025dd0605118452e59f465df` and the diff was empty. The fix changes only the README. The documentation finding is resolved. Browser observations were not rerun for this documentation-only correction.

## Formatting recheck

Reviewed `9cd0eb1a97b18a4b4fb85b973b23b4e2090fa254` against its parent. Only keyboard.cjs and returning.cjs changed. Compared TypeScript JavaScript parser AST shapes including identifier/literal text and variable declaration scope flags, ignoring parenthesized expression wrappers. Both matched. This structural comparison and the following reruns support formatting equivalence for these scripts.

Using the same NODE_PATH and existing preview as above, reran both scripts. Both exited 0. Keyboard reached the offline story reload with H1 focus. Returning reported 12 attempts, 1 saved phrase, 16 review events, 1 puzzle session and 1 story opening, then 0 additions, 32 duplicates and 0 conflicts. Logs are /tmp/ind-val-key-formatted.log and /tmp/ind-val-return-formatted.log. The same simulation and preview provenance limitations apply. No new finding from this recheck.
