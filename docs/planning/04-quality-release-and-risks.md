# Quality, Release Gates, and Risks

> The original 30-edition quantities and calendar examples below are historical. The current 60-lesson candidate and release gates are indexed in [launch readiness](launch-readiness.md).

## 1. Quality model

Quality is evidenced across five separate dimensions: **static content and relationships**, **dynamic time**, **learner journey**, **production handoff**, and **portability/access**. Language correctness, rights, privacy and accessibility are cross-cutting gates. A PWA that renders correctly is not ready if an answer is ambiguous, a Spark points at the wrong target, a missed day strands the learner, or a local save disappears.

| Dimension | Required evidence | Accountable role |
|---|---|---|
| Language/content | Reviewed fixture, accepted variants, context/rationale, source and rights status, editor decision where required | Content + language QA |
| Data relationships | Schema validation, unique IDs, reference graph, cardinality, provenance, version compatibility | Architecture + content QA |
| Time behavior | Deterministic clock vectors, timezone/date boundary, review intervals, due/overdue/defer, content revision history | Game/quality |
| Journey | First use, correct/wrong/hinted answer, Spark/save, delayed return, catch-up, archive, offline/recovery | UX + client QA |
| Production handoff | Task input/output, dependency, acceptance evidence, role, review independence and disposition trail | Product + independent QA |
| Portability | Content pack validation, progress round-trip, migration/conflict report, no Figma/vendor runtime or sign-off dependency | Architecture/release |
| Accessibility | Keyboard, screen reader/status, motion, zoom and target-size evidence across core journey; [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) contrast matrix for [SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (normal text 4.5:1, large text 3:1) and [SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (meaningful controls/state/graphics 3:1 against adjacent colors), unrounded ratios by rendered CSS color pair and applicable exception | Accessibility QA |
| Privacy | Event allowlist, consent and retention rules, no raw answers/notes/direct identifiers | Privacy/release |

## 2. Severity and disposition

| Level | Definition | Required disposition |
|---|---|---|
| S1 / P0 | Data loss/corruption; privacy/security exposure; unanswerable or materially false language instruction; core flow blocked for most learners; release rights unknown for a shipped asset. | Stop release. Fix and rerun affected evidence; independent reviewer must recheck. |
| S2 / P1 | Core journey materially confusing or inaccessible; wrong due date/history; a template accepts incorrect answer or rejects an approved natural variant; a reference/provenance defect affects a learning target. | Block MVP/public beta acceptance until fixed or scope is explicitly removed and re-reviewed. |
| S3 / P2 | Noncritical visual inconsistency, narrow edge case with understandable recovery, copy polish or secondary archive issue. | Accept only with owner role, rationale and review date; does not silently become “done.” |
| S4 / P3 | Low-impact improvement with no correctness, access, privacy or progress risk. | Backlog for later; no release claim required. |

All findings have ID, artifact/version, evidence, lens, severity, user impact, decision, fix link, and recheck result. The author cannot close their own finding.

## 3. Content and relationship gates

Before an edition enters a release pack, verify:

- Every pack, edition, puzzle, step, option, target, example, Spark, `HighlightRef`, review prompt, source, rights record and editorial review has a stable ID. Each highlight record binds a stable ID and target to a validated text span and body checksum, as defined by the [portable architecture](01-portable-architecture.md).
- All required references resolve; relationships obey the [portable architecture](01-portable-architecture.md) cardinalities; no duplicate IDs or orphan highlights.
- Correct answer set is nonempty; every accepted variant is intentional; distractors have specific, non-misleading rationales; every hint preserves a fair path.
- The new-context transfer prompt tests the target rather than memorization of the original story sentence.
- Malay wording, register, region, orthography, translations and cultural context have a review state. For public beta, `agent-reviewed-editor-pending` does not meet approval.
- `Today` follows the pack timezone at the 00:00 issue boundary regardless of profile review timezone; the prelaunch, day rollover and post-Day-30 states resolve without exposing a future edition.
- Every source/media item has stable identity, title or citation, creator/attribution, access date, usage mode, rights status/basis, permitted uses, and expiry/revocation handling where applicable. Reused source material and every content asset resolve to a rights decision; unknown, pending, expired or revoked rights block public use.
- Every factual evidence link names a supported subject type and resolvable stable ID, a source ID, claim and locator; included subjects are target, linguistic record, Spark, puzzle step or transfer prompt.
- Spark highlights point to target IDs, not copied glossary strings. Content revisions do not alter historical attempts or silently remove learner saves.
- Pack-level report proves 30 editions × one puzzle × five ordered steps; one Spark per edition; four templates assigned to 7–8 editions each; 150 total puzzle steps including ten synthesis steps; 140 unique primary target IDs (five first introduced on each of Days 01–28); exactly one first-transfer prompt per unique target; 280–420 linked linguistic records. Days 29–30 reuse targets and create no duplicate target/prompt IDs. Deviations are documented, not concealed by reusing counts.
- Every `CNT-*` batch uses the accepted authoring skill, an independent agent reviewer, and the content-release gate. Review reports bind to the exact pack hash/schema revision and record lens, actor/role ID, findings, dispositions and rechecks. `CNT-01` is blocked until `CONTENT-OPS-01` through `CONTENT-OPS-03` are accepted.
- Workflow labels such as `draft`, `agent-review-pending`, `agent-reviewed`, `release-eligible`, and `released` exist only in repository authoring/review records and CI/release metadata; this pure frontend MVP has no content backend. The generated learner pack and client bundle exclude those labels, review reports, and reviewer actor IDs; QA also checks learner copy, DOM, and accessibility tree. `release-eligible` only allows an internal candidate build; `released` requires a separate explicit product release. Unknown/revoked rights, stale report hashes, missing review lenses, self-review IDs or open S1/S2 findings block internal candidate eligibility.
- Deterministic CI validates schemas, hashes, graph constraints, rights-state fields and report structure. It cannot establish that an agent actually performed a review, that recorded actors are truly independent, linguistic fluency/accuracy, semantic truth, or legal rights.

## 4. Product and platform quality gates

### Pull request CI and static deployment

- GitHub Actions is the required CI system. The `main` branch requires pull requests and the latest strict `ci` aggregate before merge. The aggregate covers the named child checks; do not treat a skipped, stale, or missing required check as passing.
- GitHub Actions runs named jobs `lint`, `typecheck`, `unit`, `content-audit`, `build`, and `browser-smoke`, plus an always-running `ci` aggregate. Branch protection requires `ci`; the aggregate explicitly fails if any child job fails or is skipped. Vercel Preview is not created or required. Exact provider context and active branch settings are recorded in [`artifacts/REPO-03/`](../../artifacts/REPO-03/README.md).
- Do not create Preview deployments. Keep Production disabled until a separate explicit launch decision; merge to `main` does not authorize a deployment. If Production is later approved, document deployment identity, content/build hashes and rollback evidence in that launch task.
- The pack manifest, versioned content paths, hashed build assets, and cache headers prove immutability. `STACK-01` and `OFF-01` attach evidence for integrity, interrupted update, stale-cache recovery, browser storage restrictions/eviction, and clean-profile import.
- Merge eligibility also requires independent review and no unresolved blocking S1/S2 finding. `release-eligible` is an internal candidate state, not launch approval. Agent-authored review metadata and deterministic CI checks do not prove that review actually occurred and cannot prove Malay accuracy or legal rights. Qualified language-editor approval, rights status, privacy, and learner evidence remain distinct public-beta gates; a green CI run does not substitute for them.
- Actions use read-only permissions by default, least privilege per job, and no production secrets in pull-request or fork workflows. Static content is public; never put credentials in client code or build output.
- Public-repository bootstrap adds `SECURITY.md` with private vulnerability reporting and warns issue reporters not to post learner data or secrets. Do not run privileged `pull_request_target` workflows over untrusted PR code. Secret-scanning and dependency-alert settings are separate repository controls; this document does not claim they are enabled. REPO-01/REPO-02/REPO-03 in the [task backlog](03-task-backlog.md) produce the repository and workflow evidence.

### Functional journeys

| Journey | Required check |
|---|---|
| First session | Open Today, understand new/due work, complete one edition, open Spark and save target. |
| Answer states | Select/revise, hint, submit, correct/wrong feedback, accepted variant and retry path. |
| Delayed return | Due item appears according to stored `review-v1` and exposes full Review queue. |
| Review schedule boundaries | Verify local-date arithmetic, stage reset/advance, 05:00 due slot, 20:00 defer, deterministic tie ordering for equal effective deadlines, device-clock high-water behavior, DST/timezone change, and revised/withdrawn prompt migration. |
| Edition release boundary | At one millisecond before pack-local 00:00, Today has no future puzzle; at exactly 00:00 it resolves the issued edition even when the profile review timezone is on the prior date. |
| Missed days | Current edition remains startable; Archive and oldest incomplete catch-up work without replaying all gaps. |
| Offline | Cached edition can be opened/played; confirmed local save survives reload; an acknowledged `pendingActions` journal restores pending work after reload and retries idempotently; an unacknowledged memory-only action clearly warns that reload may lose it. |
| Export/import | Export validates; clean-profile import reconstructs history and due queue; conflict preview identifies incompatible updates. |
| Version update | New pack does not change historical answer copy/version or erase saved target references. |
| Pack completion | Until all five puzzle steps and Sparks are complete for Editions 01–30, Today keeps Day 30 current and the oldest-incomplete catch-up route available, even if Day 30 itself is finished; only then does it show pack completion and archive/library routes. Due reviews continue, with no fabricated Day 31. |
| Clock and timezone change | Existing `dueAt` and `deferUntil` remain absolute instants; a backwards wall-clock change cannot hide an item already observed as due; a forward jump is disclosed as device-time based. |
| Revised or withdrawn content | Pending review remains pinned to a still-approved version; critical correction or rights withdrawal requires an explicit same-target migration or a redacted withdrawal event. |

### Responsive and accessibility evidence

- At 320×720, 390×844, 768×1024 and 1440×900 CSS px, all primary actions and content remain available without horizontal overflow; desktop does not obscure Today or Review in a side rail.
- At 200% browser zoom, task, selection, submit and feedback remain visible and operable.
- Keyboard-only completion has visible focus, logical order, and equivalent option/hint/feedback behavior.
- Screen reader announces option labels/selection, answer status, hint availability, save result and due count. Status does not depend on color.
- Contrast meets WCAG 2.2 AA targets; interactive target size is at least 44×44 px where possible. Reduced motion removes nonessential transitions but keeps status changes explicit.
- Local screenshots/recording or reproducible audit output is linked per reviewed direction and implemented flow. Automated checks do not replace manual keyboard and screen-reader review.

## 5. Metrics and interpretation

Report rates with numerator, denominator, dates, eligibility, missing data and sample-size limitations. Small beta samples describe observed participants; they do not establish general efficacy.

| Metric | Definition | Reporting trap to avoid |
|---|---|---|
| Task success | Participants who complete named task without moderator rescue / participants who attempted that task; report by task and viewport. | Pooling dissimilar tasks or counting an abandoned task as successful. |
| Activation | Consenting first-time starters who complete an edition and open its Spark within 24h / consenting first-time starters with a full 24h observation window. | Including users with incomplete observation window in denominator. |
| D7 return | Activated participants with a distinct `session-start` event on days 2–7 after activation, measured in the activation event's timezone / activated participants with full seven-day observation. First session starts on app open after consent; a later session starts after 30 minutes without foreground interaction. | Confusing same-session reloads or censored recent participants with return; treating device-clock evidence as server-verified. |
| Delayed transfer | Acceptable responses to target-specific prompts at the `review-v1` +3-local-date stage / eligible attempted items. Report prompts offered, eligible/attempted counts, defer/skip counts and rubric version. | Reporting only accuracy while hiding skipped items, local-calendar spacing, or rubric changes. |
| Data durability | Committed attempts/saves recovered after reload/offline/import / all committed test records. | Counting pending writes as confirmed saves. |

The charter thresholds are provisional hypotheses. Do not move a threshold after seeing results without documenting the change and reason.

## 6. Release gates

### Internal MVP complete

- 30-edition pack passes schema/reference/provenance report and contains all four template contracts.
- `CONTENT-OPS-01`–`CONTENT-OPS-03` are independently accepted; deterministic positive/negative fixtures prove the author handoff, review evidence, and internal candidate gate.
- Core journey and recovery evidence exists at named viewports and keyboard/screen reader modes.
- Local persistence, offline pack and export/import have recorded acceptance evidence; no open S1/S2.
- All known content issues have severity/decision; external editor/participant status is explicit. Beta metrics may be recorded as unavailable if real participants were not accessible; they are not a prerequisite for internal completion.
- Final independent static, time, journey, process and portability review has no unresolved blocker. Findings are fixed and rechecked against the final revision; pack audits are rerun after content changes.

### Public beta ready

All internal gates plus qualified Malay editor approval for shipped learning text, clear rights/consent for all content/media, reviewed privacy/consent/support information, external pilot completed or an explicitly approved alternate validation gate, dispositioned beta findings/metrics when collected, and no unresolved S1/S2. Never relabel “internal MVP complete / validation pending” as “public beta ready.”

### Rollback and recovery

- Preserve last accepted content pack and build identifier; deploy a new version instead of mutating a released pack in place.
- For a content defect, retire affected puzzle/edition for new starts, preserve attempts and user saves, publish corrected version with a migration note, and make review items recoverable.
- For data-loss or privacy incidents, disable affected feature/release, preserve minimal diagnostics without collecting learning text, publish a user-facing recovery path, and record disposition before resuming.
- Export user progress before any destructive migration; migration is additive and versioned. Verify round-trip against a known fixture before calling recovered data complete.

## 7. Risk register

| ID | Risk | Probability / impact | Early signal | Mitigation and acceptance | Owner role |
|---|---|---|---|---|---|
| R-01 | No qualified Malay editor is available by W8–12. | High / High | W1 outreach/recruitment has no confirmed review window. | Draft and agent-review all content, label `editor-pending`; internal MVP may complete, public beta remains blocked. No fabricated approval. | Product + language QA |
| R-02 | Naturalness/region/register errors undermine trust. | Medium / High | Reviewers disagree on accepted form or rationale; learners repeatedly flag wording. | Source every target, explicit regional labels, qualified review before public release; remove uncertain content rather than overclaim. | Content QA |
| R-03 | 30 original Sparks and linked content exceed authoring/review capacity. | Medium / High | Pack audit or reviewer queue falls more than one week behind. | Small arc batches, re-use target IDs across contexts, strict words/ID gates; optional audio and decorative writing cut first. Do not reduce review quality silently. | Content lead role |
| R-04 | The planned 140 targets are broad but shallow or repetitive. | Medium / Medium | Target graph shows duplicate gloss/context or weak transfer variation. | Review graph for objective, example diversity, source and new context; count only distinct target IDs after review. | Learning/content design |
| R-05 | Review schedule misbehaves around timezone or device clock changes. | Medium / High | Due items change unexpectedly after a date boundary, timezone shift, or manual clock edit. | Inject clock/timezone; persist UTC + IANA timezone, local date and algorithm version; verify exact calendar-slot vectors and monotonic high-water behavior. | Architecture/QA |
| R-06 | Local-only progress is lost with device/browser data clearing. | Medium / High | Participants expect cloud/account recovery or lose profile on storage eviction. | Explain local profile, offer durable export/import, test storage eviction/private mode, avoid implying cross-device sync. Revisit account/sync after validated demand. | Client/product |
| R-07 | Offline service worker serves mismatched pack/assets. | Medium / High | Old shell opens new content or vice versa after interrupted update. | Versioned cache and atomic pack activation; keep previous known-good version until new pack verifies. | Client/release |
| R-08 | Concept looks distinctive but impairs reading or task clarity. | Medium / Medium | Concept task success or reading quality lower than alternatives. | Compare the same fixture across all seven phone screens and named responsive boards; review static relationships, time, learner journey, handoff, and portability/access; choose through evidence and preserve a fallback pattern. | Design/research |
| R-09 | A design prototype cannot be reproduced from the repository. | Medium / Medium | UI behavior only exists in prototype interactions or undocumented variants. | Version editable source, token, string, state, content and viewport specs in the repository; reproduce browser captures and paths without Figma. | Design/architecture |
| R-10 | Third-party content or media lacks commercial rights. | Medium / High | Missing source, attribution, consent, license scope or withdrawal terms. | Rights register and asset-level gate; use originals/cleared materials; unknown license means exclude. | Content/release |
| R-11 | Learner sample or beta recruitment unavailable. | Medium / High | No eligible participants scheduled by W2/W8. | Maintain invitation and consent material; treat interviews as conditional, record blocker; no agent simulation; internal only until evidence exists. | Research/product |
| R-12 | Accessibility defects reach beta because visual prototype is treated as proof. | Medium / High | Design captures show contrast/focus states but implementation lacks semantic behavior. | Separate design and implementation accessibility gates; keyboard/screen-reader manual review and issue recheck. | Accessibility QA |
| R-13 | Local-first product has weak re-engagement without push. | Medium / Medium | D7 return hypothesis misses and users say they forget. | Measure without dark patterns; add opt-in reminders only after demand/privacy review; no streak guilt or mandatory push. | Product |
| R-14 | Scope expands into CMS/accounts/native shells before loop is validated. | Medium / High | New work bypasses the charter or critical path. | Use explicit scope-change record with user evidence, dependency, cost and replacement item; defer full CMS, native, sync. | Product/engineering |

## 8. Quality evidence packet

Release record should include: pack/version hashes; schema and graph reports; per-template answer conformance vectors; temporal schedule vectors; screenshots/repro steps; accessibility sheet; progress export/import round trip; content/editor/rights statuses; sample/metrics note; S1–S4 disposition; named reviewer roles; rollback plan; known limits; and decision (`internal complete`, `public beta ready`, or `blocked` with external dependency). See [review protocol](05-review-protocol-and-log.md).

## Related documents

- [MVP charter](00-mvp-charter.md)
- [Portable architecture](01-portable-architecture.md)
- [12-week roadmap](02-12-week-roadmap.md)
- [Task backlog](03-task-backlog.md)
- [UI concepts](../design/MVP_GAME_UI_CONCEPTS.md)
