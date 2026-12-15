import { Buffer } from 'node:buffer';
// Synthetic conformance data only. These actor and rights records are simulated.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../content-audit/audit.mjs';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
import { REQUIRED_LENSES } from './gate.mjs';

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const read = (p) => readFileSync(path.join(REPO_ROOT, p));
export const FIXTURE_REVISION = '372adfbc67c241e78afdd190afcd8e61863d5ac5';
export function makeReleaseFixture() {
  const pack = JSON.parse(read('content/schema/fixtures/v1.2.0/valid-complete-pack.json')).pack;
  for (const r of pack.rightsRecords) {
    r.status = 'eligible';
    r.permittedUses = ['learner-projection'];
    r.licenseOrConsent = 'synthetic-fixture-only';
  }
  for (const r of pack.editorialReviews) {
    r.decision = 'approve';
    r.reviewerQualification = 'synthetic-agent-only';
  }
  const reviewGroups = [
    ['target', pack.targets], ['linguisticRecord', pack.linguisticRecords], ['spark', pack.sparks],
    ['reviewPrompt', pack.reviewPrompts], ['step', pack.puzzleInstances.flatMap((p) => p.steps)],
    ['answerVariant', pack.puzzleInstances.flatMap((p) => p.steps.flatMap((s) => s.answerVariants))],
  ];
  const reviewed = new Set(pack.editorialReviews.map((r) => r.subjectType + ':' + r.subjectId));
  for (const [subjectType, subjects] of reviewGroups) for (const subject of subjects) {
    if (!reviewed.has(subjectType + ':' + subject.id)) pack.editorialReviews.push({
      id: subject.id + '-synthetic-review', subjectType, subjectId: subject.id, locale: 'ms-MY',
      reviewerQualification: 'synthetic-agent-only', decision: 'approve', date: null, notes: 'Synthetic only.',
    });
  }
  for (const spark of pack.sparks) {
    spark.body += ' ' + Array(185).fill('synthetic').join(' ');
    const checksum = hash(Buffer.from(spark.body));
    for (const ref of pack.highlightRefs.filter((r) => r.sparkId === spark.id)) ref.bodyChecksum = checksum;
  }
  const groups = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
    puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  pack.contentVersions = pack.contentVersions.map((v) => ({
    ...v, checksum: v.entityType === 'pack' ? packContentChecksum(pack)
      : canonicalChecksum(groups[v.entityType].find((e) => e.id === v.entityId)),
  }));
  const contentPath = 'artifacts/CONTENT-OPS-03/synthetic-pack.json';
  const bytes = Buffer.from(JSON.stringify(pack));
  const schemaPath = 'content/schema/content.schema.v1.2.0.json';
  const authorPath = 'skills/bm-boleh-content-author/SKILL.md';
  const reviewerPath = 'skills/bm-boleh-content-review/SKILL.md';
  const depPath = 'docs/architecture/content-entity-graph.md';
  const pin = (p) => ({ path: p, sha256: hash(read(p)), revision: FIXTURE_REVISION });
  const skill = (p) => ({ path: p, sha256: hash(read(p)), version: '1.0.0' });
  const sourceIssue = 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/7';
  const report = {
    reportVersion: '1.0.0', sourceIssue, reviewIssue: sourceIssue,
    scope: 'Synthetic gate fixture only; no actual agent review or rights clearance.',
    content: { path: contentPath, sha256: hash(bytes), schemaVersion: '1.2.0',
      contentVersion: pack.contentVersions.find((v) => v.entityType === 'pack').id },
    author: { actorId: 'synthetic-author-actor', roleId: 'content-author', runId: 'synthetic' },
    reviewer: { actorId: 'synthetic-reviewer-actor', roleId: 'content-review', runId: 'synthetic' },
    schema: pin(schemaPath), authorSkill: skill(authorPath), reviewerSkill: skill(reviewerPath),
    dependencies: [pin(depPath)], artifactPaths: [contentPath, depPath],
    lenses: REQUIRED_LENSES.map((lensId) => ({ lensId, result: 'pass',
      evidence: ['Synthetic fixture exercises recorded gate conditions only.'], findingIds: [] })),
    findings: [], verdict: 'pass', nextOwner: 'Synthetic release gate',
    limits: ['Synthetic fixture; no human approval, rights clearance or learner validation.'],
  };
  const resolveArtifact = (p) => {
    if (p === contentPath) return { bytes, revision: 'synthetic-fixture' };
    if (![schemaPath, authorPath, reviewerPath, depPath].includes(p)) throw new Error('Unknown fixture path');
    return { bytes: read(p), revision: FIXTURE_REVISION };
  };
  return { report, resolveArtifact, sourceIssue, pack, bytes };
}
