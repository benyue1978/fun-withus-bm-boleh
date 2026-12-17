import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { projectLearnerPack } from './public-contract-v1.3.mjs';
import { buildEvaluationManifest } from './public-contract-v1.3.mjs';

const digest = text => createHash('sha256').update(text).digest('hex');
const editionId = n => 'edition-' + String(n).padStart(2, '0');
const targetId = n => 'target-' + String(n).padStart(3, '0');

// Deterministic structural test data only. No examples here are public content.
function replaceStrings(value, pairs) {
  if (typeof value === 'string') {
    let result = value;
    const tokens = pairs.filter(([from]) => from).sort((a, b) => b[0].length - a[0].length);
    const replacements = new Map(tokens);
    const pattern = tokens.map(([from]) => from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return pattern ? result.replace(new RegExp(pattern, 'g'), match => replacements.get(match)) : result;
  }
  if (Array.isArray(value)) return value.map(item => replaceStrings(item, pairs));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .filter(([key]) => key !== 'editorialReviewIds').map(([key, item]) => [key, replaceStrings(item, pairs)]));
  return value;
}

export function createPublicSchemaFixture({ templateIds = null } = {}) {
  const source = JSON.parse(readFileSync(new URL('../content/schema/fixtures/v1.2.0/valid-complete-pack.json', import.meta.url))).pack;
  const pack = { ...source, schemaVersion: '1.3.0', packVersion: '1.3.0',
    arcIds: [], editionIds: [], arcs: [], editions: [], targets: [], linguisticRecords: [],
    puzzleInstances: [], sparks: [], highlightRefs: [], reviewPrompts: [], sources: [],
    evidenceLinks: [], rightsRecords: [], editorialReviews: [], contentVersions: [] };
  for (let n = 1; n <= 8; n++) {
    pack.arcIds.push('arc-' + n);
    pack.arcs.push({ id: 'arc-' + n, title: 'Synthetic arc ' + n, sequence: n,
      editionIds: Array.from({ length: 7 }, (_, i) => editionId((n - 1) * 7 + i + 1)) });
  }
  let nextTarget = 1;
  for (let n = 1; n <= 60; n++) {
    const eid = editionId(n), daily = n <= 56;
    const seedPuzzle = templateIds
      ? source.puzzleInstances.find(p => p.templateRef.id === templateIds[n - 1])
      : source.puzzleInstances[(n - 1) % 4];
    if (!seedPuzzle) throw new Error('Unknown synthetic template');
    const seedEditionId = seedPuzzle.editionId;
    const targetIds = [], steps = [], promptIds = [];
    for (let i = 0; i < 8; i++) {
      const seedStep = seedPuzzle.steps[i % seedPuzzle.steps.length];
      const oldTarget = seedStep.targetId;
      const tid = daily ? targetId(nextTarget++) : targetId(((n - 57) * 8 + i) % 448 + 1);
      const sid = eid + '-step-' + (i + 1);
      const pairs = [[seedStep.id, sid], [oldTarget, tid], [seedEditionId, eid]];
      const step = replaceStrings(seedStep, pairs);
      step.sequence = i + 1;
      steps.push(step);
      targetIds.push(tid);
      if (!daily) continue;
      const target = source.targets.find(t => t.id === oldTarget);
      pack.targets.push(replaceStrings(target, pairs));
      for (const record of source.linguisticRecords.filter(r => r.targetId === oldTarget)) {
        pack.linguisticRecords.push(replaceStrings(record, pairs));
      }
      const sourceRecord = source.sources.find(s => s.id === oldTarget + '-source');
      const rights = source.rightsRecords.find(r => r.id === oldTarget + '-rights');
      pack.sources.push(replaceStrings(sourceRecord, pairs));
      pack.rightsRecords.push({ ...replaceStrings(rights, pairs), permittedUses: ['synthetic structural testing only'] });
      for (const link of source.evidenceLinks.filter(e => e.sourceId === sourceRecord.id
        && ['target', 'linguisticRecord'].includes(e.subjectType))) {
        pack.evidenceLinks.push(replaceStrings(link, pairs));
      }
      for (let context = 1; context <= 2; context++) {
        const id = eid + '-review-' + (i * 2 + context);
        promptIds.push(id);
        pack.reviewPrompts.push({ id, targetId: tid, introducedByEditionId: eid,
          transferContext: 'Synthetic transfer setting ' + context + ' for ' + tid + '.',
          answerModel: 'Synthetic response model ' + context + '.' });
      }
    }
    const date = new Date(Date.UTC(2027, 0, n)).toISOString().slice(0, 10);
    pack.editionIds.push(eid);
    pack.editions.push({ id: eid, releaseLocalDate: date, editionType: daily ? 'daily' : 'synthesis',
      arcId: daily ? 'arc-' + Math.ceil(n / 7) : null, puzzleInstanceId: eid + '-puzzle',
      sparkId: eid + '-spark', newTargetIds: daily ? targetIds : [], reviewPromptIds: promptIds });
    pack.puzzleInstances.push({ ...globalThis.structuredClone(seedPuzzle), id: eid + '-puzzle', editionId: eid,
      prompt: 'Synthetic puzzle prompt for ' + eid, steps, stepIds: steps.map(s => s.id), targetIds });
    const seedSpark = source.sparks.find(s => s.editionId === seedEditionId);
    const sparkPairs = [[seedEditionId, eid], [seedPuzzle.steps[0].targetId, targetIds[0]],
      [seedPuzzle.steps[0].id, steps[0].id]];
    const spark = replaceStrings(seedSpark, sparkPairs);
    spark.body += ' ' + Array.from({ length: 180 }, (_, index) => 'synthetic' + index).join(' ');
    pack.sparks.push(spark);
    const mark = replaceStrings(source.highlightRefs.find(h => h.sparkId === seedSpark.id), sparkPairs);
    mark.bodyChecksum = digest(spark.body);
    pack.highlightRefs.push(mark);
    for (const link of source.evidenceLinks.filter(e => e.id === seedEditionId + '-step-evidence'
      || e.id === seedEditionId + '-spark-evidence')) {
      pack.evidenceLinks.push(replaceStrings(link, sparkPairs));
    }
  }
  pack.contentVersions.push({ id: 'pack-version-1', packId: pack.packId, entityType: 'pack',
    entityId: pack.packId, entityVersion: pack.packVersion, checksum: packContentChecksum(pack), status: 'immutable' });
  for (const puzzle of pack.puzzleInstances) pack.contentVersions.push({ id: puzzle.id + '-version-1',
    packId: pack.packId, entityType: 'puzzle', entityId: puzzle.id, entityVersion: pack.packVersion,
    checksum: canonicalChecksum(puzzle), status: 'immutable' });
  return { pack, learnerProjection: projectLearnerPack(pack), evaluationManifest: buildEvaluationManifest(pack) };
}
