# PILOT-PREP-02 · Study-owner decision packet

Issue #331 prepares a decision for #231. This is a proposal only. No participants, consent, approval, results or launch authorization are recorded. The [existing protocol](../../docs/research/public-pilot-protocol.md) remains the authority until the study owner freezes an approved revision. Its 20–30-person, 14-day primary beta and optional descriptive day-30 observation remain intact.

## Proposed compatible design

Recruit at least 30 real eligible adult target learners, aiming for 30 enrolled in the primary beta. Observe the primary cohort for 14 days. Offer separately consented extended observation through day 30. Explain that extension is optional and declining does not affect access or primary participation. #231 requires at least 30 real learners observed over 30 days. The minimum applies to recruitment, and the study window is 30 days. Report the actual number with complete day-30 coverage, withdrawals and censoring separately. The owner must decide before recruitment how to assess coverage and sufficiency, and whether additional recruitment is needed. Do not silently replace the issue requirement with the primary beta threshold or invent a minimum of 30 complete observations.

Freeze recruitment, eligibility, exclusions, observation windows, scoring, missing-data rules and any additional recruitment limits before inviting anyone. Record invited, consented, activated, withdrawn, lost, primary-complete, extension-consented and extension-complete counts separately. Report each metric's numerator, eligible denominator, censored and missing counts. Never impute missing observations or count agents as learners. Analyze extension selection and attrition as possible bias. A participant can withdraw without penalty.

## Scoring and windows

Use the protocol's five independently observed core tasks (80% threshold), first-open-to-first-lesson-and-story activation within 24 hours (70%), independent return on local calendar days 2–7 (25%), and correct delayed transfer after at least three local days (70%). Report time to start and first-lesson independent completion. Freeze task versions, acceptable variants and scoring rules before recruitment. Report offered, eligible, answered, deferred, skipped and unobserved transfer opportunities. Use activation timezone for day 30, a separate session on that calendar day, and only fully observed windows in its denominator. Report day 30 descriptively alongside coverage. Missing or zero denominators are unavailable. Record problems, severity, fixes, candidate versions and independent retests. Changed candidates require separate reporting and revalidation.

## Privacy and operations

Before recruitment the owner and privacy reviewer must approve accessible consent, purpose, recipients, restricted storage, retention/deletion deadline, support and withdrawal contacts. Explain local progress versus separate research export, voluntary sharing and limits on recalling shared copies. Obtain extension consent separately. Stop collection on withdrawal, delete local research data and arrange deletion of shared copies through the disclosed owner. Record deletion confirmation without retaining identifying research data. Restrict access to approved personnel; never commit participant records or raw answers, notes, recordings or identifiers. Store only minimized observations in the approved restricted environment. Report aggregate results with disclosure review.

## Freeze and decision

[Decision template](decision-template.json) binds the preparation baseline and source hashes. The owner must fill the decision fields and reference the actual approved build, content, tasks, scoring, consent and operational plan before recruitment. Record evidence for each decision in restricted records where appropriate. If inputs change, issue a new version and review it before continuing. Public evidence contains only non-identifying aggregate results and references. Research, privacy, quality, editorial and rights decisions remain separate. Independent review must cover static relationships, timing, journey, process and portability. No public release is authorized by this packet.

Run `node --test tests/pilot-prep-02.test.mjs` to check the pinned inputs and unapproved template. This check cannot verify consent, research performance or approval.
