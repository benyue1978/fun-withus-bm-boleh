# Reviewer checklists

Version: 1.0.0

For each item record the artifact path, entity ID or locator, observation and result. Mark unresolved items explicitly and link findings. A lens passes only when its required checks have supporting evidence.

## language-source-evidence

- Compare intended meaning and conversational context with cited evidence. Separate lexical meaning from pragmatic use.
- Check register and region against evidence. Record unspecified or contested usage and request qualified review where needed.
- Resolve citation IDs to direct source locators, access dates and claim mappings. Check attribution, permitted uses and rights status without inferring permission from public access.
- Check hints and feedback for unsupported claims and workflow language. Preserve uncertainty and source limits.

## static-graph-answer-integrity

- Trace edition, puzzle, step, target, source, evidence and rights links. Check stable IDs, uniqueness, ownership and ordering.
- Check template/version and typed response identities against the evaluator. Resolve every answer and feedback reference; inspect conflicting decisions and unverified routes.
- Check Spark text, highlight offsets/checksums and target links where included. Distinguish synthetic scaffold from authored material.
- Verify schema and projection structure and inspect allowlisted learner fields for internal metadata or answer leakage.

## temporal-release-review-state

- Check edition date, timezone, local release boundary and content version pins against the accepted calendar contract.
- Check review prompt origin, due timing and immutable version references, including revised or withdrawn content.
- Inspect boundary equality, delayed completion and catch-up ordering. Record synthetic assumptions and missing runtime evidence.
- Ensure editorial state and candidate eligibility remain internal and cannot imply public release.

## learner-journey-transfer-recovery

- Check that the transfer prompt uses a new context for the same target and has its own supported answer contract.
- Walk hint levels, wrong and correct responses, feedback references and retry paths. Identify unsupported answers.
- Inspect save and revisit links, catch-up behavior, offline recovery and version continuity against accepted contracts.
- Record journey suitability as a contract assessment. Real learner validation remains separate.

## process-portable-handoff

- Verify bounded batch inputs and outputs, source Issue, artifact paths, content hash and content version.
- Verify exact dependency paths, revisions and hashes, including schema and both skill revisions. Confirm author and reviewer are distinct actors.
- Reproduce the handoff from repository artifacts using recorded commands and results. Check portable JSON or Markdown and explicit source and rights limits.
- Check finding severity, disposition, fix reference and independent recheck ownership. Preserve the history and identify the next reviewer for unresolved items.
