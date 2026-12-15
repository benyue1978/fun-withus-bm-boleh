# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Working audience assumption from the MVP charter: adult beginner-to-intermediate learners who read English and want to understand or use Malaysian Malay in everyday situations. The app is phone-first and also supports a complete desktop experience. Whether the first cohort is primarily local residents, newcomers, or visitors is not yet established.

## Product Purpose

BM Boleh is planned as a practical Malay-learning game built around everyday Malaysian situations. The target first release is one 30-edition learning pack: a learner enters a short scenario, chooses and retries responses, gets a language explanation, reads a short original passage, saves useful language, and later practises it in a different context. Learners can return to the current edition or catch up on older work without a missed-day penalty.

Internal MVP success means the complete 30-edition experience, local/offline progress, portable content workflow, responsive/accessibility evidence, and release checks are implemented and independently reviewed. This is a target and not a claim of proven learning efficacy. The current repository contains only the REPO-02 neutral smoke shell; no learner game, production content pack, or CONTENT-OPS-01–03 capability has been accepted yet.

## Positioning

The product uses recognizable everyday scenes, contextual decisions, and later transfer prompts to connect language with situations of use. This distinguishes the product concept from isolated flashcard practice; it is a design hypothesis and makes no comparative or efficacy claim.

## Operating Context

- Learners use an installable, responsive web app, with content and progress available on their device when offline.
- The target versioned content pack is organized into four seven-edition arcs followed by two synthesis editions. The provisional pack release timezone is `Asia/Kuala_Lumpur`.
- Target content is authored and independently reviewed by portable repository agents. GitHub Issues, artifacts, and CI carry the handoffs; these workflow records are internal and are not part of the learner experience. The author/review/release workflow is planned, not yet accepted.
- Public-beta readiness has separate gates for qualified Malay-editor approval, content/media rights, and real learner validation.

## Capabilities and Constraints

- The target MVP is a static, client-side PWA built with React, TypeScript, and Vite, intended for static hosting on Vercel after a separate launch decision. No Vercel deployment is part of the current repository bootstrap. It has no application server, Railway service, database, account, or cloud progress sync.
- Target learner progress is local-first, with offline use, export/import, and versioned migration behavior in scope.
- The pack has 30 editions, 150 puzzle steps, 140 unique primary learning targets, and four data-driven puzzle templates.
- Agent content authoring, independent review, and deterministic internal release eligibility are target MVP capabilities because no human content staff are assumed. Bounded `CNT-*` authoring starts only after `CONTENT-OPS-03` is independently accepted. The workflow must remain portable and require no paid model API, database, authoring service, or vendor-specific runtime. Runtime AI-generated puzzles and a full authoring CMS are out of scope.
- Workflow labels (`draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, `released`), review reports, and actor IDs must stay out of learner copy, UI, DOM, accessibility tree, browser storage, generated learner pack, and client bundle.
- Merge or `release-eligible` does not authorize a public release. Human editorial, rights, and learner research evidence stays separately recorded.

## Brand Commitments

- The product name is **BM Boleh**.
- The user requires an intentional, attractive game experience that feels substantial rather than toy-like. No approved logo, mascot, or final visual identity has been supplied.
- Avoid copying another language-learning game's distinctive assets, copy, mascot, or brand system. Do not invent testimonials, learner counts, effectiveness, or other unsupported claims.

## Evidence on Hand

- Product scope and behavior: [`docs/planning/00-mvp-charter.md`](docs/planning/00-mvp-charter.md) and [`ARCHITECTURE.md`](ARCHITECTURE.md).
- Supplied UI-engineering research, archived in full: [`docs/research/AI_UI_ENGINEERING_PRACTICES_2026.md`](docs/research/AI_UI_ENGINEERING_PRACTICES_2026.md), with the application record in [`docs/research/AI_UI_ENGINEERING_PRACTICES_2026_APPLIED.md`](docs/research/AI_UI_ENGINEERING_PRACTICES_2026_APPLIED.md).
- Historical Figma material contains three candidate visual directions and a 42-frame journey proposal. It is agent-created evidence, not learner testing or a user-approved brand decision. Repository sources, reproducible browser captures, journey paths and independent review remain the design acceptance requirements; runtime accessibility evidence remains separate. See [`docs/design/DESIGN_HANDOFF.md`](docs/design/DESIGN_HANDOFF.md).
- No real participant findings, usage metrics, learner testimonials, qualified-editor approvals, or learning-efficacy evidence are currently available.

## Product Principles

1. Teach through specific situations and explain why an expression fits that context.
2. Make practice and review part of a coherent journey; keep catch-up available and free of streak pressure.
3. Preserve learner choice and state honestly: hints are optional, and a save is confirmed only after local persistence acknowledges it.
4. Keep language content traceable to sources, versions, rights, and independent review.
5. Keep authoring and release automation portable and internal; learner screens contain only learner-relevant concepts.

## Accessibility & Inclusion

The MVP targets WCAG 2.2 AA for implemented journeys. Support keyboard operation, visible focus, screen-reader status and feedback, reduced motion, at least 44×44 CSS px touch targets (48 px design target), text reflow at 200% zoom, and states that do not rely on color alone. Content and typography must support Malay diacritics. Accessibility claims require implementation evidence; a Figma design check alone is not conformance evidence.

The narrow layout fallback is reviewed at 320×720 CSS px, as well as 390, 768, and 1440 CSS px. Optional research events remain off by default, require explicit consent, stay on-device until the learner explicitly exports them, and exclude raw answers and direct identifiers.

## Open Assumptions

- Adult beginner-to-intermediate learners and English as the interface language are planning assumptions to validate during discovery.
- `Asia/Kuala_Lumpur` is the provisional edition-release timezone; the exact calendar fixture remains a product-data decision.
- The first learner cohort and its preferred visual direction are unvalidated. Any agent-selected design direction must be labeled a recommendation until real learner research or an explicit user decision changes that status.
