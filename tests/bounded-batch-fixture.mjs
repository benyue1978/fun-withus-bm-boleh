import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { packContentChecksum } from '../scripts/canonical-content.mjs';

export const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export function createBoundedFixture(kind = 'daily') {
  const { pack: full } = createPublicSchemaFixture();
  const editions = kind === 'daily' ? full.editions.slice(0, 7) : full.editions.slice(56);
  const eids = new Set(editions.map(e => e.id));
  const targetIds = new Set(editions.flatMap(e => e.newTargetIds));
  const puzzles = full.puzzleInstances.filter(p => eids.has(p.editionId));
  const sparks = full.sparks.filter(s => eids.has(s.editionId));
  const targets = full.targets.filter(t => targetIds.has(t.id));
  const records = full.linguisticRecords.filter(r => targetIds.has(r.targetId));
  const prompts = full.reviewPrompts.filter(r => eids.has(r.introducedByEditionId));
  const subjects = new Set([...targets, ...records, ...sparks, ...prompts, ...puzzles.flatMap(p => p.steps)].map(x => x.id));
  const links = full.evidenceLinks.filter(l => subjects.has(l.subjectId));
  const sourceIds = new Set(links.map(l => l.sourceId));
  const sources = full.sources.filter(s => sourceIds.has(s.id));
  const rightsIds = new Set(sources.flatMap(s => s.rightsRecordIds));
  const rights = full.rightsRecords.filter(r => rightsIds.has(r.id)).map(r => ({ ...r, status: 'eligible',
    permittedUses: ['learner-projection'] }));
  const arcs = kind === 'daily' ? full.arcs.slice(0, 1) : [];
  const versions = full.contentVersions.filter(v => v.entityType === 'pack' || puzzles.some(p => p.id === v.entityId));
  const pack = { ...full, arcIds: arcs.map(a => a.id), editionIds: editions.map(e => e.id), arcs, editions,
    targets, linguisticRecords: records, puzzleInstances: puzzles, sparks,
    highlightRefs: full.highlightRefs.filter(h => sparks.some(s => s.id === h.sparkId)),
    reviewPrompts: prompts, sources, evidenceLinks: links, rightsRecords: rights,
    contentAssets: [], editorialReviews: [], contentVersions: versions };
  versions[0].checksum = packContentChecksum(pack);
  const dependencies = ['content/schema/content.schema.v1.3.0.json', 'skills/bm-boleh-content-author/SKILL.md',
    'skills/bm-boleh-content-review/SKILL.md', 'docs/curriculum/blueprint.md'].map(path => ({
      path, sha256: hash(readFileSync(path)), revision: 'fixture-revision' }));
  const handoff = { scopeId: kind + '-fixture', contentSha256: hash(Buffer.from(JSON.stringify(pack))),
    authorId: 'fixture-author', reviewerId: 'fixture-reviewer', authorRunId: 'fixture-author-run',
    reviewerRunId: 'fixture-review-run', sourceIssue: 'https://github.com/example/repo/issues/1',
    lenses: ['language-source-evidence', 'static-graph-answer-integrity', 'temporal-release-review-state',
      'learner-journey-transfer-recovery', 'process-portable-handoff'] };
  return { contractVersion: '1.0.0', scopeId: handoff.scopeId, kind, pack, dependencies, handoff };
}
export function refreshHash(batch) {
  batch.pack.contentVersions[0].checksum = packContentChecksum(batch.pack);
  batch.handoff.contentSha256 = hash(Buffer.from(JSON.stringify(batch.pack)));
}
