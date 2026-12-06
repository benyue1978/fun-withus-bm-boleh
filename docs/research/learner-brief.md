# BM Boleh learner and product brief

> **Status:** Evidence-aware planning brief for DISC-01. This is a product hypothesis and execution input, not learner research, a market claim, or evidence that the MVP is complete.

## Purpose and evidence boundary

This brief reconciles the current product proposal with the reviewed MVP charter and runtime architecture. It separates what the repository currently supports from assumptions to validate. No direct participant interviews, usability sessions, market data, learner testimonials, retention results, or learning-efficacy evidence are available in this repository. The W1 discovery gate remains open; if participants cannot be recruited, the project must record that blocker rather than simulate findings.

## Available evidence

The following are repository or public-source inputs, not direct learner evidence:

- **Product and scope:** [`PRODUCT.md`](../../PRODUCT.md) describes BM Boleh as a planned practical Malaysian Malay learning game for adults who read English, with a 30-edition target pack and an explicit distinction between planning assumptions and accepted implementation. The [MVP charter](../planning/00-mvp-charter.md#product-outcome) defines the intended learner loop, and its [assumptions](../planning/00-mvp-charter.md#assumptions-to-validate) mark the adult/beginner-to-intermediate and English-interface profile as unvalidated.
- **Runtime and platform:** [`ARCHITECTURE.md`](../../ARCHITECTURE.md) establishes a static, client-side, installable PWA boundary: versioned JSON content, local-first browser progress, offline use, export/import, no account, server, database, or cloud progress sync. The learner-facing product does not expose repository workflow metadata.
- **Research input:** The [Unedo teardown](unedo-product-teardown.md) records bounded public-source observations and transferable mechanisms such as contextual puzzles, reading, saved language, and review. It is not a participant study, does not establish BM Boleh demand, and does not license Unedo copy, artwork, puzzle content, audio, or distinctive interface assets.
- **Design input:** [`DESIGN_STRATEGY.md`](../design/DESIGN_STRATEGY.md) proposes scenario-led learning and three unvalidated visual directions. Its candidate directions and tool suggestions are design recommendations, not user preferences or approved brand decisions.

## Target learner (working hypothesis)

**Working target:** an adult beginner-to-intermediate learner who reads English and wants to notice, understand, and use Malaysian Malay in everyday situations. The first cohort could include residents, newcomers, or visitors; that composition is unknown. The interface language is provisionally English and the learning language is Malaysian Malay.

This profile is a hypothesis inherited from the [MVP charter](../planning/00-mvp-charter.md#assumptions-to-validate), not a validated persona. Discovery must test language level, context of use, motivation, current study habits, and which everyday tasks matter most. Do not describe this audience as a confirmed market segment or claim that the product serves all Malay learners.

## First product job

**Initial product job (recommendation):** Help an English-reading adult learner complete one small, recognisable Malaysian everyday-language task, understand why a response fits that situation, and retain one useful expression for a later new-context review.

The proposed end-to-end loop is: enter a short situation; choose or retry a response; receive concise language and context feedback; read an original short passage; save useful language; then return to a target-specific transfer prompt. Catch-up and archive paths should remain available after missed days, without a streak penalty or lockout. This is a product design recommendation grounded in the charter and design strategy, not an observed user need or efficacy result.

### What success would mean at the planning level

The MVP is intended to make that job possible across one 30-edition pack: four seven-edition arcs plus two synthesis editions, 150 puzzle steps, 140 unique primary targets, 140 transfer prompts, and 30 original Sparks. These are implementation targets and completeness constraints, not evidence that learners will learn or return. Proposed learner signals in the charter remain hypotheses requiring consented, anonymized research and must be reported as `n/N` with limitations.

## Product and platform decisions

The following decisions are reconciled with [`PRODUCT.md`](../../PRODUCT.md), the [MVP charter](../planning/00-mvp-charter.md), and [`ARCHITECTURE.md`](../../ARCHITECTURE.md):

- **Surface:** phone-first responsive installable web/PWA with a complete desktop experience; narrow fallback at 320×720, plus 390, 768, and 1440 CSS-pixel review widths.
- **Persistence:** guest-first and local-first. Progress is stored on the device, with offline use and versioned export/import; there is no account, application backend, database, or cloud sync in this MVP.
- **Content:** versioned, schema-bound JSON with stable IDs, source/rights/editorial provenance, and a clean learner projection. The full authoring CMS is out of scope.
- **Internal production capability:** portable repository agents may author bounded content, a different agent independently reviews it, and a deterministic gate can record `release-eligible` as an internal candidate state. These workflow labels, reports, actor IDs, and editorial metadata are excluded from learner copy, UI, DOM, accessibility tree, browser storage, generated learner packs, and the client bundle. `release-eligible` or merge is not a public release.
- **External release gates:** qualified Malay-editor approval, content/media rights clearance, and real learner validation remain separate public-beta requirements. Agent review and deterministic audits cannot stand in for those gates.
- **Research privacy:** optional research events are consent-gated, local until explicit export, and exclude raw answers, notes, learning text, accounts, and direct identifiers.

## Explicit assumptions

These are assumptions to test or revise, not evidence:

1. Adults at beginner-to-intermediate level will value practical Malaysian everyday situations and concise explanations.
2. English is an acceptable first interface language for the first learner cohort; Malay is the learning language.
3. A small daily challenge plus later transfer will feel more useful than isolated flashcard practice for at least some learners.
4. Phone-first responsive delivery and local/offline progress fit the first use context.
5. Four scenario arcs plus two synthesis editions are enough to form a coherent first pack.
6. `Asia/Kuala_Lumpur` is a suitable provisional pack-release timezone; the product-data decision and date-boundary behavior still require validation.
7. The current scenario-led and Jalan Kata design recommendations can support clarity, warmth, and sustained practice; no direction has learner preference evidence.

## Unknowns and research questions

- Who is the first recruitable learner group, and what is their actual Malaysian Malay level and context of use?
- Which first everyday task has the highest value and lowest cultural/contextual risk? Kopitiam is a design fixture, not a validated first scenario.
- Do learners understand the response feedback, save/review model, and delayed transfer without moderator help?
- Which interface language, content density, visual direction, and media mix work best on phone and desktop?
- What accessibility needs and assistive-technology combinations should the first validation sample represent?
- Are the proposed 30-edition cadence, catch-up behavior, and no-streak model motivating and understandable?
- Which language variants, registers, cultural contexts, and rights-cleared sources are appropriate for release?
- Can the agent author/review/eligibility workflow produce portable, traceable, linguistically sound content? Agent review is not Malay-editor approval.
- What learner outcomes, return behavior, and failure/recovery rates occur in real use? No answer is currently available.

## Non-goals and boundaries

This brief does not claim:

- a validated market, persona, demand signal, retention result, proficiency gain, or learning efficacy;
- a confirmed first cohort, first scenario, brand identity, or selected visual direction;
- a complete Malay curriculum, native-speaker/editor approval, cultural approval, rights clearance, or public-beta readiness;
- native mobile apps, paid plans, social/leaderboard features, push notifications, accounts, cloud sync, an application API/database, a full authoring CMS, runtime AI-generated puzzles, or broad interface localization;
- copying Unedo or another product's copy, artwork, puzzle content, audio, mascot, brand system, or distinctive interface assets;
- exposing internal workflow states or research records to learners.

## Validation handoff

DISC-01 supplies the evidence-aware input for DISC-02's interview guide and DISC-04's later product decisions. Until direct learner evidence exists, downstream work should preserve the target learner and first product job as hypotheses, cite the source documents above, and record changed assumptions explicitly. A qualified Malay editor, rights review, and learner validation remain independent gates even if this brief is accepted.

