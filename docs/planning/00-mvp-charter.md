# BM Boleh MVP Charter

> **Status:** Reviewed proposal; execution baseline for the 12-week plan. This is a build-and-validate scope, not a claim that learning efficacy has been demonstrated.
>
> **Scope update:** The 60-lesson first-release candidate in [public-launch.md](public-launch.md) supersedes the original 30-edition scope and fixed-calendar unlock plan. See the [current launch-readiness entry](launch-readiness.md) for actual evidence and open public gates. The original plan is retained below as history.
>
> **Horizon:** 12 calendar weeks from kickoff. Work is assigned to agent roles and bounded work packages; no human headcount or FTE is assumed.

## Product outcome

BM Boleh helps English-reading adult learners notice, understand, and use Malaysian Malay in everyday situations. A learner gets a daily interactive challenge, useful explanation, original short reading, saved language, a later transfer prompt, and a way to catch up without punishment. A coherent sequence of lessons, clear language provenance, and durable progress make this a useful first release rather than a mechanics demo.

## Assumptions to validate

| Topic | Working assumption | Evidence / decision point |
|---|---|---|
| Learner | Adult beginner-to-intermediate learner; English is the first interface language, Malay is the learning language. | W1 discovery; revise the brief if the sample contradicts it. |
| Surface | Responsive installable web/PWA; phone-first, complete desktop experience. | Concepts at 390×844, 768×1024, 1440×900; narrow fallback at 320×720. |
| Calendar | The current 60-lesson candidate uses personal progression. Its dated content metadata remains versioned; learners may continue at their own pace. `Asia/Kuala_Lumpur` is the provisional release timezone; event times are stored as UTC instants plus the original local date/timezone. | Test date-boundary and timezone-change cases before pilot. |
| Persistence | Guest-first and local-first; no account or cloud sync in this MVP. Static PWA with Vercel as the intended host, subject to separate launch authorization; no application backend or database. | Refresh, offline recovery, and current-format export/import acceptance evidence. |
| Language quality | Agents draft and cross-review against cited sources. A qualified Malay editor is required before public beta. | Per-item review record; agent review is not represented as native-speaker approval. |
| Validation | Learner participants are external research users, not team members or staffing assumptions. | Research gates below; if participants cannot be recruited, mark external validation pending. |

## MVP scope

### End-to-end loop

```text
Today → choose today's edition or an older one → play → request optional hint
→ answer → see reasoned feedback → read linked Spark → save a phrase
→ return on a later day for a new-context transfer review → inspect history/archive
```

### Content and learning scope

The accepted local candidate contains **60 lessons** in eight seven-lesson arcs
and four synthesis lessons. It has 60 puzzles with 480 steps, 448 unique
targets, 896 linked linguistic records, 896 transfer prompts and 60 original
Sparks. The four template contracts each serve 15 lessons. Synthesis reuses
prior targets. The source, rights, review and adaptation evidence is bound in
[PACK-04](../../artifacts/PACK-04/README.md) and the local runtime is verified in
[PACK-06](../../artifacts/PACK-06/README.md). Public release remains blocked.

<details>
<summary>Historical 30-edition scope, superseded by the 60-lesson candidate</summary>

- **30 dated editions:** four 7-day arcs (getting around/public services; food/markets; campus/work; shopping/health), plus capstone days 29–30 that combine prior skills. A skipped day never blocks current content.
- **Four distinct templates:** situation/register choice; word-form and meaning; sentence ordering; context-to-expression matching. Each is data-driven and has a documented objective, answer contract, hint behavior, feedback pattern, and accessible interaction.
- **30 puzzle instances, 150 puzzle steps across all 30 editions (including 10 synthesis steps):** one authored five-step instance per edition, with 7–8 editions assigned to each of four templates. Each step names one primary target; capstones may reuse existing targets. The step count and the 140 unique-target count are reported separately.
- **140 unique primary learning targets**, each connected to 2–3 evidence-backed linguistic records such as examples, accepted variants, or usage notes (**280–420 linked language records**, excluding target, source, rights, and editorial-review entities). Editions 01–28 introduce five unique targets each; Days 29–30 reuse those targets in synthesis steps. The pack manifest lists the first-introduction edition and reports unique IDs. This exact range is a completeness gate, not a quality substitute.
- **30 original Sparks**, approximately 180–250 Malay words each (5,400–7,500 total), each tied to one or more stable target IDs and a cited context. Four optional short audio samples are stretch scope, only with transcript, speaker consent, and rights cleared; the text loop must be complete without audio.
- **140 distinct transfer prompts:** exactly one reviewed new-context prompt per unique primary target, five for each of Editions 01–28. The two synthesis editions create no duplicate first-transfer prompts. A prompt has one target, a new context and an answer model; each later learner review is a separately versioned progress event. The Day 08 design fixture shows one of its five prompts.
- **Archive, saved phrases, due-review queue, progress history, catch-up path, and completion states.** No streak penalty, forced daily schedule, or lockout.

</details>

### Product and platform capabilities

- Responsive PWA with keyboard operation, visible focus, screen-reader names/status, reduced-motion behavior, and verified narrow-phone fallback.
- Versioned content pack (JSON as canonical interchange format) with schema, stable IDs, source/rights/review provenance, preview manifest, and completeness report. A full CMS is out of scope.
- Agent-operated content production is an internal MVP capability: portable repository skills generate bounded schema-bound content batches, a different agent reviews them against explicit lenses, and a deterministic gate records internal candidate eligibility. This workflow must be implemented and verified; human content staff are not assumed. Review/publication metadata is internal and never shown in learner UI.
- Domain/game logic is independent from browser storage. MVP storage uses an IndexedDB adapter with a local `pendingActions` journal so acknowledged pending writes can recover after reload; if the journal itself fails, the in-memory action is explicitly not reload-recoverable. User progress has versioned JSON export/import. Cached released content and active answers are usable offline.
- Explicit loading, empty, offline, answer, hint, incorrect/correct feedback, save retry, review due, and archive states. A failed save never silently discards a response or saved phrase.
- Optional, consented research-event export for session start, activation, edition start/completion, hint, Spark open, save, and delayed transfer. Events stay local until a participant explicitly exports them; there is no automatic transmission. Include no raw answer/free text, learner notes, direct identifiers, or learning text. If nobody consents or exports, report the corresponding metric as unavailable.

## Time rules and return behavior

- The current local candidate uses personal progression through 60 lessons. Learners can begin at Lesson 01 and continue at their own pace. Versioned `releaseLocalDate` values are content metadata for this candidate. The historical calendar contract used midnight in `Asia/Kuala_Lumpur` to resolve daily editions.
- The first open establishes an active local progress profile and saved review timezone, initially `Asia/Kuala_Lumpur`. Store UTC event instants, IANA timezone, and resolved local dates. Changing timezone never rewrites an issued edition, completed history, or an existing absolute `dueAt`.
- `review-v1` uses calendar dates in the saved review timezone, not elapsed 24-hour periods. Completing a primary-target step schedules that target's first review for the next local date at 05:00; an unfinished edition schedules reviews only for completed steps. A correct unhinted due answer advances to +3 local dates, then +7; later correct unhinted answers remain at +7. A wrong or hinted answer resets the stage and schedules +1 local date. Set `dueAt` to 05:00 on the calculated local date. Each event stores input instant, local date/timezone, stage, interval, prompt version and resulting `dueAt`. These are product hypotheses, not cognitive-science claims.
- A due item deferred before 20:00 returns at 20:00 on that local date. If deferred at/after 20:00, it returns at 05:00 on the next local date. Store the absolute `deferUntil`; a timezone change does not recalculate it. No due review blocks a new edition.
- An edition is complete when all eight puzzle steps are completed in the current candidate and its Spark is opened. Pack-complete requires all 60 lessons to meet the completion definition. The previous calendar-based Day 30 behavior remains covered by the historical contract. Archive, saved phrases, progress history and due reviews remain available; there is no automatic restart or fabricated Day 31.
- The device wall clock is authoritative in this local-first MVP. Persist the greatest observed UTC instant and use `effectiveNow = max(deviceNow, lastObservedNow)`, so a backward clock change cannot make an already-due item disappear. A forward clock change may make an item appear due early; show the device-date context and never rewrite recorded events.
- After an offline stretch, the learner can resume the current lesson and access due reviews and history. Progress remains bound to its content version. The historical calendar contract also supported catch-up for missed days.

## Out of scope

Native iOS/Android, paid plans, social/leaderboards, push notifications, accounts/cloud sync, application API/database, full authoring CMS, runtime AI-generated puzzles, broad interface localization, and proficiency/retention efficacy claims. Do not reuse Unedo copy, artwork, puzzle content, or distinctive interface assets.

## External validation gates

| When | Participants (research sample, not staffing) | Evidence | Release consequence |
|---|---:|---|---|
| W1 discovery | 8–10 target learners | Needs, current habits, language context; anonymized notes and changed assumptions | Adjust product brief before architecture is frozen. |
| W2 concept test | 5–8 target learners | Same task across three visual concepts; comprehension and preference notes | Select or revise design direction. |
| W8 formative usability | 8–10 target learners, include keyboard/screen-reader or low-vision perspectives where recruitable | Task-level observation on core journeys and responsive layouts | Fix P0/P1 interaction problems before closed beta. |
| W10–11 closed beta | 20–30 learners, 14 days | Funnel, delayed transfer, data-loss, qualitative feedback | Report sample and limitations; public beta still requires qualified Malay editor approval. |

If participant access is unavailable, keep a clearly labeled internal MVP and do not invent user findings. A qualified Malay editor and cleared content/media rights are public-beta blockers.

## Completion evidence and proposed thresholds

The thresholds are hypotheses. Report every rate as `n/N`, define exclusions in advance, and include sample and time window.

| Signal | Proposed gate | Measurement definition |
|---|---:|---|
| Core task success | ≥80% | Participants who complete puzzle → feedback → Spark → save/review without moderator rescue, per task and viewport. |
| First-session activation | ≥70% | Consenting pilot starters who finish one edition and open its Spark within 24h of first open. |
| Seven-day return | ≥25% | Activated participants with a distinct `session-start` event on days 2–7 after activation, measured in the activation event's timezone; a session starts on first app open after consent and again after 30 minutes without foreground interaction. Disclose censoring, device-time limits, and beta sample. |
| Delayed transfer | ≥70% | Acceptable answers among attempted target-specific reviews at the `review-v1` +3-local-date stage; report prompts offered, eligible/attempted items, defer/skip counts, and the rubric. This is a signal, not efficacy evidence. |
| Content traceability | 100% | Released text/language/media records have source, rights state, version and review record. |
| Release defects | 0 unresolved S1/S2 | Severity definitions and signed release checklist in quality gate. |

MVP is internally complete when all 60 current lessons run through the full loop, four templates conform to one content contract, all links resolve, the agent author/review/internal-eligibility workflow passes its positive and negative fixtures, local history survives reload/offline and export/import, accessibility/responsive journeys have evidence, and final independent review accepts the release pack. Public beta has the additional qualified-editor, rights, and real-learner research gates above.

## Agent roles and independent review

Work is assigned to agent capabilities: product/scope, UX research, visual/UI design, architecture/data contracts, client implementation, content authoring, source/language QA, accessibility/quality, release/operations, and independent reviewer. These are role assignments, not a headcount or concurrency assumption. One agent may fill different roles in separate tasks; never let an author approve their own artifact. The backlog sizes work by bounded outputs and evidence, not by a presumed human team.

Each milestone uses `draft → independent review → fixes → same-reviewer recheck → milestone acceptance`. Reviews cover:

1. **Static content and relationships:** IDs, cardinality, referential integrity, source/rights provenance, stable references and version validation.
2. **Time:** release calendar, timezone/date boundaries, review due intervals, missed-day behavior and content-version changes.
3. **Journey:** first visit, daily session, wrong/hinted path, save, delayed return, catch-up, archive, offline and recovery.
4. **Production process and handoff:** small tasks, dependencies, outputs, acceptance evidence, agent handoffs and review independence.
5. **Portability and access:** JSON export, storage/adaptor replacement, current-format validation, responsive layouts, keyboard/screen-reader behavior and localization boundaries.

## Planning method

The plan borrows gstack’s `/office-hours` premise/scope challenge, `/autoplan` multi-lens plan review, and `/review` evidence-and-fix loop. Here those ideas become written scope decisions, five named review lenses, small dependency-tracked tasks, same-reviewer rechecks, and repository evidence. We do not require Claude Code commands, hooks or an install, and we make no quality claim from the borrowed method. The [gstack README](https://github.com/garrytan/gstack#the-rest-of-the-sprint) says its plan-review skills have not shown a measured gain; its broader review results include explicit sample and reliability caveats.

## Related documents

- [Portable architecture](01-portable-architecture.md)
- [12-week roadmap](02-12-week-roadmap.md)
- [Verifiable task backlog](03-task-backlog.md)
- [Quality, release and risks](04-quality-release-and-risks.md)
- [Review protocol and log](05-review-protocol-and-log.md)
- [UI alternatives](../design/MVP_GAME_UI_CONCEPTS.md)
