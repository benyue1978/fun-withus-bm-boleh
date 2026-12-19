# Day-30 observation · decision proposal

Status is proposed. No study authorization, recruitment, consent or collection is established here.

## Feasibility

The current v1 cutoff is midnight after consent day 30 in the consent timezone. The protocol defines day 30 as activation local date + 30, and a complete window ends at midnight on activation date + 31. Even same-day activation requires another calendar day of coverage. Activation within 24 hours can occur on a later local date. A v1 export cannot establish a fully observed day-30 window under these rules. Report the metric unavailable for this cohort unless independent, separately authorized coverage exists. Do not extend v1 consent retrospectively or treat absent events as non-return.

## Smallest proposed change

Keep the 14-day primary study unchanged. Create a new consent/protocol version for a separately optional extension described before collection. At enrollment, disclose that the extension runs through the end of activation day + 30, with the activation definition and fixed consent timezone. The extension applies only to activation within the frozen 24-hour window. Precompute a disclosed maximum cutoff from the local date of consent + 24 hours, plus 31 calendar days, capped by the approved retention deadline. Once eligible activation occurs, use the earlier of that cap and midnight at activation date + 31. Do not extend if consent is absent, withdrawn, expired or the anchor is unconfirmed. If no eligible activation occurs, stop at the primary cutoff. An earlier deadline makes the full window censored. Any later consent flow would require its own explicit design and review.

Use the runtime's existing local calendar/timezone resolution and monotonic observed clock. Persist version, consent timestamp, timezone, eligible activation and effective exclusive end. Enforce the cutoff at every write and across tabs; stop recording at withdrawal immediately. Keep export separate from collection and bound access by the disclosed retention deadline. Do not backfill prior events. The reconciler must independently derive the same bounds from frozen policy and verified anchor/coverage, reject inconsistent exports, and only count a full window when continuous authorized coverage reaches the exclusive end. A gap or incomplete export means missing/censored, even if a return was observed.

## Decisions and verification

The owner and privacy reviewer must approve the new purpose, exact dates and wording, consent UX, maximum collection and retention periods, separate optional choice, access and deletion owner, contacts, and treatment of non-activation and withdrawal. Freeze metric rules, timezone/clock handling and candidate revisions before recruitment. Confirm feasibility of the required real sample and attrition separately. Preserve prior v1 records under their original terms.

Test consent and non-consent, same-day and next-day activation, DST and local midnight, deadline truncation, interrupted withdrawal, changed plan, offline/reload and cross-tab behavior. Test reconciliation at the exclusive boundary and distinguish censored from fully observed windows. Obtain independent privacy, journey and metrics review before use. Keep all participant records in approved restricted storage and publish only non-identifying operational decisions. No production launch is authorized.
