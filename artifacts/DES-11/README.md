# DES-11 — Five-lens design handoff review

**Status: candidate assembled; independent final five-lens review pending.** This packet checks the accepted repository design set after DES-12. It does not authorize player-facing implementation until the independent reviewer records a final verdict and FONT-01's separate gate is accepted.

## Accepted design set and exact revisions

| Packet | Source revision | Review record revision | Merge commit | Scope |
| --- | --- | --- | --- | --- |
| DES-08 | 143e745760b3cb5d2258891f147f12ff4aee6fb9 | 449b0f1b624be0e627e212fdabe9155dc0c42142 | 0be9bf5bad96924623b5f6a9997cf64947120f1e | Seven corrected editable SVG states, browser captures and paths |
| DES-09 | 7bf9e2c28551b070fa3db38e5797eb7f1fb3f947 | 147520d99d2d8af2a0fda051859e3fa1597c15ec | ce7ca17126d6eb65bc3190b3d785be606b69af0e | Responsive variants, time states, contrast and accessibility design evidence |
| DES-10 | 7b8717141846c94a198785eb194df64590fc038d | 52d37ea367dfde0d597380d2135337ce021cc52a | 69890578493dfcafa58224132180dd5fe9f69025 | Executable five-start prototype and deterministic transition tests |

The three task reviewers passed their exact source revisions. Record-only commits added their verdicts without changing the reviewed sources. PRs #72, #86 and #89 passed required CI before merging. [source-manifest.json](source-manifest.json) pins the source paths, git blobs and SHA-256 values. It also records accepted revisions and checks all 50 indexed browser captures across the three task packets. The manifest includes the prototype entry and styles and the tools used to reproduce the captures.

The machine-readable concepts path named by Issue #11 as docs/design/UI_CONCEPTS.md and docs/design/SUBTITLE_STAGE_EXPERIENCE.md is absent in this checkout. The current substitutes are root [DESIGN.md](../../DESIGN.md), [MVP_GAME_UI_CONCEPTS.md](../../docs/design/MVP_GAME_UI_CONCEPTS.md), the journey contract and task packets. The exact present files and hashes are listed in the source manifest. No claim is made that the absent paths were reviewed.

## Five review lenses

| Lens | Evidence inspected | Finding and disposition |
| --- | --- | --- |
| Static content and relationships | DES-02 fixture, DES-08 source manifest and corrected Today/puzzle/review states, DES-09 responsive route and mission, DES-10 learner states. Stable target lex-bm-bungkus-001, edition/puzzle/step references, A/B/C order and separate Spark/Review relationships remain visible. | DES08-N1's former native-sync S2 condition was superseded by DES-12. Independent review closed it using repository evidence. DES04/05 are comparison studies only. No player UI or content pack projection is created. |
| Time, release and review | DES-08 pre-release and due states; DES-09 R18 New York due instant and Day 30/R25 backlog variant; DES-10 five-item and single-item fixtures. | Pre-release keeps the first stop unavailable until the pack-local boundary. R18 preserves the UTC instant when the profile zone changes. R25 keeps Day 30 playable with Edition 17 catch-up visible. DES09-R1/R2 S2 were corrected and independently passed. |
| Learner journey and recovery | DES-10 start/action/source/destination matrix, transition guards, seven unit tests and Chromium path captures. | Five starts, selection before check, wrong/retry/correct, hints, Spark/save, retry, catch-up, five-to-four, single-to-empty and defer are covered. Pre-release cannot reach a puzzle. Independent reviewer found no S1/S2. Save and time behavior are simulated. |
| Production and handoff process | Versioned editable SVG, HTML, CSS and JS; clean-checkout reproduction commands; source/capture indexes; immutable fixture and token references; separate task and reviewer records. | Process outputs and learner-visible content stay in separate files. Prototype controls are visibly labeled study controls outside the learner view. No content-review workflow labels, runner IDs or dispatch records are rendered in learner UI. The prototype is not a production build. |
| Portability and accessibility | Local font and rights manifest, glyph report, SVG/HTML/CSS sources, 50 browser captures, DES-09 320/390/768/1440 matrix, exact color-pair ratios, keyboard focus and reduced-motion checks. | FONT-01 records pinned OFL assets, notices and glyph coverage. Contrast calculations pass the listed pair thresholds. Responsive layouts show no horizontal overflow in the capture checks. Browser zoom and safe areas are simulated by viewport/CSS rules. No real assistive-technology session is evidenced. |

## Finding register and prior rechecks

| Finding | Severity | Owner / fix | Independent disposition and recheck |
| --- | --- | --- | --- |
| DES08-N1 — originally requested fresh native Figma sync and export | S2 | DES-12 changed the acceptance authority. Repository sources and Chromium captures were added in DES-08. | /root/eng04_finish closed under repository authority at 143e745760b3cb5d2258891f147f12ff4aee6fb9; review is recorded at 449b0f1b624be0e627e212fdabe9155dc0c42142. Native sync remains unverified and optional. |
| DES08-R3 — hint heading right edge had a 5px margin at 390px | S3 | DES-09 uses body typography for the question and wider reading margins. | /root verified the revised responsive handoff at 7bf9e2c28551b070fa3db38e5797eb7f1fb3f947, recorded at 147520d99d2d8af2a0fda051859e3fa1597c15ec. |
| DES09-R1 — Today and Day 30 lacked route and mission composition | S2 | DES-09 restored active route, mission, primary action and separate Day 30 catch-up across widths. | /root passed at 7bf9e2c28551b070fa3db38e5797eb7f1fb3f947; final record at 147520d99d2d8af2a0fda051859e3fa1597c15ec. |
| DES09-R2 — pre-release and due-review states were generic | S2 | DES-09 added unavailable route stops, due prompt, queue position, reason, disabled check and defer controls. | /root passed both S2 fixes and verified R18 time/zone at 7bf9e2c28551b070fa3db38e5797eb7f1fb3f947; final record at 147520d99d2d8af2a0fda051859e3fa1597c15ec. |
| DES10 — no S1/S2 findings | — | No fix required. | /root and /root/eng04_finish passed exact revisions 7b8717141846c94a198785eb194df64590fc038d and 0c15f9e5f468e8bd723fc9c03e300613ea0bacf5. Reviewer records are at 52d37ea367dfde0d597380d2135337ce021cc52a. |
| DES11-R1 — issue names two source paths absent from checkout | S3 | Owner /root/design_merge documented the missing paths and current root DESIGN.md, MVP_GAME_UI_CONCEPTS.md and journey contract. Coordinator owns any Issue reference follow-up. | Independent reviewer should confirm path status and substitution. Open pending DES-11 recheck. |
| DES11-R2 — source manifest omitted prototype entry, styles and reproduction tools | S2 | Owner /root/design_merge added direct hashes for DES-10 index, CSS and browser check, DES-08 generator/check/capture and DES-09 capture/contrast tools. The checker now detects changes to these files. | /root adjudicated S2 for handoff integrity. Focused independent recheck pending. |

DES04-R2 and DES05-R2 inventory findings were recorded as verified in their task packets. Their comparison studies do not choose the product direction. No learner participants were available in this evidence set. Jalan Kata remains an agent recommendation, not learner preference.

No open S1/S2 finding is recorded across DES-08–10. DES11-R2 (S2) has a proposed fix in the expanded source manifest and awaits focused independent recheck. DES11-R1 (S3) records the stale paths in the Issue #11 source list and remains open for independent confirmation. The coordinator can correct the Issue references in follow-up. The independent DES-11 reviewer must confirm this register against the exact candidate revision and append any new findings, their owners, evidence, fixes and rechecks. The author has not issued the final five-lens verdict.

## Evidence limits

- Day 08 fixture copy and answers are provisional. No qualified Malay editor approval or rights clearance for learner content is established here.
- The font assets have a pinned OFL manifest and glyph audit. This only establishes the recorded font asset evidence.
- Browser captures show proposals at stated sizes and deterministic inputs. They do not establish application runtime behavior, persistence, true device-clock behavior or a production accessibility tree.
- Keyboard focus and reduced-motion checks are browser simulations. No screen-reader or assistive-technology user session is recorded.
- No learner preference, comprehension, learning efficacy or public release decision is established.
- Content audit verifies structure and recorded evidence only. It does not independently certify semantic truth or reviewer performance.

## Reproduce and verify

From the repository root, with pinned dependencies and Playwright Chromium installed:

    python3 artifacts/DES-08/check.py
    python3 artifacts/DES-09/contrast.py
    node --test artifacts/DES-10/machine.test.js
    python3 artifacts/DES-11/check.py
    git diff --check

DES-08 and DES-09 browser captures and DES-10 prototype paths can each be regenerated using the commands in their packet READMEs. Captures were made 2026-12-15 at the named viewports with Chromium 159.0.8154.6. Renderer versions can change pixels across platforms; the indexes pin the reviewed image hashes.

## Final independent review

**Pending.** The reviewer must be independent of the design author, inspect all five lenses at the exact DES-11 candidate revision, verify the source manifest and finding dispositions, and record a scoped verdict here and in the review log. Player-facing implementation remains gated on that review and FONT-01.
