import { readFileSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';
import Ajv2020 from 'ajv/dist/2020.js';
import { checkPack, checkUniqueIds } from './schema-validate-bounded-v1.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { assertCleanProjection } from '../tools/content-release/public-v1.3-gate.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const dir = 'content/public-drafts/content-02d/';
const pack = read(dir + 'pack.json');
const words = value => [...value.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;
const errors = [];
checkUniqueIds(pack, errors);
checkPack(pack, errors, { kind: 'daily', acceptedTargets: [] });
const schema = read('content/schema/content.schema.v1.3.0.json');
for (const key of ['arcIds', 'editionIds', 'arcs', 'editions', 'targets', 'puzzleInstances', 'sparks', 'reviewPrompts']) {
  delete schema.properties[key].minItems;
  delete schema.properties[key].maxItems;
}
const validate = new Ajv2020({ strict: false, allErrors: true }).compile(schema);
if (!validate(pack)) errors.push(...validate.errors);
const prior = new Set(read('content/public-drafts/content-01/pack.json').targets.flatMap(t => t.forms.map(f => f.toLowerCase())));
const forms = pack.targets.flatMap(t => t.forms.map(f => f.toLowerCase()));
if (pack.editions.length !== 7 || pack.targets.length !== 56 || pack.reviewPrompts.length !== 112
  || new Set(forms).size !== 56 || forms.some(f => prior.has(f))
  || new Set(pack.reviewPrompts.map(p => p.transferContext)).size !== 112
  || pack.editions.some(e => e.newTargetIds.length !== 8 || e.reviewPromptIds.length !== 16)
  || pack.sparks.some(s => words(s.body) < 180 || words(s.body) > 250)
  || pack.rightsRecords.some(r => r.status !== 'eligible' || !r.permittedUses.includes('learner-projection')))
  errors.push('Bounded coverage, prior forms or rights mismatch');
for (const prompt of pack.reviewPrompts) {
  const target = pack.targets.find(t => t.id === prompt.targetId);
  if (!target || !prompt.answerModel.toLocaleLowerCase('ms').includes(target.forms[0].toLocaleLowerCase('ms')))
    errors.push('Transfer model missing target: ' + prompt.id);
}
const projection = projectLearnerPack(pack);
assertCleanProjection(projection);
buildEvaluationManifest(pack);
bindWordChallenges(read(dir + 'word-challenges.json'), projection);
if (errors.length) { console.error(errors.slice(0, 20)); process.exitCode = 1; }
else console.log('CONTENT-02D: bounded schema, graph, coverage, projection and sidecar bindings passed. Independent review remains required.');
