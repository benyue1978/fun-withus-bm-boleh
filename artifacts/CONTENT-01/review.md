# CONTENT-01 independent review

Reviewed source revision `237af64ad2f34a1602db09957fa372833149ef6a`, pack SHA-256 `bc95e7514ad1d1aac6cb8cdf5dc99c7143823a1fb146370f13a895353131754e`. Issue #226, bounded L01–L07. Author /root/story_discovery_author, reviewer /root/game_synthesis_author, roles content-author and content-review respectively. Run IDs were not exposed to this reviewer. This is an independent agent assessment, with no qualified Malay-editor approval.

## Five lenses

- Language and source evidence — reviewed all 56 proposed targets and 112 models against their contexts and the 56 pinned TALPCo locators. Occurrence is evidence for the matched text only. The corpus and translations do not establish all proposed meanings, register, regional distribution or naturalness. Attribution and the CC BY 4.0 text scope are recorded, with audio excluded. Findings C01–C03 remain open until corrected or supported.
- Static graph and answers — inspected seven Sparks, highlight and target links, typed answers and feedback. Bounded schema and graph, coverage and clean projection checks pass. Original answer display order exposes positional cues and original morphology declarations include unrelated forms. Findings C04–C05.
- Temporal and review state — inspected seven edition bindings, local dates and timezone, versioned review prompts and source links. Structural checks pass for the bounded sample. This does not establish live clock, catch-up, withdrawal or full 60-edition release behavior. Editorial states remain outside the learner projection.
- Learner journey and transfer — inspected two distinct contexts per target, models and hint/feedback routing, and the version-bound save/revisit structure. The sample has no independent learner validation. Model and prompt defects and position cues prevent candidate acceptance. Browser/offline recovery behavior is covered by separate runtime tests and is not established by this content-only review.
- Process and portable handoff — inspected #226 snapshot, input/output paths and hashes, dependency pins at `77a375061e99d040ee86dd55693f2aab068c6c71`, author and reviewer skill/schema pins, build script and source verifier. The author explicitly records unavailable run ID and pending review. No reviewed batch envelope or public eligibility is asserted. A coordinator must supply genuine run evidence where required; do not invent IDs. A changed pack requires a fresh hash-bound recheck.

## Findings

| ID | Severity | Evidence and required disposition |
| --- | --- | --- |
| C01 | S2 | `source-locators.json` L01 greeting variants use sentence 1694 (Selamat pagi) for other greetings; L04-T08 uses 1513 (Lampu sudah dipadamkan) for sudah tentu; L05-T03 uses 3559 for sekali in annual frequency. Exact form or component occurrence cannot establish the intended pragmatic or morphological claim. Author to provide claim-appropriate evidence or retain explicit blocking uncertainty for proposed uses, including register and region. Open. |
| C02 | S2 | `transfer-models.json` L01-T07 reverses the intended agency with “beg awak terkena saya”; L02-T04 does not supply the requested name, and L02-T05 and L05-T03 need natural phrasing review. Author to correct models and recheck both contexts against the prompts. Open. |
| C03 | S2 | L06 plural repetition and L05 affix interpretations exceed the source-specific evidence. Repeated forms are not universally interchangeable with plurals. Dedicated supported examples or explicit exclusion from morphology routing are required. Open. |
| C04 | S2 | Original builder places accepted choice first and aligns matching pairs by index throughout. Vary display positions while preserving response identities. Open. |
| C05 | S2 | Original `word-challenges.json` binds every L05/L06 step to morphology, including `apa`, `lagi`, `ini`, and `itu`. Restrict to supported dedicated steps or withdraw declarations. Open. |

Next owner is /root/story_discovery_author. Recheck changed outputs and all affected lenses against their new hashes. This report records findings on the original revision, preserving the initial review history. No internal candidate or public release is approved. Qualified Malay review, independent rights clearance and real learner validation remain separate gates.

## Verification

The pinned source file was checked with `node scripts/verify-content-01-source.mjs /tmp/talpco-data_zsm.txt` during review. The bounded checker and ESLint on the three content scripts passed. The author fix and independent recheck are recorded separately below when available.
