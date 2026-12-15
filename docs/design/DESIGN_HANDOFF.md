# BM Boleh design handoff

## Authority and scope

The repository is the source of truth for design acceptance. Figma is optional. No paid account, cloud sync, plugin or external design file is required. [DESIGN.md](../../DESIGN.md), the [journey contract](UX_REDESIGN_AND_LEARNER_JOURNEY.md), [content fixtures](MVP_GAME_UI_CONCEPTS.md) and [token manifest](ui-design-tokens.json) define the proposed visual and behavioral baseline. Preserve the historical [Figma record](FIGMA_HANDOFF.md) as context only.

Jalan Kata is the current agent recommendation. Real learner preference and qualified Malay editing remain unverified. DES-11 and FONT-01 must be independently accepted before player-facing implementation. This handoff does not authorize launch.

## Required artifacts

Each design task stores an editable source in its `artifacts/<task-id>/` packet or a versioned repository path. HTML/CSS/TypeScript or editable SVG with documented interactions are suitable. Include all files and instructions needed to reproduce the design from a clean checkout. Screenshots alone are insufficient. A prototype is separate from the production app and must not expose internal editorial states to learners.

Record the source paths and revision, fixture and token versions, deterministic time and state inputs, viewport, capture date, browser and exact reproduction commands. Name the captures and map each to a state. Use 320, 390, 768 and 1440 CSS px for the core state matrix. Capture the required responsive variants and document 200% zoom, safe areas, reflow, focus, target size, contrast pairs and ratios, reduced motion and screen-reader status. Record which checks were simulated and which were actually tested with assistive technology.

## Journey and time evidence

Provide reproducible starts for pre-release, first run, return/catch-up, due review and offline/pending save. Map each action to its source and destination state and expected result. Include hint levels, wrong/retry/correct, save retry, five-to-four review progress, one-item-to-empty and catch-up. Show the release boundary, non-MYT due dates and Day 30 with older unfinished work. Do not route pre-release users to locked content or enable submission without a selection.

The source and capture inventory must show the corrected pre-release date and overlap, hint submit state, non-due action and desktop header layout. Verify the inventory against the actual source. Use text and shape as well as color for meaningful state.

## Independent acceptance

A reviewer who did not author the artifact records the exact revision, commands, evidence paths and findings. Review static content and relationships, dynamic time behavior, the learner journey, the production/handoff process, and portability/accessibility. Record each finding with ID, severity, evidence, disposition, fix revision and independent recheck. Resolve all blocking S1/S2 findings before DES-11 acceptance. Link the result from the task packet and review log.

Design evidence establishes the proposed interaction. Production browser behavior, local persistence, real assistive technology, qualified Malay editing and learner validation each require their own evidence. Record unavailable checks explicitly.

## Existing draft work

Draft PRs #70 (DES-04), #71 (DES-05) and #72 (DES-08) predate this decision. Their packet statements requiring native Figma edits, exports or cloud synchronization are superseded for acceptance by this handoff. Preserve those observations as historical evidence. Before any of these PRs is accepted, bring its packet up to date with the repository source, reproducible browser captures and outstanding findings, then obtain an independent recheck at the new revision. Existing local studies and historical screenshots do not by themselves satisfy the remaining acceptance criteria. Update the linked Issues and PR descriptions to match this decision after DES-12 merges.

## DES-11 final handoff

The DES-08, DES-09 and DES-10 accepted revisions, source hashes, capture indexes, five review lenses, prior findings and evidence limits are assembled in [the DES-11 packet](../../artifacts/DES-11/README.md) and its [source manifest](../../artifacts/DES-11/source-manifest.json). The independent five-lens review passed at 5ae88366f8c488af2181a3003a0fc45bd86726c8. DES11-R2 is closed and DES11-R1 is deferred as a nonblocking source-reference follow-up. FONT-01 was accepted separately. The handoff covers design evidence and does not establish learner preference, language approval or production behavior.
