import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { langFixDraft } from './export-lang-fix-01.mjs';
import { typedResponseIdentity } from '../src/domain/response-evaluator.ts';
import { canonicalChecksum } from './canonical-content.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const base = 'artifacts/LANG-FIX-02-BUILD/candidate/';
const ref = p => ({ schemaVersion: p.schemaVersion, packId: p.packId, packVersion: p.packVersion,
  contentVersionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum });
export function buildLangFix02Compatibility(root = process.cwd()) {
  const read = file => JSON.parse(readFileSync(root + '/' + file, 'utf8'));
  const manifestBytes = readFileSync(root + '/' + base + 'manifest.json');
  const manifest = JSON.parse(manifestBytes);
  if (manifest.contentChecksum !== 'f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8'
    || manifest.packVersion !== '1.3.2') throw new Error('Unexpected LANG-FIX-02 candidate');
  for (const file of manifest.files) if (hash(readFileSync(root + '/' + base + file.name)) !== file.sha256)
    throw new Error('Stale LANG-FIX-02 artifact: ' + file.name);
  const target = read(base + 'reviewed-projection.json'), evaluator = read(base + 'evaluator.json');
  const draft = langFixDraft(root);
  const historical = [
    { projection: read('artifacts/PACK-04/candidate/learnerProjection.json'),
      evaluator: read('artifacts/PACK-04/candidate/evaluationManifest.json') },
    { projection: draft.projection, evaluator: draft.evaluationManifest },
  ];
  const sources = historical.map(({ projection: source, evaluator: oldEvaluator }) => {
    const puzzles = {};
    const reviewIds = [];
    for (const puzzle of source.puzzles) {
      const next = target.puzzles.find(p => p.id === puzzle.id);
      const oldRoutes = oldEvaluator.puzzles.find(p => p.id === puzzle.id);
      const newRoutes = evaluator.puzzles.find(p => p.id === puzzle.id);
      if (!next || !oldRoutes || !newRoutes || puzzle.contentVersionRef.id !== next.contentVersionRef.id
        || canonicalChecksum(puzzle.templateRef) !== canonicalChecksum(next.templateRef)
        || canonicalChecksum(puzzle.steps.map(s => [s.id, s.targetId, s.interaction.kind]))
          !== canonicalChecksum(next.steps.map(s => [s.id, s.targetId, s.interaction.kind]))
        || canonicalChecksum(oldRoutes) !== canonicalChecksum(newRoutes))
        throw new Error('Incompatible puzzle structure: ' + puzzle.id);
      const sameTarget = step => {
        const a = source.targets.find(t => t.id === step.targetId);
        const b = target.targets.find(t => t.id === step.targetId);
        if (!a || !b) throw new Error('Missing target: ' + step.targetId);
        return canonicalChecksum(a) === canonicalChecksum(b);
      };
      puzzles[puzzle.id] = { versionId: puzzle.contentVersionRef.id, source: puzzle.contentVersionRef.checksum,
        target: next.contentVersionRef.checksum, template: puzzle.templateRef, steps: puzzle.steps.map(s => s.id),
        // Credit requires the same task and visible interaction. Hint and feedback
        // changes alone do not change the task. Drafts require the entire step.
        creditSteps: puzzle.steps.filter((s, i) => sameTarget(s) && s.prompt === next.steps[i].prompt
          && canonicalChecksum(s.interaction) === canonicalChecksum(next.steps[i].interaction)).map(s => s.id),
        safeSteps: puzzle.steps.filter((s, i) => sameTarget(s) && canonicalChecksum(s) === canonicalChecksum(next.steps[i])).map(s => s.id) };
    }
    if (source.puzzles.length !== target.puzzles.length) throw new Error('Puzzle count changed');
    for (const prompt of source.reviewPrompts) {
      const next = target.reviewPrompts.find(p => p.id === prompt.id);
      if (!next || next.targetId !== prompt.targetId || next.introducedByEditionId !== prompt.introducedByEditionId)
        throw new Error('Review identity changed: ' + prompt.id);
      reviewIds.push(prompt.id);
    }
    return { source: ref(source), target: ref(target), puzzles, reviewIds };
  });
  const routes = Object.fromEntries(evaluator.puzzles.map(p => [p.id, Object.fromEntries(p.steps.map(s => [s.id,
    s.responseRoutes.map(r => [typedResponseIdentity(r.response), r.outcome, r.feedbackRefId])]))]));
  const reviews = Object.fromEntries(target.reviewPrompts.map(({ id, targetId, introducedByEditionId, transferContext, answerModel }) =>
    [id, { targetId, introducedByEditionId, transferContext, answerModel }]));
  return { formatVersion: 1, sources, routes, reviews };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = 'src/domain/lang-fix-02-compatibility.json';
  const bytes = JSON.stringify(buildLangFix02Compatibility(), null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== bytes) throw new Error('Stale compatibility registry');
  } else writeFileSync(file, bytes);
}
