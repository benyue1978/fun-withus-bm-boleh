# RESEARCH-01

Issue [#243](https://github.com/benyue1978/fun-withus-bm-boleh/issues/243) implements the local research port described in [ARC-04](../../docs/architecture/progress-and-event-ports.md) and [PILOT-PREP-01](../../docs/research/public-pilot-protocol.md).

## Operation

The approved study plan is deliberately unset in `src/learner/research-study.ts`. Recruitment and collection remain disabled until the study owner approves the purpose, recipient, deadline, support and withdrawal contacts and approval reference. The study entry is `/study` under the application base. It offers consent before opening learning. Learners can continue without consent. The Progress page exposes research controls separately from progress transfer when a plan is configured. Direct learning opens and late consent have no first-open anchor. A device-local opened flag conservatively prevents later first-open anchoring. Storage failure makes the anchor unavailable.

Research uses a separate IndexedDB database. Each transaction checks the consent epoch. A cold context requires explicit reauthorization of the existing log, and a revoked marker prevents reuse. Withdrawal locks the current context immediately, commits the revocation marker, then removes events. Retry withdrawal if cleanup fails. Export requires confirmation and creates a local research JSON download. Progress export remains separate. No remote research destination is implemented.

## Verification

- `./node_modules/.bin/tsc -b --pretty false` passed.
- `./node_modules/.bin/eslint src` passed.
- `./node_modules/.bin/vitest run tests/research-events.test.ts` passed.
- `tests/browser/research-local.spec.ts` passed using a temporary Playwright configuration and Vite server on port 4196. It exercises two contexts in one browser profile, quarantine, reauthorization, offline recording and export, interrupted cleanup, withdrawal and blocked reuse. It checks for zero requests after the page settles. The temporary configuration was removed.

Independent privacy and journey review remains required. These synthetic tests do not establish actual participant consent, observation coverage, or approval of the study plan. Manual assistive-technology review and configured study-entry journey evidence remain outstanding.

## Finding fixes

R01-E1–E3 remain subject to independent recheck. Spark opening now follows successful story-open persistence, edition entry follows validated bundle and progress loading, and completion follows the final continuation. Authorized app mount and explicit consent or reauthorization update the session boundary. Tests cover failed and successful opening, direct and resumed entry, failed bundle loading, and late consent and reauthorization after an idle interval.

Verification passed for the three research Vitest files, TypeScript, ESLint on src, and both isolated browser tests on port 4196. Configured full journey and assistive-technology review remain outstanding.
