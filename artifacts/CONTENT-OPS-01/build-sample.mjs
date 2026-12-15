import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { auditStandaloneFiles } from '../../tools/content-audit/audit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const here = path.dirname(fileURLToPath(import.meta.url));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const gitBlob = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
const read = (filename) => readFileSync(path.join(root, filename));
const jsonBytes = (value) => Buffer.from(`${JSON.stringify(value, null, 2)}\n`);
const packetPath = 'artifacts/CONTENT-OPS-01/sample-author-packet.v1.2.0.json';
const packet = JSON.parse(read(packetPath));

for (const pin of packet.inputs.pins) {
  const bytes = read(pin.path);
  if (sha256(bytes) !== pin.sha256 || gitBlob(bytes) !== pin.gitBlob) throw new Error(`Dependency pin mismatch: ${pin.path}`);
}
const fixture = JSON.parse(read(packet.schemaBinding.baseFixture));
const pack = structuredClone(fixture.pack);
if (pack.schemaVersion !== packet.schemaBinding.schemaVersion || pack.packId !== packet.schemaBinding.basePackId
  || pack.packVersion !== packet.schemaBinding.basePackVersion) throw new Error('Unexpected base pack binding.');

function replaceValues(value, transform) {
  if (typeof value === 'string') return transform(value);
  if (Array.isArray(value)) return value.map((child) => replaceValues(child, transform));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, replaceValues(child, transform)]));
}
function replaceRecord(collection, id, replacement) {
  const index = collection.findIndex((item) => item.id === id);
  if (index < 0) throw new Error(`Missing scaffold record ${id}`);
  collection[index] = structuredClone(replacement);
}
const puzzle08 = pack.puzzleInstances.find(({ editionId }) => editionId === packet.scope.editionId);
const puzzle09 = pack.puzzleInstances.find(({ editionId }) => editionId === 'edition-09');
if (!puzzle08 || !puzzle09 || puzzle08.templateRef.id !== 'context-expression-matching.v1'
  || puzzle09.templateRef.id !== 'situation-register.v1') throw new Error('Unexpected scaffold templates.');

// Swap the two synthetic template assignments to preserve the pack's 7–8 distribution.
// Only Day 08 step 1 and its target/source records are authored by the sample agent.
const original08 = structuredClone(puzzle08);
puzzle09.templateRef = structuredClone(original08.templateRef);
puzzle09.steps = original08.steps.map((step, index) => {
  const previous = puzzle09.steps[index];
  const rebased = replaceValues(step, (text) => text.replaceAll(step.id, previous.id));
  return { ...rebased, id: previous.id, targetId: previous.targetId, prompt: `Synthetic matching prompt ${previous.id}` };
});
puzzle08.templateRef = structuredClone(packet.scope.templateRef);
puzzle08.steps = puzzle08.steps.map((step, index) => {
  if (index === 0) return structuredClone(packet.authoredPatch.step);
  const optionA = `${step.id}-option-a`;
  const optionB = `${step.id}-option-b`;
  return {
    ...step,
    prompt: `Synthetic situation prompt ${step.id}`,
    interaction: { kind: 'situation-register-choice', options: [
      { id: optionA, label: 'Synthetic choice A', register: 'neutral' },
      { id: optionB, label: 'Synthetic choice B', register: 'neutral' },
    ] },
    answerVariants: step.answerVariants.map((answer) => ({
      ...answer,
      response: { kind: 'situation-register-choice', optionId: answer.decision === 'accept' ? optionA : optionB },
    })),
  };
});

const ids = new Map([
  ['target-036', packet.scope.targetId],
  ['edition-08-puzzle', packet.scope.puzzleId],
  ['edition-08-step-1', packet.scope.stepId],
]);
let resultPack = replaceValues(pack, (text) => ids.get(text) ?? text);
replaceRecord(resultPack.targets, packet.scope.targetId, packet.authoredPatch.target);
resultPack.evidenceLinks = resultPack.evidenceLinks.filter(({ id }) => !['target-036-target-evidence', 'edition-08-step-evidence'].includes(id));
resultPack.evidenceLinks.push(structuredClone(packet.authoredPatch.evidenceLink));
resultPack.sources.push(structuredClone(packet.authoredPatch.source));
resultPack.rightsRecords.push(structuredClone(packet.authoredPatch.rightsRecord));

// The linked Spark and transfer are synthetic scaffold, not authored teaching copy.
// Make the scaffold highlight point at the actual target form and bind its exact body.
const spark = resultPack.sparks.find(({ id }) => id === 'edition-08-spark');
const highlight = resultPack.highlightRefs.find(({ id }) => id === 'edition-08-highlight-1');
if (!spark || !highlight) throw new Error('Missing Day 08 Spark scaffold.');
spark.body = 'Synthetic Day 08 scaffold: bungkus.';
highlight.startOffset = [...spark.body.slice(0, spark.body.indexOf('bungkus'))].length;
highlight.endOffset = highlight.startOffset + [...'bungkus'].length;
highlight.bodyChecksum = sha256(Buffer.from(spark.body));
for (const target of resultPack.targets) target.register = target.register.map((value) => value === 'unreviewed' ? 'unspecified' : value);

resultPack.packId = 'content-ops-01-sample-pack';
resultPack.packVersion = '1.2.1';
const entities = new Map([
  ['arc', resultPack.arcs], ['edition', resultPack.editions], ['target', resultPack.targets],
  ['puzzle', resultPack.puzzleInstances], ['spark', resultPack.sparks], ['reviewPrompt', resultPack.reviewPrompts],
]);
resultPack.contentVersions = resultPack.contentVersions.map((version) => {
  const next = { ...version, packId: resultPack.packId };
  if (next.entityType === 'pack') {
    return { ...next, id: 'content-ops-01-sample-pack-version-1', entityId: resultPack.packId,
      entityVersion: resultPack.packVersion, checksum: packContentChecksum(resultPack) };
  }
  if (next.entityType === 'puzzle' && next.entityId === packet.scope.puzzleId) {
    next.id = 'edition-08-puzzle-01-version-1'; next.entityVersion = '1.0.0';
  }
  if (next.entityType === 'puzzle' && next.entityId === puzzle09.id) {
    next.id = 'edition-09-puzzle-version-2'; next.entityVersion = '1.2.1';
  }
  const entity = entities.get(next.entityType)?.find(({ id }) => id === next.entityId);
  if (!entity) throw new Error(`Unresolved content version ${next.id}`);
  return { ...next, checksum: canonicalChecksum(entity) };
});

const projection = projectLearnerPack(resultPack);
const evaluator = buildEvaluationManifest(resultPack);
const outIndex = process.argv.indexOf('--out');
const out = outIndex >= 0 ? path.resolve(process.argv[outIndex + 1]) : mkdtempSync(path.join(os.tmpdir(), 'bm-boleh-content-ops-01-'));
const writeReport = process.argv.includes('--write-report');
mkdirSync(out, { recursive: true });
try {
  const artifacts = { 'sample-pack.v1.2.0.json': resultPack, 'learner-projection.v1.2.0.json': projection, 'evaluation-manifest.v1.2.0.json': evaluator };
  for (const [name, value] of Object.entries(artifacts)) writeFileSync(path.join(out, name), jsonBytes(value));
  const { result, files } = auditStandaloneFiles({
    packPath: path.join(out, 'sample-pack.v1.2.0.json'),
    projectionPath: path.join(out, 'learner-projection.v1.2.0.json'),
    evaluatorPath: path.join(out, 'evaluation-manifest.v1.2.0.json'),
  });
  if (result.structuralStatus !== 'pass' || result.candidateStatus !== 'blocked'
    || !result.blockerIds.includes('RIGHTS-STATUS-001') || !result.blockerIds.includes('REVIEW-STATUS-001')) {
    throw new Error(`Unexpected audit result: ${JSON.stringify({ structuralStatus: result.structuralStatus, candidateStatus: result.candidateStatus, errorIds: result.errorIds, blockerIds: result.blockerIds })}`);
  }
  const report = {
    format: 'bm-boleh-content-author-sample-validation', version: '1.0.0',
    scope: 'Day 08 target and step 1 author patch in a synthetic complete-pack scaffold; internal audit only.',
    inputs: [packetPath, 'artifacts/CONTENT-OPS-01/build-sample.mjs'].map((filename) => ({ path: filename, sha256: sha256(read(filename)) })),
    generated: files.map(({ role, sha256: hash }, index) => ({ role, filename: Object.keys(artifacts)[index], sha256: hash })),
    contentVersion: { id: 'content-ops-01-sample-pack-version-1', packId: resultPack.packId,
      packVersion: resultPack.packVersion, canonicalChecksum: packContentChecksum(resultPack),
      puzzleVersionId: 'edition-08-puzzle-01-version-1', puzzleChecksum: canonicalChecksum(resultPack.puzzleInstances.find(({ id }) => id === packet.scope.puzzleId)) },
    audit: { structuralStatus: result.structuralStatus, candidateStatus: result.candidateStatus,
      errorIds: result.errorIds, blockerIds: result.blockerIds,
      findingCounts: Object.fromEntries(result.findings.map(({ id, count }) => [id, count])) },
    limits: ['Synthetic scaffold is not teaching content.', 'Spark word counts and source usage remain audit errors.',
      'Unknown rights and missing qualified review block candidate use.', 'No Malay accuracy, rights clearance or learner validation is established.'],
  };
  const reportPath = path.join(here, 'validation-report.json');
  if (writeReport) writeFileSync(reportPath, jsonBytes(report));
  else if (!readFileSync(reportPath).equals(jsonBytes(report))) throw new Error('Validation report differs; review before regenerating.');
  process.stdout.write(`${JSON.stringify({ structuralStatus: result.structuralStatus, candidateStatus: result.candidateStatus,
    errorIds: result.errorIds, blockerIds: result.blockerIds, output: outIndex >= 0 ? out : 'temporary files removed' }, null, 2)}\n`);
} finally {
  if (outIndex < 0) rmSync(out, { recursive: true, force: true });
}
