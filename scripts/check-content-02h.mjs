import Ajv2020 from 'ajv/dist/2020.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { checkPack, checkUniqueIds } from './schema-validate-bounded-v1.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { assertCleanProjection } from '../tools/content-release/public-v1.3-gate.mjs';

const dir = 'content/public-drafts/content-02h/';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = read(dir + 'source-packs.json');
const prior = pins.map(pin => {
  const bytes = readFileSync(pin.path);
  if (hash(bytes) !== pin.sha256 || !/^[a-f0-9]{40}$/.test(pin.revision)) throw new Error('Stale source pin');
  return JSON.parse(bytes);
});
const pack = read(dir + 'pack.json'), errors = [];
const schema = read('content/schema/content.schema.v1.3.0.json');
for (const key of ['arcIds', 'editionIds', 'arcs', 'editions', 'targets', 'puzzleInstances', 'sparks', 'reviewPrompts']) {
  delete schema.properties[key].minItems;
  delete schema.properties[key].maxItems;
}
const validate = new Ajv2020({ strict: false, allErrors: true }).compile(schema);
if (!validate(pack)) errors.push(...validate.errors);
checkUniqueIds(pack, errors);
checkPack(pack, errors, { kind: 'synthesis', acceptedTargets: prior.flatMap(p => p.targets) });
const countWords = text => [...text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;
if (pack.editions.length !== 4 || pack.targets.length || pack.reviewPrompts.length
  || pack.puzzleInstances.some(p => p.steps.length !== 8)
  || pack.sparks.some(s => countWords(s.body) < 180 || countWords(s.body) > 250))
  errors.push('Invalid synthesis coverage');
assertCleanProjection(projectLearnerPack(pack));
buildEvaluationManifest(pack);
bindWordChallenges(read(dir + 'word-challenges.json'), projectLearnerPack(pack));
if (errors.length) { process.stderr.write(JSON.stringify(errors.slice(0, 15), null, 2)); process.exitCode = 1; }
else process.stdout.write('CONTENT-02H bounded schema, graph, source pins and projection passed.\n');
