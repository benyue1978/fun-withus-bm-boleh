import { prepareRightsHistory } from '../scripts/rights-provenance.mjs';
import { langFixDraft } from '../scripts/export-lang-fix-01.mjs';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import process from 'node:process';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { buildFingerprint } from '../scripts/public-release.mjs';
import { planReadingGlosses, readingGlossEvidenceHash } from '../scripts/reading-glosses.mjs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { REQUIRED_LENSES } from '../tools/content-release/public-v1.3-gate.mjs';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export function writeSyntheticPublicAuthorization(tmp, { observed = true, langFixed = false } = {}) {
    const skillPath = 'skills/bm-boleh-malay-editor/SKILL.md';
    mkdirSync(path.dirname(path.join(tmp, skillPath)), { recursive: true });
    writeFileSync(path.join(tmp, skillPath), readFileSync(new URL('../' + skillPath, import.meta.url)));
    const put = (name, value) => {
      const bytes = Buffer.from(JSON.stringify(value) + '\n');
      mkdirSync(path.dirname(path.join(tmp, name)), { recursive: true });
      writeFileSync(path.join(tmp, name), bytes);
      return hash(bytes);
    };
    const registryPath = 'content/rights-lineages.json';
    writeFileSync(path.join(tmp, registryPath), readFileSync(path.join(process.cwd(), registryPath)));
    const draft = langFixed ? langFixDraft(process.cwd()) : null;
    const { pack } = draft ?? createPublicSchemaFixture();
    for (const r of pack.rightsRecords.filter(() => !langFixed)) {
      r.status = 'eligible'; r.permittedUses = ['learner-projection']; r.licenseOrConsent = 'synthetic only';
    }
    // Synthetic word-template forms must be explicitly present on their targets.
    for (const puzzle of pack.puzzleInstances.filter(p => !langFixed && ['edition-02', 'edition-06'].includes(p.editionId))) {
      for (const step of puzzle.steps) {
        const target = pack.targets.find(t => t.id === step.targetId);
        target.forms = [...new Set([...target.forms, step.interaction.forms[0].text])];
      }
    }
    const beforeRights = globalThis.structuredClone(pack);
    if (!langFixed) {
      const baselinePath = 'synthetic/baseline.json';
      const baselineSha256 = put(baselinePath, beforeRights);
      put(registryPath, { formatVersion: 1, lineages: [{ workflow: 'synthetic-rights-revision',
        packId: beforeRights.packId, candidateVersion: beforeRights.packVersion, sourceRevision: 'a'.repeat(40), sourceChecksum: packContentChecksum(beforeRights),
        baselineArtifact: { path: baselinePath, sha256: baselineSha256, contentChecksum: packContentChecksum(beforeRights) } }] });
    }
    for (const r of pack.rightsRecords) r.permittedUses = [...new Set([...r.permittedUses, 'public-distribution'])];
    const evidencePath = 'tests/fixtures/synthetic-rights-grant.json';
    const evidenceBytes = readFileSync(path.join(process.cwd(), evidencePath));
    mkdirSync(path.dirname(path.join(tmp, evidencePath)), { recursive: true });
    writeFileSync(path.join(tmp, evidencePath), evidenceBytes);
    const reviewRecords = (kind, originals, updated) => originals.map(r => ({
      kind, id: r.id, beforeSha256: canonicalChecksum(r), afterSha256: canonicalChecksum(updated.find(n => n.id === r.id)),
      decision: 'approved', evidenceReference: evidencePath, evidenceSha256: hash(evidenceBytes),
    }));
    const rightsReview = { formatVersion: 1, sourceChecksum: packContentChecksum(beforeRights),
      intendedUse: 'public-distribution', reviewer: { id: 'synthetic-rights-reviewer', role: 'rights-reviewer',
        qualification: 'agent-rights-reviewer' }, records: [
        ...reviewRecords('rightsRecord', beforeRights.rightsRecords, pack.rightsRecords),
        ...reviewRecords('sourceRecord', beforeRights.sources, pack.sources),
      ] };
    put('synthetic/rights-review.json', rightsReview);
    const groups = [['target', pack.targets], ['linguisticRecord', pack.linguisticRecords],
      ['spark', pack.sparks], ['reviewPrompt', pack.reviewPrompts],
      ['step', pack.puzzleInstances.flatMap(p => p.steps)],
      ['answerVariant', pack.puzzleInstances.flatMap(p => p.steps.flatMap(s => s.answerVariants))]];
    for (const [subjectType, subjects] of groups) for (const subject of subjects) {
      const id = subject.id + '-synthetic-review';
      pack.editorialReviews.push({ id, subjectType, subjectId: subject.id, locale: 'ms-MY',
        reviewerQualification: 'synthetic-agent-only', decision: 'approve', date: null, notes: 'Synthetic only.' });
    }
    const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
      puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
    for (const v of pack.contentVersions) v.checksum = v.entityType === 'pack' ? packContentChecksum(pack)
      : canonicalChecksum(entities[v.entityType].find(e => e.id === v.entityId));
    const contentPath = 'synthetic/content.json';
    const contentSha256 = put(contentPath, pack);
    const history = prepareRightsHistory(beforeRights, pack, rightsReview, file => readFileSync(path.join(tmp, file)), langFixed ? 'LANG-FIX-01' : 'synthetic-rights-revision');
    history.contentSha256 = contentSha256;
    const provenance = { path: 'synthetic/rights-history.json', sha256: put('synthetic/rights-history.json', history) };
    const creditsSha256 = put('src/assets/credits/public-credits.json', {
      packId: pack.packId, packVersion: pack.packVersion, contentChecksum: packContentChecksum(pack),
      entries: pack.sources.flatMap(s => s.rightsRecordIds.map(id => {
        const r = pack.rightsRecords.find(right => right.id === id);
        return { title: s.title, creator: s.creatorAttribution, publisher: s.publisher ?? s.creatorAttribution,
          license: r.licenseOrConsent, attribution: r.attribution, sourceUrl: s.canonicalUrl,
          licenseUrl: /^https:\/\//.test(r.licenseOrConsent) ? r.licenseOrConsent : null,
          sourceIds: [s.id], rightsRecordId: r.id, scopeNotice: s.usageMode, permittedUses: r.permittedUses };
      })), formatChanges: [],
    });
    const schema = 'content/schema/content.schema.v1.3.0.json';
    const author = 'skills/bm-boleh-content-author/SKILL.md';
    const reviewer = 'skills/bm-boleh-content-review/SKILL.md';
    const dep = 'docs/architecture/content-entity-graph.md';
    const revision = 'a'.repeat(40);
    const pin = p => ({ path: p, sha256: hash(readFileSync(path.join(tmp, p))), revision });
    const sourceIssue = 'https://github.com/example/synthetic/issues/1';
    const report = { reportVersion: '1.0.0', sourceIssue, reviewIssue: sourceIssue, scope: 'Synthetic only',
      content: { path: contentPath, sha256: contentSha256, schemaVersion: '1.3.0', contentVersion: pack.contentVersions.find(v => v.entityType === 'pack').id },
      author: { actorId: 'synthetic-author', roleId: 'author', runId: 'synthetic' },
      reviewer: { actorId: 'synthetic-reviewer', roleId: 'reviewer', runId: 'synthetic' },
      schema: pin(schema), authorSkill: { path: author, sha256: pin(author).sha256, version: '1.0.0' },
      reviewerSkill: { path: reviewer, sha256: pin(reviewer).sha256, version: '1.0.0' }, dependencies: [pin(dep)],
      artifactPaths: [contentPath, dep], lenses: REQUIRED_LENSES.map(lensId => ({
        lensId, result: 'pass', evidence: ['Synthetic only'], findingIds: [] })),
      findings: [], verdict: 'pass', nextOwner: 'synthetic', limits: ['Synthetic only'] };
    const revisions = { [schema]: revision, [dep]: revision };
    let observedHandoff;
    if (observed) {
      report.reportVersion = '2.0.0';
      report.author = { actorId: 'synthetic-author', roleId: 'content-author', runId: null, runIdAvailability: 'unavailable' };
      report.reviewer = { actorId: 'synthetic-reviewer', roleId: 'content-review', runId: null, runIdAvailability: 'unavailable' };
      const reportSha256 = hash(JSON.stringify(report));
      observedHandoff = { reportSha256 };
      for (const kind of ['author', 'reviewer']) {
        const actor = report[kind];
        const pinRecord = (file, value) => {
          revisions[file] = revision;
          return { path: file, sha256: put(file, value), revision };
        };
        const evidence = pinRecord('synthetic/' + kind + '-evidence.json', {
          formatVersion: 1, kind, actorId: actor.actorId, roleId: actor.roleId,
          sourceIssue, contentSha256, reportSha256, description: 'Synthetic dispatch only',
          ...(kind === 'reviewer' ? { verdict: report.verdict, lenses: report.lenses.map(l => l.lensId), findings: [] } : {})
        });
        const artifact = pinRecord('synthetic/' + kind + '-artifact.json', {
          formatVersion: 1, kind, actorId: actor.actorId, roleId: actor.roleId,
          sourceIssue, contentSha256, reportSha256, evidence,
        });
        observedHandoff[kind] = pinRecord('synthetic/' + kind + '-trace.json', {
          formatVersion: 1, kind, actorId: actor.actorId, roleId: actor.roleId,
          sourceIssue, contentSha256, reportSha256, artifact, runId: null,
          runIdAvailability: 'unavailable', observedBy: 'synthetic-coordinator', observation: 'Synthetic dispatch only',
        });
      }
    }
    const reportPath = 'synthetic/report.json', bindingsPath = 'synthetic/bindings.json';
    const reportSha256 = put(reportPath, report);
    const bindingsSha256 = put(bindingsPath, { sourceIssue, revisions, ...(observed ? { observedHandoff } : {}) });
    const projection = projectLearnerPack(pack);
    const descriptors = langFixed ? draft.wordChallenges.map(d => ({ ...d, pack: { ...d.pack,
      checksum: projection.contentVersionRef.checksum } })) : ['edition-02', 'edition-06'].map((id, index) => {
      const puzzle = projection.puzzles.find(p => p.editionId === id);
      return { kind: index ? 'reduplication' : 'root-affix', pack: {
        schemaVersion: projection.schemaVersion, packId: projection.packId,
        packVersion: projection.packVersion, checksum: projection.contentVersionRef.checksum },
        editionId: id, puzzleId: puzzle.id, internalNote: 'never ship',
        targets: puzzle.steps.map(step => ({ stepId: step.id, targetId: step.targetId,
          form: step.interaction.forms[0].text, internalNote: 'never ship' })) };
    });
    put('content/runtime-word-challenges.json', descriptors);
    const morphology = langFixed ? globalThis.structuredClone(draft.morphology) : JSON.parse(readFileSync(path.join(tmp, 'content/morphology-practice.v1.json')));
    morphology.packChecksum = projection.contentVersionRef.checksum;
    if (!langFixed) morphology.lessons = descriptors.map(descriptor => ({
      ...morphology.lessons.find(lesson => lesson.kind === descriptor.kind),
      editionId: descriptor.editionId,
    }));
    const morphologySha256 = put('content/morphology-practice.v1.json', morphology);
    const supportPath = 'content/learner-copy/lesson-support.v1.json';
    const support = JSON.parse(readFileSync(path.join(tmp, supportPath)));
    support.packId = pack.packId;
    support.packVersion = pack.packVersion;
    support.contentChecksum = packContentChecksum(pack);
    const firstPuzzle = pack.puzzleInstances.find(puzzle => puzzle.id === pack.editions[0].puzzleInstanceId);
    support.scaffolds = Object.fromEntries(firstPuzzle.steps.map(step => [step.id, {
      clue: 'Synthetic approved scaffold clue.', form: 'helo', formLocale: 'ms-MY', meaning: 'hello', meaningLocale: 'en', words: 1,
    }]));
    const scaffoldSha256 = put(supportPath, support);
    const glossManifest = planReadingGlosses(pack, projection, projection.contentVersionRef.checksum);
    const glossPaths = ['artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json', 'artifacts/FB-02/review-decisions-02.json'];
    const syntheticDecisions = glossManifest.stories.flatMap(story => story.spans.map(span => ({
      id: span.id, bodyChecksum: story.bodyChecksum, spanSha256: hash(JSON.stringify(span)),
      decision: 'accept', rationale: 'Synthetic test only', reviewerRole: 'synthetic', sourceRevision: 'a'.repeat(40),
    })));
    put(glossPaths[0], glossManifest);
    put(glossPaths[1], syntheticDecisions);
    put(glossPaths[2], []);
    const glossSha256 = readingGlossEvidenceHash(glossPaths.map(file => readFileSync(path.join(tmp, file))));
    const dialogue = langFixed ? globalThis.structuredClone(draft.dialogue) : JSON.parse(readFileSync(path.join(tmp, 'content/dialogue-practice.v1.json')));
    dialogue.packChecksum = projection.contentVersionRef.checksum;
    const dialogueSha256 = put('content/dialogue-practice.v1.json', dialogue);
    const subject = { contentPath, contentSha256, reportPath, reportSha256, bindingsPath, bindingsSha256,
      buildSha256: buildFingerprint(tmp) };
    const subjectSha256 = hash(JSON.stringify([contentPath, contentSha256, reportPath, reportSha256,
      bindingsPath, bindingsSha256, subject.buildSha256]));
    const evidence = {};
    for (const kind of ['editorial', 'rights', 'pilot', 'privacy', 'qa', 'rollback', 'morphology-editorial', 'morphology-rights', 'dialogue-editorial', 'dialogue-rights', 'scaffold-editorial', 'scaffold-rights', 'reading-gloss-editorial', 'reading-gloss-rights']) {
      const file = 'synthetic/' + kind + '.json';
      const ids = kind === 'editorial' ? pack.editions.map(e => e.id)
        : kind === 'morphology-editorial' ? morphology.lessons.map(e => e.editionId)
        : kind === 'dialogue-editorial' ? dialogue.lessons.map(e => e.editionId)
        : kind === 'reading-gloss-editorial' ? glossManifest.stories.flatMap(story => story.spans.map(span => span.id))
        : kind === 'scaffold-editorial' ? Object.keys(support.scaffolds) : [];
      const agentReview = kind === 'editorial' || kind.endsWith('-editorial') ? (() => {
        const reviewPath = 'synthetic/agent-review-' + kind + '.json';
        const skillSha256 = hash(readFileSync(path.join(tmp, 'skills/bm-boleh-malay-editor/SKILL.md')));
        return { path: reviewPath, sha256: put(reviewPath, { formatVersion: 1, kind, subjectSha256,
          skillSha256, decision: 'accepted', authorId: 'synthetic-author', reviewerId: 'synthetic-reviewer',
          total: ids.length, reviewed: ids.length, blockingFindings: 0,
          decisions: ids.map(id => ({ id, decision: 'accepted', blockingFindings: 0 })) }) };
      })() : undefined;
      evidence[kind] = { path: file, sha256: put(file, { formatVersion: 1, kind, subjectSha256,
        decision: 'approved', authority: 'synthetic', contentSha256: kind.startsWith('reading-gloss-') ? glossSha256 : kind.startsWith('scaffold-') ? scaffoldSha256 : kind.startsWith('dialogue-') ? dialogueSha256 : morphologySha256, qualification: 'agent-malay-editor', agentReview,
        scope: 'public-distribution', provenanceSha256: provenance.sha256, creditsSha256, rollbackTarget: 'synthetic' }) };
    }
    const authorization = { formatVersion: 1, decision: 'approved', authority: 'synthetic',
      releaseId: 'synthetic', subject, evidence, provenance };
    put('synthetic/authorization.json', authorization);
    put('content/public-release.json', { formatVersion: 1, authorization: 'synthetic/authorization.json' });
}
