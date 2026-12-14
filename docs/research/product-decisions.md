# Product decisions and success hypotheses

**Status:** Internal MVP planning baseline, informed by repository scope documents. It is not learner research. No real participant findings, preference tests, efficacy results, qualified Malay-editor approval, or cultural approval are available. See the accepted [DISC-03 unavailable-evidence record](../../artifacts/DISC-03/README.md).

## How to read this record

“Baseline” means the current product scope that later tasks can build against. “Assumption” means a choice retained for planning without evidence that learners want it. “Unknown” means the answer is open. “Success hypothesis” means a proposed threshold or signal that must be measured with a real, appropriately consented sample; it is not a result or an efficacy claim.

The evidence distinguishes repository facts and product decisions from claims about learners. A product document can establish the current planned scope; it cannot establish that the scope fits a real learner. The [learner brief](./learner-brief.md) and [MVP charter](../planning/00-mvp-charter.md) preserve that distinction.

## Source record

The source snapshot for this decision record is accepted `main` at commit `5fab2db927b98785049d11f58ca1adc82e32c267` (after DISC-03 PR #35). Blob IDs and SHA-256 values let a later reader reproduce the exact repository inputs used.

| Source | Git blob at source snapshot | What it supports | What it does not support |
|---|---|---|---|
| [`PRODUCT.md`](../../PRODUCT.md) | `b66d98573364492f0a2e7d69b3e2d9fa13025af4` / SHA-256 `a3f273020dd4f32ef213a03c7ac124c0818b59bc76167fb0dd7a93220babf1c2` | Current product intent, audience assumption, language/product boundaries, static client architecture, and agent-operated content workflow as planned scope. | Learner preference, market fit, implementation completion, or learning outcome. |
| [MVP charter](../planning/00-mvp-charter.md) | `97a13b86b9d3ae92e45a62a0e1071ae5d3d67789` / SHA-256 `73430bded3542a85e20b5dd68f86cc8600fec1742fc4da393bea8fd450008ecd` | Proposed 30-edition shape, provisional calendar and review rules, internal completion criteria, research gates, and proposed measurement thresholds. | Evidence that the schedule or thresholds work for learners. |
| [`ARCHITECTURE.md`](../../ARCHITECTURE.md) | `6ed6a487dfb39c91212e9e2471b1ce0324fe916e` / SHA-256 `17bd01838756278d4125c3ad2605fe6b5d11d1ebba3efa141caef78610d51fe2` | Target runtime boundary: static client-side PWA, local progress, no application backend/database/account/cloud sync in this MVP. | Proof that the target runtime is implemented or field-tested. |
| [`AGENTS.md`](../../AGENTS.md) | `9ea22013ee69c29518418420af24e78c67ad8747` / SHA-256 `45cb112dd4a07f1eb8feb81120b30c2a9be88d321a67c215f8aa992a3803fda0` | Agent workflow requirement: portable skills, independent review, build-only internal states, no content backend. | Proof that the author/reviewer/coordinator workflow is implemented or that an actual content review occurred. |
| [Learner and product brief](./learner-brief.md) | `8d8ef6b04584b8967a64e001d42029eb314b7137` / SHA-256 `1c6c5cd1142aa04143599876dd9e64332f7ad0318552417da52775324a89f4aa` | Evidence inventory, provisional audience/product-job assumptions, unknowns, and research questions. | Human participant evidence; the brief explicitly has none. |
| [DISC-03 record](../../artifacts/DISC-03/README.md) | `9f2e7fe092203944c4fedebb08478a5a336edae7` / SHA-256 `f256b94e788f77c18e9fe663fd572b1ebff73a2a45b56f38c6b9783518dbe920` | No external learners or authorized sessions were available for that work; no participant count, recruitment attempt, findings, or preference is claimed. | Any statement about what actual learners want or need. |
| [Portable architecture](../planning/01-portable-architecture.md) | `3d4fb7df37dcf105eb5de7bdc9c1d97395fdeb57` / SHA-256 `b917ae900a41d84ca9964dfcf71ed7614caecc7ac0096254e4296ee4cdf25463` | Repository artifact/content boundaries, clean learner-pack projection, browser adapter and portability intent. | Proof the pipeline or client projection is implemented. |
| [Puzzle system design](../design/PUZZLE_SYSTEM_DESIGN.md) | `6ca1d33cbfa009fb1b7857ea4093f8cc8ca7cb87` / SHA-256 `fe4d368d9024bda2b7d2817a804632b852006e86672912850986978b09212ce8` | Language-content quality boundaries, contextual answers, and requirement to avoid generating unreviewed forms by string/morphology rules. | Malay-editor approval, naturalness, or learner comprehension. |
| [UI redesign and learner journey](../design/UX_REDESIGN_AND_LEARNER_JOURNEY.md) | `a7e6067a66a03f8cef98dae086055dfe6e4d62e4` / SHA-256 `3976f99900d21cd07233506676351062b98feea5e06e22c140a3df220f5ffaa5` | Current agent-recommended screen and journey direction for design handoff. | Learner preference, validated comprehension, or approved final brand direction. |

DISC-03 was accepted by PR #35 at commit `5fab2db927b98785049d11f58ca1adc82e32c267`; its artifact blob `9f2e7fe092203944c4fedebb08478a5a336edae7` and SHA-256 `f256b94e788f77c18e9fe663fd572b1ebff73a2a45b56f38c6b9783518dbe920` identify the exact unavailable-evidence record in [`artifacts/DISC-03/README.md`](../../artifacts/DISC-03/README.md). The source snapshot above is the task's implementation base, not evidence of user validation.

## Current product baselines

| ID | Baseline | Status | Evidence and limits | Revisit when |
|---|---|---|---|---|
| PDR-01 — Initial learner | Plan for an adult beginner-to-intermediate learner who can read English and wants to understand or use Malaysian Malay in everyday situations. The first cohort is not defined as local residents, newcomers, or visitors. | **Assumption; unvalidated.** | `PRODUCT.md`, the learner brief, and charter say so explicitly. DISC-03 has no participants or findings. | A consented discovery study with actual target learners documents level, language access, context, dissent, and limits. |
| PDR-02 — Product job | Explore a contextual loop: enter an everyday situation, answer and retry a short language challenge, see why an expression fits, read an original short passage, save useful language, then practise a target in a different context. | **Product hypothesis.** | This is the working product proposition in `PRODUCT.md` and the charter. It has not been shown to be useful, understandable, or motivating to learners. | Real discovery and formative usability evidence identifies useful tasks, confusion, or burden. |
| PDR-03 — Language policy | Malaysian Malay is the learning language. English is the planned first interface/instruction language for the provisional English-reading cohort. Keep Malay usage, register, regional/community variation, and code-switching claims tied to sourced content and explicit context; do not generate a form from morphology rules alone. | **Scope baseline plus assumptions.** The target language is set; learner access and the adequacy of English support remain unvalidated. | `PRODUCT.md`, charter, the learner brief, and [puzzle-system design](../design/PUZZLE_SYSTEM_DESIGN.md) describe the target and language-quality boundaries. Agent drafting/review is not fluent-speaker or editor approval. | Learner research informs interface/instruction language; a qualified Malay editor reviews language and contextual claims before public beta. |
| PDR-04 — Edition shape | Plan one 30-edition pack: four seven-edition arcs followed by two synthesis editions. Editions 01–28 introduce five unique targets each; Days 29–30 synthesize prior targets. A skipped date never locks the learner out of the current released edition or catch-up. | **MVP scope baseline; exact start date unresolved.** | The charter specifies the shape and catch-up rule. No dated production calendar or learner response to daily framing is established. | The content manifest pins actual release dates; learner evidence shows whether daily cadence feels clear or pressuring. |
| PDR-05 — Edition release clock | Use `Asia/Kuala_Lumpur` as the provisional pack timezone. A configured `releaseLocalDate` becomes available at 00:00 inclusive in that timezone; the pack date, not a learner's review timezone, selects the current edition. No first release date is set here. | **Provisional product rule.** | The charter defines timezone and boundary semantics as a target. No learner or operational evidence validates this timezone or a start date. | Product data pins release dates; ARC-05 verifies exact boundaries and timezone behavior. |
| PDR-06 — Review clock and recovery | Use saved profile-local calendar dates for due reviews, initially `Asia/Kuala_Lumpur`; `review-v1` schedules the first due prompt at 05:00 next local date, then +3 and +7 after correct unhinted responses, with +7 as the continuing cap. A wrong/hinted response resets to +1. A defer before 20:00 returns at 20:00 local time; a defer at/after 20:00 returns at 05:00 next local date. Store absolute `dueAt`/`deferUntil` instants so a profile-timezone change does not rewrite them. Due work never blocks a new edition. Preserve oldest-incomplete catch-up, archive, and local progress across offline use. | **Planning hypothesis and target behavior, not a cognitive-science claim.** Exact vectors are not frozen by this record. | The charter provides the baseline. The learner brief marks the schedule as a hypothesis. ARC-05 owns deterministic boundary/DST/clock/order vectors; UX research must test clarity and burden. | ARC-05 accepts the time model; real learners identify schedule or recovery friction; product revises the rules with a migration plan. |
| PDR-07 — Agent-operated content | Agent authoring, independent review, coordinator dispatch/fix/recheck, and deterministic internal candidate eligibility are required internal MVP capabilities because no human content staff are assumed. The static app has no content backend, CMS, or runtime content generation: workflow states, actor/run IDs, and review/release evidence live in repository/build artifacts. Learners receive only the allowlisted published pack and learner-relevant progress states. | **MVP product boundary.** Implementation remains pending. | `PRODUCT.md`, charter, `AGENTS.md`, and [portable architecture](../planning/01-portable-architecture.md) set this boundary. Agent review cannot substitute for external learner evidence, qualified editorial approval, or rights clearance. | CONTENT-OPS-01–04 implement and verify the portable workflow; a separately authorized public-beta process clears rights and obtains required external evidence. |

Editorial and release states such as `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` are internal production metadata. They must not appear in learner copy, navigation, UI, public learner pack, browser storage, rendered DOM, accessibility tree, or client bundle. “Release-eligible” means internal candidate gates passed; it is not production-launch authorization. No backend stores these states in the current MVP.

## Success hypotheses

The charter's proposed thresholds below are planning hypotheses. They must not be reported as observed results before a real, authorized study runs. Report each rate with actual `n/N`, sample characteristics, timeframe, exclusions, and missing data. If there are no participants or no consented/exported events, report the signal as unavailable rather than estimating it from agents or local simulations.

| ID | Proposed signal | Proposed threshold | Measurement boundary | Evidence status |
|---|---|---:|---|---|
| H-01 | Core task success | ≥80% | Participant completes puzzle → feedback → Spark → save/review without moderator rescue; report by task and viewport. | Not measured. Requires formative study. |
| H-02 | First-session activation | ≥70% | Consenting pilot starters who complete one edition and open its Spark within 24 hours of first open. | Not measured. Requires a consented pilot and defined denominator. |
| H-03 | Seven-day return | ≥25% | Activated participants with a distinct `session-start` on days 2–7 after activation, in activation timezone. A session starts on the first app open after consent and again after 30 minutes without foreground interaction. Disclose censoring and device-clock limits. | Not measured. Requires consented, exportable events and enough follow-up. |
| H-04 | Delayed transfer | ≥70% | Acceptable answers among attempted target-specific reviews offered at the `review-v1` +3-local-date stage; include offered, eligible, attempted, deferred/skipped items and rubric. | Not measured. A product signal only; not proof of retention or efficacy. |
| H-05 | Content traceability | 100% | Released text/language/media records have source, rights state, version, and required review evidence. | Internal quality gate; no production pack has passed yet. Does not prove semantic truth or rights ownership. |
| H-06 | Release defects | 0 unresolved S1/S2 | Internal candidate has no unresolved release-blocking S1/S2 findings under the repository's severity definitions. | Internal quality gate; not a learner outcome. |

The thresholds do not decide whether the product improves proficiency or retention. Any such claim requires an appropriate research design and evidence beyond these operational signals.

## Open questions

1. Which learner cohort and specific everyday language job should the first release prioritize?
2. Is English accessible and sufficient for instructions and explanations, or is another language needed? What language mix is appropriate by level and context?
3. Which scenes, expressions, registers, and regional/community variants feel relevant and respectful to the intended learners?
4. Does daily-edition framing support return, feel neutral, or create pressure? Is the catch-up route discoverable and understandable?
5. Do learners understand the review timing, timezone, due/defer behavior, and what happens after a missed day?
6. Which visual direction best supports comprehension and trust? Current Subtitle Stage selection is an agent recommendation, not preference evidence.
7. Are the proposed success thresholds feasible and useful with a real sample? Which signals can be measured with explicit consent and no automatic data upload?
8. What exact first release date and edition schedule will the content manifest use?

These questions remain open until answered by appropriate evidence or an explicit product decision. The product may continue to be built against the baselines above, but assumptions must remain visible in design, content, and QA handoffs.

## Handoff and change control

- **DES-01:** use PDR-01–PDR-06 to describe provisional first-use, daily, missed-day, due-review, archive, offline, and recovery journeys. Do not convert assumptions into learner testimony or preference.
- **ARC-05:** formalize PDR-05/PDR-06 as deterministic, portable time vectors. Record changes as a new review model version rather than silently altering existing due dates.
- **CONTENT-OPS-01–04:** implement PDR-07 in portable repository skills and deterministic local/CI gates. CI validates recorded evidence and projections; it does not call model APIs or claim a review happened.
- **Public beta:** keep real learner validation, qualified Malay-editor review, and rights clearance as separate gates. Internal acceptance or merge does not clear them.

No changes to [`PRODUCT.md`](../../PRODUCT.md) or the [MVP charter](../planning/00-mvp-charter.md) were necessary for DISC-04: this record makes their current assumptions, hypotheses, agent workflow, and static-client boundary explicit without changing them.
