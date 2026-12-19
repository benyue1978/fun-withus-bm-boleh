# BM Boleh · Real-person validation runbook

This is the operator entry point for [#229](https://github.com/benyue1978/fun-withus-bm-boleh/issues/229), [#230](https://github.com/benyue1978/fun-withus-bm-boleh/issues/230) and [#231](https://github.com/benyue1978/fun-withus-bm-boleh/issues/231). The local candidate is [1.3.4](../../artifacts/LANG-FIX-04-BUILD/candidate/manifest.json). Review the [successor prompt handoff](../../artifacts/EDIT-CLARITY-04/handoff.json) and [successor scaffold handoff](../../artifacts/EDIT-SCAFFOLD-04/handoff.json) alongside the historical editorial packets. No participant has been recruited, no study approved, and no public launch is authorized by this kit.

## What people must validate

| Reviewer | Task | Evidence and decision |
|---|---|---|
| Qualified Malaysian Malay editor | Review the nine [language packets](../../artifacts/EDIT-CANDIDATE-133/README.md), including all 60 lessons, examples, variants, register, cultural context, stories and 522 gloss occurrences. Check source claims against the actual cited passages. | Record a decision, rationale, qualification reference, item/content/reference hashes and date for each language and cultural item. Route fixes to a different qualified recheck. Keep credentials restricted. |
| Rights owner | Check every source and original item for the intended public territory and use, including source-specific attribution, adaptations and third-party material. Examine empty or inherited references explicitly. | Record per-item rights scope, evidence and decision. Internal-use eligibility and agent review do not grant public rights. Unresolved items block release. |
| Target learners | Try the first lesson, story, save and review without coaching; use the app over time and attempt delayed transfer. Include keyboard, low-vision and screen-reader users where available. | Record only consented, minimized observations and coverage in approved restricted storage. Measure independently completed tasks, activation, return and delayed transfer. |
| Accessibility reviewer | On real devices with the participant's own assistive technology, check navigation, names, focus, announcements, zoom, offline recovery and export/import. | Record device/AT versions, task outcomes, severity, fix and retest in the approved channel. [Native AX evidence](../../artifacts/QA-NATIVE-AX-05/README.md) covers only a selected path. |

## Before inviting anyone

1. Designate a study owner, privacy reviewer, qualified editor, rights owner and quality reviewer. Confirm their availability and authority. Freeze the candidate manifest, build, task/scoring versions, consent text, eligibility, exclusion and missing-data rules, retention/deletion deadline, support and withdrawal channels, and restricted storage access. Record approvals outside Git. No collection until the owner and privacy reviewer approve.
2. Resolve the [pilot decision packet](../../artifacts/PILOT-PREP-02/README.md) with the owner. #231 asks for at least 30 real learners and a 30-day observation window. The protocol has a 14-day primary beta and separately consented extension through day 30. Report actual extension coverage and attrition; never count agents or assume everyone consented. If coverage is insufficient, record the gate as unverified and ask the owner to decide further recruitment.
   The v1 extension ends at midnight after consent day 30. The metric's day 30 is the activation date plus 30 days and requires that entire day to be observed. Use the separately reviewed [v2 option](day30-consent-option.md) only after explicit protocol and privacy approval, or leave day-30 return unavailable. Never extend v1 collection silently.
3. Use the [session script](validation-session-guide.md) for a consistent, accessible first session. Offer the full learning experience without research participation. Explain local progress versus the separate research log, what is collected, the recipient, deletion limits and how to withdraw. Do not record audio, video, raw answers, contact details or diagnoses.
4. Prepare one isolated browser profile per participant, on their device or a supervised local machine. Keep the same profile and local origin/port across visits. Confirm storage and offline readiness before the first session. Do not clear a participant's profile between visits. The local server is loopback-only. Remote unsupervised access needs a separately authorized hosting and privacy arrangement.

## Local environment

Run from the repository root with Node 24.21.0 and pnpm 12.9.1.

```sh
pnpm install --frozen-lockfile
node scripts/serve-validation.mjs --port 4173
```

Open `http://127.0.0.1:4173/learn`. This uninstrumented mode is suitable for a supervised usability walkthrough after the appropriate consent process. It does not collect research events. Stop with Ctrl-C. A temporary production build is served locally and removed on exit. The local candidate is internal and is not approved for public distribution.

After the owner has approved the study and privacy plan, prepare the approved plan in restricted storage outside this repository. The file must contain exactly the fields below. Replace every bracketed value with the approved information. This example is deliberately unusable until approval. The manifest hash must match `content/local-assembled-candidate.json`.

```json
{
  "approvalReference": "[restricted approval reference]",
  "candidateManifestSha256": "639401f51f1dbf4374bac5e6bdab0ce07948acfea3e9fef17396720c420d8781",
  "protocolVersion": "[approved protocol revision]",
  "consentVersion": "pilot-v1",
  "purpose": "[approved participant-facing purpose]",
  "recipient": "[approved recipient]",
  "retentionDeadline": "[future UTC ISO timestamp, e.g. YYYY-MM-DDTHH:mm:ss.000Z]",
  "supportContact": "[approved support channel]",
  "withdrawalContact": "[approved withdrawal and deletion channel]"
}
```

The example uses `pilot-v1`. Select `pilot-v2` only when the owner and privacy reviewer have approved the [activation-anchored option](day30-consent-option.md) and its exact wording. The two versions have different optional collection limits.

Keep the file restricted to the operator. Do not put credentials or participant information in it. The launcher replaces the approval reference with a SHA-256 binding in the client. Use a high-entropy opaque reference, and keep all other fields safe for local client display. Recheck the candidate hash and approval reference against the approved record. Then run

```sh
node scripts/serve-validation.mjs --port 4173 --plan /absolute/private/approved-plan.json
```

Open `http://127.0.0.1:4173/study` before the first learning visit. The app presents the approved purpose, recipient, retention and contacts. Consent is optional and separate from learning. Assign a random `study-` code with 1–48 lowercase letters, digits or hyphens. Offer the separate, unchecked extension at initial consent using the version-specific wording. The app cannot add extension consent later. If the participant returns to `/study` after a reload, the log is quarantined until they explicitly reauthorize the same code and plan. They may discard it instead. Verify the displayed text and candidate before each session. The plan file is an operator declaration, not proof of approval. Never commit it, put credentials in it, or use the local build for a public deployment. If approval is missing or expired, use the uninstrumented mode and do not collect research data.

Check service-worker readiness before testing offline. Disconnect the device, reload the same origin, resume the lesson, reconnect and check status. Test progress export/import only with a synthetic or explicitly consented test profile. Import an unsupported file and verify rejection without writes. Do not send research exports by email or to an agent. Transfer a participant's voluntarily exported research file only through the approved restricted channel.

## Prepare transfer bindings

From the repository root, run `node scripts/study-opportunities.mjs`. The output is an internal proposal for the pinned 1.3.4 candidate. It contains 448 `opportunityBindings` in the shape accepted by the reconciliation adapter, plus separate audit metadata. The audit maps each target to its baseline prompt and lesson steps and records the alternate prompt, scoring revision and runtime file hashes. The generator verifies the candidate and checks that alternate contexts differ from the lesson and baseline.

The study owner and qualified editor must review the proposed contexts, accepted variants, self-check procedure and scoring rules before freezing the actual protocol. To bind a named rubric revision, run `node scripts/study-opportunities.mjs --protocol-revision rubric-v2` with the approved non-sensitive revision ID. The default is explicitly a proposal. The generated revision binds the runtime files, protocol ID and prompt models; it does not certify scoring validity or approval. If the candidate, scoring code or protocol changes, regenerate and review the bindings. Keep the approved mapping and decision in restricted storage. Pass only the approved `opportunityBindings` array to the adapter and separately verify each participant's stage-one evidence and consent. Never put participant data in this tool or its output.

## Observation and follow-up

- At first open, time the unassisted start from the observed opening. Record start within 60 seconds, first-lesson completion, and independent success on start, answer, read, save and review. Record help, timeout or withdrawal as not independent; unobserved is missing. Ask what the learner thought the task meant without supplying the answer.
- During the primary window, observe independent return on local days 2–7 and activation within 24 hours of first open. Record the time zone and complete observation coverage. A reload is not a new session. Record a separate session only after the specified 30-minute inactivity gap.
- For delayed transfer, select a new context for the same target at least three local calendar days after a correct, unhinted first stage. Freeze accepted variants before testing. Record offered, answered, deferred, skipped and unobserved opportunities separately. Ask a qualified editor about disputed scoring. Do not retain raw responses.
- At enrollment, offer the separate optional extension. Under v1 it ends after consent day 30. Under v2 it ends after activation date + 30 only when a confirmed first-open journey activates within 24 hours, subject to retention. Otherwise the 14-day primary cutoff applies. Declining must not affect learning or the primary study. Report day-30 return only for participants whose full observation window is covered. Record withdrawals, censoring and missing data without imputing outcomes.
- After withdrawal, stop collection, delete local research data and route any shared copies to the disclosed deletion owner. At the retention deadline, export and collection are blocked, but an offline device cannot automatically delete stored records. The owner must arrange and verify local deletion and restricted-copy deletion under the approved retention plan. Never place participant records, counts, quotes or research exports in Git, Issues, PRs, CI or model tools.

## Review and decision

For new validation work, use [metrics-v2](../../tools/pilot-metrics/metrics-v2.mjs) with the reconciliation adapter. It uses the same pinned timezone rules as the learner runtime. The [historical metrics contract](../../tools/pilot-metrics/metrics.mjs) remains unchanged for the earlier decision packet.

Reconcile manually observed tasks and continuous coverage with the consented export in restricted storage using the [metrics contract](../../tools/pilot-metrics/metrics-v2.mjs) and [reconciliation adapter](../../tools/pilot-metrics/reconcile.mjs). The [synthetic test fixture](../../tests/pilot-metrics/reconcile.test.mjs) shows the ledger shape. An operator binds the parsed export digest to the approved candidate and independently verifies consent intervals, consent timezone, first-open coverage, task observations and unhinted stage-one evidence. Freeze a candidate-specific `opportunityBindings` list with unique `opportunityId`, `reviewPromptId`, `targetId` and `scoringRevision` for each eligible transfer mapping. Match stage-one evidence to the target and scoring revision. The adapter cannot establish those facts. Call `reconcileResearch(export, ledger, { candidateSha256, consentVersion, retentionDeadline, opportunityBindings })` in restricted memory, then `summarizePilot(rows)` for aggregate counts. Do not run it in CI with real records. Missing coverage cannot be inferred from a gap between events. Five core tasks must all be observed for a complete-case score. Record partial observations separately as missing for the aggregate. Freeze the denominators and report numerators, denominators and missing/censored counts. Targets are ≥80% independent core tasks, ≥70% activation, ≥25% days 2–7 return and ≥70% delayed transfer accuracy. Treat them as hypotheses until observed. Report first-start timing and day 30 separately.

Quality reviewers classify findings S1/S2/S3/S4, bind fixes to the candidate and independently recheck affected paths. S1/S2 block release. A changed candidate needs separate reporting and revalidation. Publish only non-identifying operational decisions, never participant-derived results in this repository. [Release readiness](../planning/launch-readiness.md) requires independent editorial, rights, privacy, learner, hosting/rollback and launch decisions. None is supplied by this runbook.
