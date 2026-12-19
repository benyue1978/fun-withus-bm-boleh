import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest, projectLearnerPack } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';

const baseChecksum = '2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c';
export const correctedVersion = '1.3.1';

// Only the target-expression hint pattern needs clarification. Sentence-order
// hints already identify the first word of the sentence explicitly.
export function planLangFix(pack) {
  if (packContentChecksum(pack) !== baseChecksum) throw new Error('LANG-FIX-01 stale source');
  const changes = [];
  for (const puzzle of pack.puzzleInstances) {
    for (const step of puzzle.steps) {
      if (step.interaction?.kind !== 'sentence-ordering') continue;
      const fields = {};
      const first = /^Perhatikan huruf pertama: ([A-Z])\.$/.exec(step.hints[0]?.text ?? '');
      const count = /^Bentuk yang dicari mempunyai (\d+) perkataan\.$/.exec(step.hints[1]?.text ?? '');
      if (first && count) {
        const topic = /^Arrange the parts to make a sentence about (.+)\.$/.exec(step.prompt);
        if (topic) fields.prompt = 'Arrange the parts into a sentence using the target expression for “' + topic[1] + '”.';
        fields.hints = [
          'Perhatikan huruf pertama ungkapan sasaran: ' + first[1] + '.',
          'Ungkapan sasaran mempunyai ' + count[1] + ' perkataan.',
        ];
      } else if (!/^Ayat bermula dengan perkataan .+\.$/.test(step.hints[0]?.text ?? '')
        || step.hints[1]?.text !== 'Susun ketiga-tiga bahagian untuk membentuk satu ayat.') {
        throw new Error('LANG-FIX-01 unrecognized ordering hints: ' + step.id);
      }
      if (step.id === 'l38-step-7') {
        const item = step.interaction.items.find(i => i.id === 'l38-step-7-part-3');
        if (item?.text !== 'syif ini.') throw new Error('LANG-FIX-01 stale punctuation');
        fields.item = { id: item.id, text: 'syif ini?' };
      }
      if (Object.keys(fields).length) changes.push({ puzzleId: puzzle.id, stepId: step.id,
        sourceSha256: canonicalChecksum(step), fields });
    }
  }
  return { formatVersion: 1, issue: 353, purpose: 'local-internal-evaluation',
    sourceChecksum: baseChecksum, version: correctedVersion, changes };
}

function updateStep(step, fields) {
  if (fields.prompt) step.prompt = fields.prompt;
  if (fields.hints) fields.hints.forEach((text, i) => { step.hints[i].text = text; });
  if (fields.item) step.interaction.items.find(i => i.id === fields.item.id).text = fields.item.text;
}

export function applyLangFix(source, projection, challenges, manifest) {
  const planned = planLangFix(source);
  if (canonicalChecksum(planned) !== canonicalChecksum(manifest)) throw new Error('LANG-FIX-01 stale plan');
  if (projection.contentVersionRef?.checksum !== planned.sourceChecksum) throw new Error('LANG-FIX-01 stale projection');
  const pack = structuredClone(source);
  const result = structuredClone(projection);
  const touched = new Set();
  for (const change of planned.changes) {
    const puzzle = pack.puzzleInstances.find(p => p.id === change.puzzleId);
    const projected = result.puzzles.find(p => p.id === change.puzzleId);
    const step = puzzle?.steps.find(s => s.id === change.stepId);
    const projectedStep = projected?.steps.find(s => s.id === change.stepId);
    if (!step || !projectedStep || canonicalChecksum(step) !== change.sourceSha256)
      throw new Error('LANG-FIX-01 stale step');
    updateStep(step, change.fields);
    updateStep(projectedStep, change.fields);
    touched.add(puzzle.id);
  }
  pack.packVersion = correctedVersion;
  for (const version of pack.contentVersions) {
    if (version.entityType === 'puzzle' && touched.has(version.entityId)) {
      version.entityVersion = correctedVersion;
      version.checksum = canonicalChecksum(pack.puzzleInstances.find(p => p.id === version.entityId));
    }
  }
  for (const puzzle of result.puzzles) {
    if (!touched.has(puzzle.id)) continue;
    const version = pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzle.id);
    if (!version) throw new Error('LANG-FIX-01 missing puzzle version');
    puzzle.contentVersionRef = { id: version.id, checksum: version.checksum };
  }
  const checksum = packContentChecksum(pack);
  const version = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  if (!version) throw new Error('LANG-FIX-01 missing pack version');
  version.id = 'candidate-pack-version-lang-fix-01';
  version.entityVersion = correctedVersion;
  version.checksum = checksum;
  result.packVersion = correctedVersion;
  result.contentVersionRef = { id: version.id, checksum };
  const canonical = projectLearnerPack(pack);
  if (canonicalChecksum(result.puzzles) !== canonicalChecksum(canonical.puzzles))
    throw new Error('LANG-FIX-01 projection mismatch');
  const wordChallenges = bindWordChallenges(challenges.map(d => ({ ...d, pack: {
    ...d.pack, packVersion: correctedVersion, checksum,
  } })), result);
  return { pack, projection: result, evaluationManifest: buildEvaluationManifest(pack), wordChallenges };
}

// Existing practice sidecars are unchanged. Rebind only for this exact local
// text-only revision, retaining their original source checksum in the evidence.
export function bindLangFixPractice(data, metadata) {
  if (metadata?.packVersion !== correctedVersion) return data;
  if (data.packChecksum !== baseChecksum || metadata.packId !== 'bm-boleh-public-candidate-v1'
    || metadata.contentChecksum !== 'de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565')
    throw new Error('LANG-FIX-01 stale practice binding');
  return { ...data, packChecksum: metadata.contentChecksum };
}
