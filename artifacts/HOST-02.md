# HOST-02 public static candidate

Issue [#257](https://github.com/benyue1978/fun-withus-bm-boleh/issues/257) adds an opt-in `BM_PACK_MODE=public-v1 pnpm build` path. The checked-in public configuration has no authorization. This command currently fails closed. The ordinary build retains the internal candidate behavior and its Vercel Production guard. Vercel Production rejects even an approved public candidate pending a separate launch authorization. No deployment or launch is authorized. Automatic Git deployments remain disabled.

## Authorization contract

`content/public-release.json` selects a repository-relative authorization file only after a separate release decision. Version 1 authorization requires `decision: approved`, a nonempty authority and release ID, a subject and six evidence pins. Subject fields are `contentPath`, `contentSha256`, `reportPath`, `reportSha256`, `bindingsPath`, `bindingsSha256`, and `buildSha256`. The report and bindings use the existing v1.3 internal release gate. Its content must match the public subject. The build fingerprint hashes sorted working-file paths and SHA-256 hashes for the selected build inputs in `scripts/public-release.mjs`. It includes tracked and nonignored untracked inputs. The public build ID derives from this fingerprint. Run in a clean checkout with the pinned Node and pnpm versions.

Evidence pins contain `path` and `sha256` for editorial, rights, pilot, privacy, qa and rollback. Each JSON record requires formatVersion 1, matching kind, subjectSha256, decision approved and a nonempty authority. Editorial additionally requires qualification qualified-malay-editor, rights requires scope public-distribution, and rollback requires rollbackTarget. The subject hash is SHA-256 of the UTF-8 JSON array of the seven subject fields in the order listed above. The authorization is an explicit release decision and binds the evidence hashes. Changes to code, content, report or bindings require fresh evidence and authorization.

These records are assertions. The gate cannot authenticate authorities, establish qualifications, inspect private pilot data, establish legal rights, or validate the truth of QA and privacy findings. Independent release/security review and verified source decisions are required before committing an authorization. Keep private evidence out of the repository and client; use sanitized decision records with references to controlled evidence. Git revisions in internal bindings are recorded assertions. No real approvals are supplied here.

## Build and rollback

Run `node --test tests/public-release.test.mjs` for synthetic envelope and failure tests. Run the standard repository checks and build in a clean checkout. The test envelope alone does not exercise a successful full public content build. The public gate also requires the existing structural and integrity checks to pass. No public content is currently available through this path.

For a separately authorized deployment, configure the host to run the explicit public command with the pinned toolchain and publish dist. Verify the deployed revision, manifest and asset hashes, bounded learner routes, missing-path 404s, cache headers, service-worker update and offline recovery against the approved candidate. HOST-01 describes local routing checks; hosted behavior remains unverified. Keep automatic deployments disabled. Roll back only to the independently approved rollback target, verify the same checks and record the decision. If no approved target exists, disable serving the candidate and escalate to the release owner.

## Review findings

The independent review identified two S2 findings. The fix adds the full synthetic build and mutation test and rejects Vercel Production unconditionally. Independent recheck is pending.
