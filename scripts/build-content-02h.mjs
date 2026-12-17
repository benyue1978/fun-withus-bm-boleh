import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { checkPack, checkUniqueIds } from './schema-validate-bounded-v1.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';

const dir = 'content/public-drafts/content-02h/';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = read(dir + 'source-packs.json');
const prior = pins.map(pin => {
  const bytes = readFileSync(pin.path);
  if (hash(bytes) !== pin.sha256) throw new Error('Stale source pack: ' + pin.path);
  return JSON.parse(bytes);
});
const refs = [
  ['l01-t01','l02-t02','l04-t03','l05-t04','l06-t05','l15-t06','l16-t07','l20-t08'],
  ['l08-t01','l10-t02','l12-t03','l14-t04','l17-t05','l19-t06','l21-t07','l42-t08'],
  ['l29-t01','l30-t02','l31-t03','l32-t04','l33-t05','l34-t06','l35-t07','l42-t08'],
  ['l50-t01','l51-t02','l52-t03','l53-t04','l54-t05','l55-t06','l56-t07','l40-t08']
];
const stories = read(dir + 'stories.json'), contexts = read(dir + 'contexts.json');
const pack = {
  format: 'bm-boleh-content-pack', schemaVersion: '1.3.0', packId: 'content-02h-draft',
  packVersion: '1.3.0', locale: 'en-MY', editionTimezone: 'Asia/Kuala_Lumpur',
  editionReleaseLocalTime: '00:00', arcIds: [], editionIds: [], arcs: [], editions: [],
  targets: [], linguisticRecords: [], templates: prior[0].templates, puzzleInstances: [],
  sparks: [], highlightRefs: [], reviewPrompts: [], sources: [], contentAssets: [],
  evidenceLinks: [], rightsRecords: [], editorialReviews: [], contentVersions: [],
};
for (const [index, ids] of refs.entries()) {
  const editionId = 'l' + (57 + index), puzzleId = editionId + '-puzzle', sparkId = editionId + '-spark';
  const targets = ids.map(id => {
    const sourcePack = prior.find(p => p.targets.some(t => t.id === id));
    const target = sourcePack?.targets.find(t => t.id === id);
    if (!target) throw new Error('Missing earlier target: ' + id);
    return target;
  });
  const steps = targets.map((target, i) => {
    const next = targets[(i + 1) % targets.length], id = editionId + '-step-' + (i + 1);
    const leftItems = [contexts[index][i][0], contexts[index][(i + 1) % targets.length][1]]
      .map((text, j) => ({ id: id + '-left-' + (j + 1), text }));
    const rightItems = [target.forms[0], next.forms[0]]
      .map((text, j) => ({ id: id + '-right-' + (j + 1), text }));
    const pairs = leftItems.map((left, j) => ({ leftItemId: left.id, rightItemId: rightItems[j].id }));
    const rejected = leftItems.map((left, j) => ({ leftItemId: left.id, rightItemId: rightItems[1-j].id }));
    if ((i + index) % 2) rightItems.reverse();
    const feedback = [id + '-correct', id + '-retry'];
    return {
      id, sequence: i + 1, targetId: target.id, prompt: 'Match each situation with the Malay expression.',
      interaction: { kind: 'context-expression-matching', leftItems, rightItems },
      answerVariants: [pairs, rejected].map((value, j) => ({
        id: id + '-answer-' + (j + 1), response: { kind: 'context-expression-matching', pairs: value },
        decision: j ? 'reject' : 'accept', rationale: j ? 'The expressions match the other situations.' :
          'Each expression fits its corresponding situation.', feedbackRefId: feedback[j],
      })),
      hints: [
        { id: id + '-hint-1', level: 1, locale: 'ms-MY', text: 'Perhatikan maksud setiap situasi.' },
        { id: id + '-hint-2', level: 2, locale: 'ms-MY', text: 'Padankan satu ungkapan dengan setiap situasi.' },
      ],
      feedbackMessages: [
        { id: feedback[0], locale: 'ms-MY', text: 'Kedua-dua padanan sesuai dengan situasi.' },
        { id: feedback[1], locale: 'ms-MY', text: 'Semak semula maksud kedua-dua ungkapan.' },
      ],
    };
  });
  const body = stories[index].normalize('NFC'), form = targets[0].forms[0];
  const offset = body.toLocaleLowerCase('ms').indexOf(form.toLocaleLowerCase('ms'));
  if (offset < 0) throw new Error('Missing story highlight: ' + editionId);
  const sourcePack = prior.find(p => p.targets.some(t => t.id === targets[0].id));
  const link = sourcePack.evidenceLinks.find(e => e.id === targets[0].evidenceLinkIds[0]);
  const source = sourcePack.sources.find(s => s.id === link.sourceId);
  const prefix = 'prior-' + String(index + 1) + '-';
  const sourceId = prefix + source.id;
  const rights = source.rightsRecordIds.map(id => sourcePack.rightsRecords.find(r => r.id === id));
  pack.sources.push({ ...source, id: sourceId, rightsRecordIds: rights.map(r => prefix + r.id),
    usageMode: 'Lexical background for an original fictional story; no source prose is reproduced.' });
  pack.rightsRecords.push(...rights.map(r => ({ ...r, id: prefix + r.id, subjectId: sourceId })));
  const evidenceId = sparkId + '-evidence', highlightId = editionId + '-highlight';
  pack.evidenceLinks.push({ id: evidenceId, subjectType: 'spark', subjectId: sparkId, sourceId,
    locator: link.locator, claim: 'Prior target evidence for ' + targets[0].id + ': ' + link.claim + ' The fictional context is original and requires review.' });
  pack.editions.push({ id: editionId, releaseLocalDate: '2027-04-0' + (index + 1),
    editionType: 'synthesis', arcId: null, puzzleInstanceId: puzzleId, sparkId,
    newTargetIds: [], reviewPromptIds: [] });
  // L57–L59 precede 1 April in the dated source contract.
  pack.editions[index].releaseLocalDate = new Date(Date.UTC(2027, 2, 29 + index)).toISOString().slice(0, 10);
  pack.editionIds.push(editionId);
  pack.puzzleInstances.push({ id: puzzleId, editionId, templateRef: { id: 'context-expression-matching.v1', version: 1 },
    authoringLocale: 'en-MY', learningLocale: 'ms-MY', prompt: 'Match situations to familiar expressions.',
    stepIds: steps.map(s => s.id), targetIds: ids, steps });
  const startOffset = [...body.slice(0, offset)].length, endOffset = startOffset + [...form].length;
  pack.sparks.push({ id: sparkId, editionId, title: ['At the welcome desk','Planning a picnic',
    'At the repair counter','A journey recap'][index], body, highlightRefIds: [highlightId], evidenceLinkIds: [evidenceId] });
  pack.highlightRefs.push({ id: highlightId, sparkId, targetId: targets[0].id, locale: 'ms-MY',
    startOffset, endOffset, bodyChecksum: hash(body) });
}
pack.contentVersions.push({ id: 'content-02h-version', packId: pack.packId, entityType: 'pack',
  entityId: pack.packId, entityVersion: pack.packVersion, checksum: packContentChecksum(pack), status: 'immutable' });
for (const p of pack.puzzleInstances) pack.contentVersions.push({ id: p.id + '-version', packId: pack.packId,
  entityType: 'puzzle', entityId: p.id, entityVersion: pack.packVersion, checksum: canonicalChecksum(p), status: 'immutable' });
const errors = [];
checkUniqueIds(pack, errors);
checkPack(pack, errors, { kind: 'synthesis', acceptedTargets: prior.flatMap(p => p.targets) });
if (errors.length) { process.stderr.write(JSON.stringify(errors.slice(0, 15), null, 2)); process.exitCode = 1; }
else {
  projectLearnerPack(pack);
  buildEvaluationManifest(pack);
  writeFileSync(dir + 'pack.json', JSON.stringify(pack, null, 2) + '\n');
  writeFileSync(dir + 'word-challenges.json', '[]\n');
  process.stdout.write('CONTENT-02H graph valid. Independent review remains required.\n');
}
