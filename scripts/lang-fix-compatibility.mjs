import { readFileSync } from 'node:fs';
import path from 'node:path';
import { applyLangFix, planLangFix } from './lang-fix-01.mjs';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';

// Only the exact reviewed LANG-FIX-01 transformation is eligible. Call this
// after the public authorization gate has validated the actual final pack.
function contentOnly(value) {
  if (Array.isArray(value)) return value.map(contentOnly);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['editorialReviewIds', 'editorialReviews', 'contentVersions', 'sources', 'rightsRecords'].includes(key))
    .map(([key, child]) => [key, contentOnly(child)]));
}
const versionIdentity = versions => versions.map(({ checksum: _checksum, ...identity }) => identity);
const packRef = p => ({ schemaVersion: p.schemaVersion, packId: p.packId, packVersion: p.packVersion,
  contentVersionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum });

export function deriveLangFixCompatibility(root, pack) {
  if (pack?.packId !== 'bm-boleh-public-candidate-v1' || pack.packVersion !== '1.3.1') return null;
  const source = JSON.parse(readFileSync(path.join(root, 'artifacts/PACK-04/candidate/pack.json'), 'utf8'));
  // planLangFix verifies the fixed historical checksum before transforming.
  const plan = planLangFix(source);
  const draft = applyLangFix(source, projectLearnerPack(source), [], plan);
  if (canonicalChecksum(contentOnly(pack)) !== canonicalChecksum(contentOnly(draft.pack))
    || canonicalChecksum(versionIdentity(pack.contentVersions)) !== canonicalChecksum(versionIdentity(draft.pack.contentVersions)))
    return null;
  const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets, puzzle: pack.puzzleInstances,
    spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  for (const version of pack.contentVersions) {
    const entity = version.entityType === 'pack' ? null : entities[version.entityType]?.find(e => e.id === version.entityId);
    if (version.entityType !== 'pack' && !entity) return null;
    if (version.checksum !== (version.entityType === 'pack' ? packContentChecksum(pack) : canonicalChecksum(entity))) return null;
  }
  const previous = projectLearnerPack(source), target = projectLearnerPack(pack);
  if (canonicalChecksum(previous.reviewPrompts) !== canonicalChecksum(target.reviewPrompts)
    || canonicalChecksum(buildEvaluationManifest(source).puzzles) !== canonicalChecksum(buildEvaluationManifest(pack).puzzles)) return null;
  const puzzles = {};
  for (const puzzle of previous.puzzles) {
    const next = target.puzzles.find(p => p.id === puzzle.id);
    if (!next || puzzle.contentVersionRef.id !== next.contentVersionRef.id
      || canonicalChecksum(puzzle.templateRef) !== canonicalChecksum(next.templateRef)
      || canonicalChecksum(puzzle.steps.map(s => [s.id, s.targetId, s.interaction.kind]))
        !== canonicalChecksum(next.steps.map(s => [s.id, s.targetId, s.interaction.kind]))) return null;
    puzzles[puzzle.id] = { versionId: puzzle.contentVersionRef.id, source: puzzle.contentVersionRef.checksum,
      target: next.contentVersionRef.checksum, template: puzzle.templateRef, steps: puzzle.steps.map(s => s.id) };
  }
  return { source: packRef(previous), target: packRef(target), puzzles };
}
