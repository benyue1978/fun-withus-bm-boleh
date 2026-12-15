import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { bindEvaluationManifest } from '../../src/domain/response-evaluator.ts';
export function makeHarness(overlay) {
const fixture = JSON.parse(readFileSync('content/schema/fixtures/v1.2.0/valid-complete-pack.json', 'utf8')).pack;
const remap = new Map();
for (const replacement of overlay.puzzleInstances) {
  const index = fixture.puzzleInstances.findIndex(p => p.editionId === replacement.editionId);
  assert(index >= 0);
  const old = fixture.puzzleInstances[index];
  remap.set(old.id, replacement.id);
  for (const [i, step] of old.steps.entries()) remap.set(step.id, replacement.steps[i].id);
}
const remapValues = v => typeof v === 'string' ? (remap.get(v) ?? v) : Array.isArray(v) ? v.map(remapValues)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, remapValues(x)])) : v;
const pack = remapValues(fixture);
for (const replacement of overlay.puzzleInstances) {
  const index = pack.puzzleInstances.findIndex(p => p.id === replacement.id);
  const old = pack.puzzleInstances[index];
  const oldSubjects = new Set(old.steps.flatMap(s => [s.id, ...s.answerVariants.map(v => v.id)]));
  pack.editorialReviews = pack.editorialReviews.filter(r => !oldSubjects.has(r.subjectId));
  const next = globalThis.structuredClone(replacement);
  for (const [i, step] of next.steps.entries()) step.targetId = old.steps[i].targetId;
  next.targetIds = old.steps.map(s => s.targetId);
  pack.puzzleInstances[index] = next;
  pack.editorialReviews.push(...overlay.editorialReviews.filter(r => next.steps.some(s =>
    r.subjectId === s.id || s.answerVariants.some(v => v.id === r.subjectId))));
  pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === next.id).checksum = canonicalChecksum(next);
}
const manifest = buildEvaluationManifest(pack);
pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
const projection = projectLearnerPack(pack), bound = bindEvaluationManifest(manifest, projection);
assert(bound, 'Manifest binding failed');
return { pack, manifest, projection, bound };
}
