# DISC-02 — Decision-linked interview preparation

**Issue:** [#21 — DISC-02](https://github.com/benyue1978/fun-withus-bm-boleh/issues/21). **Size:** S. **Author role:** UX research preparation, agent `/root/disc02_implementer`. **Required reviewer:** independent UX research reviewer who did not author these artifacts.

**Status:** Accepted as a repository research-preparation artifact after independent recheck of fix commit `b4f866a901dfd328b05081420d102791874c6f2e`, exact packet head `f05dd5bc39b45a1d44249a8aa3d3adcf041fdf11`. The independent recheck and its limits are durably recorded below. No participants, sessions, interviews, answers or research findings are claimed. Cohort and product hypotheses remain provisional; agents are not participants.

## Outputs and boundaries

- [Decision-linked interview guide](../../docs/research/learner-interview-guide.md): 18 questions map to named participation/product/design decisions, with future recruitment, neutral concept discussion, consent, session flow and synthesis limits.
- [Privacy/data-minimization note](../../docs/research/learner-research-privacy.md): no direct identifiers, sensitive details, raw answers or recordings; limited paraphrases, removal before close, anonymization, restricted storage and fixed deletion limits.
- This evidence packet: source/output revisions, author checks and independent review handoff.

This is preparation only. It authorizes neither recruitment nor sessions. Future DISC-03 must separately execute authorized discovery or record participant availability as a blocker. The guide does not validate the cohort, language quality, visual direction, learning efficacy or cultural suitability, and does not satisfy learner UI, editor, rights or public-beta gates. No runtime, product content, dependency or migration changes are included.

## Dependency and source revisions

The canonical intake was read with `gh issue view 21 --json body,title,state,url` on 2026-12-07; it was open and named DISC-02, DISC-01 dependency, mapped questions, privacy boundaries, exact output revisions and independent research review.

| Accepted source | Exact commit | Git blob | SHA-256 |
|---|---|---|---|
| [DISC-01 brief](../../docs/research/learner-brief.md) | `9611947c54529ac3ca87545b688837b740c699e8` | `2a714b7f151a3189a3baac2927334481d7d3fbb9` | `35c9f1b5e7fd459a014e00e74e316f195a65d19ac5a4ba9cb0fb72014c9f0240` |
| [DISC-01 accepted review evidence](../DISC-01/README.md) | `2717bf5dae08ebd78ea22b1f166476cebbef4d67` | `f1ea59b6f7f26374eb4ee39c8d209e29a3feae02` | `c90456d97bdbe7b26e89a3a96acdb192b440de107281ed0c5669fda71721764d` |

The brief was independently accepted as a repository artifact; no human study evidence exists. Repository context was read at baseline `2e90fada2c8fd99d01b9af2a607e156e2d752945`: [MVP charter](../../docs/planning/00-mvp-charter.md), [architecture](../../ARCHITECTURE.md), [backlog](../../docs/planning/03-task-backlog.md), and the accepted brief. No new desk research or legal guidance is asserted.

## Original output identity

Author candidate commit: `f7fa0affe60ab74b0f2a67e29aeb1c2c4e9d76e1`. The guide and privacy note hashes bind the substantive output. The candidate packet itself had Git blob `964c8d73013f00dbbf78965a1de15f40ea5b7c7e` and SHA-256 `4828ee8d0f2cb87795d11f3219e034bbf2a5bd88238624e3450da140ebfdb91d`. This later identity-record update leaves both substantive outputs unchanged; identify the updated packet by its containing commit to avoid a self-referential hash.

| File | Git blob | SHA-256 |
|---|---|---|
| `docs/research/learner-interview-guide.md` | `7e73ac144fef974c23e5a63afa0d0549589282da` | `8e12c48a803507c492aed54d5330b0f2fa36ed300b6c9a737d7f9e4a1d11bfb1` |
| `docs/research/learner-research-privacy.md` | `a6f07d57a5195c803289d7055d0346287b307fd3` | `01ec2780c46d93eee2b4abc8c7ea2c6220d51bad785c925fa247b97dcd8e1404` |

## Author self-review

The author checked the question map against the brief's discovery unknowns; the concept follows current-behavior prompts; every participant question has a decision ID. The consent script and privacy note agree on no recording/raw answers, participant review and removal before close, no later retrievable identity link, seven-day temporary-note deletion and 90-day synthesis expiry. Proposed storage, research owner and separately authorized recruitment are prerequisites, not established infrastructure. Self-review is not independent approval.

| Finding | Severity | Disposition / fix reference | Recheck |
|---|---|---|---|
| DISC-02-SELF-01 — Notes without names may still identify a person through context. | S2 prevention concern, author self-review | Explicitly classify session notes as confidential, require close-of-session removal of indirect identifiers and links, and delete rather than retain unsafe observations; privacy note “Withdrawal, anonymization and retention”. | Author confirmed the guide points to the same protocol; independent preparation review is recorded below. |
| DISC-02-SELF-02 — Withdrawal after unlinking cannot target an individual's notes. | S2 prevention concern, author self-review | Explain cutoff before consent and at close, offer no-notes discussion or stopping, and obtain removal choices before unlinking; guide Q18 and privacy note. | Author checked both documents use the same boundary; independent preparation review is recorded below. |

## Author verification

- Relative Markdown-link scan across the three outputs: **PASS**, 3 files, 15 relative links, 0 broken. The scan extracts Markdown link targets, skips absolute URL schemes and fragment-only links, resolves relative paths from each source directory and fails for missing local paths. It checks local destinations, not remote availability or heading anchors.
- `git diff --check`: passed with exit 0 and no output before candidate staging; repeated after final evidence edits.
- `shasum -a 256` and `git hash-object` on guide/privacy note: results recorded above; accepted input hashes computed from `git show <commit>:<path>`.

These are structural author checks, not proof of participant comprehension, research quality, factual truth, legal compliance or independent acceptance. No runtime checks are claimed for these documentation-only outputs.

## Independent initial review — changes requested

**Reviewer role / run identity:** Independent UX research reviewer `/root/disc02_reviewer`, model `gpt-6.1-sol`. The controller supplied this initial review to the original author for fix round 1/5. The reviewer did not author the output.

**Exact reviewed candidate:** `aa31aed7d9dd58a738efd463f14a2903474ba7bb` (includes substantive candidate plus identity-record update).

| File at reviewed candidate | Git blob | SHA-256 |
|---|---|---|
| `docs/research/learner-interview-guide.md` | `7e73ac144fef974c23e5a63afa0d0549589282da` | `8e12c48a803507c492aed54d5330b0f2fa36ed300b6c9a737d7f9e4a1d11bfb1` |
| `docs/research/learner-research-privacy.md` | `a6f07d57a5195c803289d7055d0346287b307fd3` | `01ec2780c46d93eee2b4abc8c7ea2c6220d51bad785c925fa247b97dcd8e1404` |
| `artifacts/DISC-02/README.md` | `65fd1dd5178469f731f5c70be731ae5c6e50b08e` | `860d95b601e2cec65c714c812b18e4bc5da6eef8ee404263574ee112490a9905` |

**Initial verdict:** Changes required; the three Important findings below prevent acceptance. Review findings are attributed to the independent reviewer. Author checks and proposed dispositions are separate and do not close them.

| Finding and reviewer evidence at candidate | Severity | Author disposition / fix reference | Independent recheck |
|---|---|---|---|
| DISC-02-REV-01 — Retention exception contradicts participant consent. Guide line 59 promises synthesis is kept “at most 90 days”; privacy line 28 permits extension through a separately authorized retention decision without participant agreement or disclosure in consent. | Important | Fix round 1 removes the extension, makes 90-day synthesis/all-copy deletion unconditional, and aligns the consent script. See privacy “Withdrawal, anonymization and retention” and guide “Consent script and note discipline”. | **ADDRESSED** by independent recheck below; no new findings. |
| DISC-02-REV-02 — Repository handoff conflicts with deletion of synthesis copies. Privacy line 35 permits anonymous aggregate synthesis to enter the public repository, while line 28 requires deleting synthesis/copies within 90 days; Git history and clones prevent that promise. | Important | Fix round 1 keeps participant-derived notes and synthesis in a prerequisite restricted temporary workspace outside Git. Public handoff permits only protocol documentation and non-identifying product/design decision changes, without participant evidence or records. Consent and guide handoff now match. | **ADDRESSED** by independent recheck below; no new findings. |
| DISC-02-REV-03 — Durable independent acceptance evidence remains pending. Packet lines 52–62 contain placeholders for reviewer, exact revision/hashes, findings/dispositions/recheck/verdict. | Important | Fix round 1 persists the initial review identity, candidate revision/hashes, all findings and proposed dispositions in this packet. The subsequent independent recheck is recorded below. | **ADDRESSED** by independent recheck below; no new findings. |

## Fix round 1 output identity and author verification

Fix round 1 candidate commit: `b4f866a901dfd328b05081420d102791874c6f2e`. The subsequent identity-record update changes this packet only; guide/privacy hashes below remain unchanged. Guide/privacy identities below were computed by the author, not the independent reviewer.

| Fixed file | Git blob | SHA-256 |
|---|---|---|
| `docs/research/learner-interview-guide.md` | `c582c9aa8901dc594647ceac8fa0404b9f730c39` | `2c6882bb9ddb6cfcb8004129082d9a12a713f071532ce3393130973ee2dcfb37` |
| `docs/research/learner-research-privacy.md` | `78613c37381cbe11b0f831f1585ebe0582b08b25` | `249b2c469610c3d5825e10257011fe118b2997f2571e69515fd9108ecdcf16f5` |

Author self-review confirms that the retention exception is removed, consent and policy both require unconditional deletion, temporary synthesis cannot enter Git, and durable decision records cannot contain participant evidence. No storage infrastructure, sessions or participants are claimed. Independent review remains distinct from this author assessment.

Author verification for this round: the three-file relative Markdown-link scan passed (3 files, 15 local links, 0 broken); `git diff --check` and `git diff --cached --check` passed with no output. Exact commands and outputs are preserved in the local Task 2 fix-round report. These checks establish structure and whitespace only and are not attributed to the reviewer.

## Independent recheck — accepted

Independent UX research reviewer `/root/disc02_reviewer` rechecked fix commit `b4f866a901dfd328b05081420d102791874c6f2e`, exact packet head `f05dd5bc39b45a1d44249a8aa3d3adcf041fdf11`, against original candidate `aa31aed7d9dd58a738efd463f14a2903474ba7bb`. DISC-02-REV-01, DISC-02-REV-02 and DISC-02-REV-03 are **ADDRESSED**. The consent and retention limit are unconditional and consistent; participant-derived material remains outside Git; durable protocol/decision-only handoff is clear; the packet records initial review, exact candidate/fix revisions, identities, hashes and dispositions. No new findings. Approval is subject to durably recording this recheck. Tests, links and hashes were not rerun/recomputed during independent recheck. Approval is limited to research-preparation artifacts; it does not authorize recruitment, establish legal compliance, validate learner findings or authorize release.

This recheck is now durably recorded in this packet, satisfying the reviewer's recording condition. The repository research-preparation artifact is accepted for the exact fix revision and packet head above. This recording update changes no guide or privacy protocol text. All broader approval limits remain in force.

## Fix round 2 author verification

Author self-review checked this transcription against the controller-supplied reviewer recheck and confirmed that acceptance applies only to the preparation artifact. The guide and privacy note are unchanged. The three-file local Markdown-link scan passed (3 files, 15 local links, 0 broken); `git diff --check` and `git diff --cached --check` passed with no output. These are author-run checks, not tests or hash recomputation by the independent reviewer.

## Independent integration review — changes requested

**Reviewer role / run identity:** Independent UX research reviewer `/root/disc02_pr_reviewer`. The reviewer did not author the guide or privacy note.

**Exact reviewed revision:** integration commit `b408db82963ca5569b635ae253c3b11a7e3f1a9c`.

**Finding:**

| Finding and evidence at reviewed revision | Severity | Disposition | Fix / independent recheck |
|---|---|---|---|
| DISC-02-REV-04 — Stale review status. The guide says independent research review is “pending”; the privacy note says the guide and packet “remain subject to independent research review”; this packet records acceptance of the guide and privacy hashes after independent recheck. | S3 | **OPEN** | Fix and independent recheck pending. |

**Checks and scope:** `git diff --check` passed with no output. Relative Markdown-link scan found 0 broken links among 15 local links in the three DISC-02 outputs; the docs index links to both documents. Hashes and Git blob IDs for the guide and privacy note match those recorded above. No other issues were found in the requested static coherence, time/consent/retention journey, process/reviewer provenance, portability/accessibility, or participant-claim/privacy checks. No files other than this evidence packet were changed for this review record.

## Integration review fix — status wording

The author corrected the two stale status statements identified in `DISC-02-REV-04`. The guide and privacy note now say the repository preparation artifacts were independently reviewed and accepted, while still stating that no recruitment or study is authorized and that this is not legal or institutional approval. No research policy, participant data, or study claim changed. Historical hashes above remain bound to their original reviewed candidates.

| Current status-corrected output | Git blob | SHA-256 |
|---|---|---|
| `docs/research/learner-interview-guide.md` | `755f9dd77990ee9df0c3f77b7cf78e02c740db9e` | `03865171711dfb811cdd9da4de43b34ece966cc742c4c6a69a9f0ce315883ebc` |
| `docs/research/learner-research-privacy.md` | `39913148ee4956a13fc3f71b3b08e9545881eedf` | `bb49914878821bd6195e96600a3e04edf45b16e19e0ba03368e5c0014969d14e` |

Author verification at fix preparation: `git diff --check` passed. Relative Markdown links in the changed documents still targeted the same local files; the source-aware review recheck was pending at that time. The reviewer's subsequent result is recorded below.

## Independent integration review recheck — accepted

Independent UX research reviewer `/root/disc02_pr_reviewer` rechecked exact fix commit `df48fd1228b7420c6cb51723d1d1bd41f307a6a5`. **DISC-02-REV-04 is ADDRESSED.** The guide and privacy note state that the preparation artifacts were independently reviewed and accepted, while retaining the limits that no recruitment or study is authorized and that the protocol is not legal or institutional approval. No new contradictions, unsupported claims or other findings were identified. The original finding and its **OPEN** disposition above describe the initial review at `b408db82963ca5569b635ae253c3b11a7e3f1a9c` and remain as historical evidence.

The reviewer recomputed the current output identities; they match the values recorded above:

| Rechecked output at `df48fd1228b7420c6cb51723d1d1bd41f307a6a5` | Git blob | SHA-256 |
|---|---|---|
| `docs/research/learner-interview-guide.md` | `755f9dd77990ee9df0c3f77b7cf78e02c740db9e` | `03865171711dfb811cdd9da4de43b34ece966cc742c4c6a69a9f0ce315883ebc` |
| `docs/research/learner-research-privacy.md` | `39913148ee4956a13fc3f71b3b08e9545881eedf` | `bb49914878821bd6195e96600a3e04edf45b16e19e0ba03368e5c0014969d14e` |

Reviewer verification: `git diff --check` passed with no output. Relative Markdown link scan over the evidence packet, guide, privacy note and docs index checked 46 local links; 0 were broken. No files outside the requested review scope were changed by the reviewer.
