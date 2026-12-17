import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { curriculumTemplatePlan } from '../tools/content-operations/curriculum-template-plan.mjs';
import { candidateFixture } from './fixtures/public-candidate-assembly.mjs';
import { assemblePublicCandidate, validateFullCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';

const fixture = candidateFixture;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('assembles only nine accepted ordered batches into a full internal candidate', () => {
  const f = fixture();
  const result = assemblePublicCandidate(f.entries, f.read);
  assert.equal(result.status, 'internal-candidate-only');
  assert.equal(result.pack.editions.length, 60);
  assert.equal(result.pack.targets.length, 448);
  assert.equal(result.pack.reviewPrompts.length, 896);
  assert.equal(result.pack.arcs.length, 8);
  assert.equal(result.learnerProjection.editions.length, 60);
  assert.ok(result.sourceMap.length);
  assert.equal(result.adaptations.length, 2);
  assert.ok(result.adaptations.every(a => a.reviewStatus === 'independent-semantic-review-required'));
  const ordered = result.pack.puzzleInstances.find(p => p.editionId === 'l07');
  for (const step of ordered.steps) {
    const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
    const first = step.interaction.items.find(i => i.id === accepted.orderedItemIds[0]).text.split(' ')[0];
    assert.ok(step.hints[0].text.includes(first));
    assert.match(step.hints[1].text, /ketiga-tiga bahagian/);
  }
  assert.equal(result.wordChallenges.length, curriculumTemplatePlan.filter(p => p.challengeKind).length);
  assert.ok(result.wordChallenges.length);
  assert.ok(result.wordChallenges.every(d => d.pack.checksum === result.checksum));
  assert.deepEqual(result.auditBlockers, ['REVIEW-STATUS-001']);
  const broken = globalThis.structuredClone(result.pack);
  broken.targets.pop();
  assert.throws(() => validateFullCandidate(broken), /FULL-GATE/);
  assert.equal(new Set(result.pack.sources.map(s => s.id)).size, result.pack.sources.length);
});
test('rejects missing, reordered, stale and unaccepted inputs', () => {
  const f = fixture();
  assert.throws(() => assemblePublicCandidate(f.entries.slice(1), f.read), /BATCH-COUNT/);
  const swapped = [...f.entries]; [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  assert.throws(() => assemblePublicCandidate(swapped, f.read), /BATCH-ORDER/);
  f.files.set(f.entries[0].receipt.path, Buffer.from('{}'));
  assert.throws(() => assemblePublicCandidate(f.entries, f.read), /STALE-PIN|RECORD/);
});

test('ordering fallback binds the selected model to its own situation', async () => {
  const { normalizeCurriculumTemplates } = await import('../tools/content-operations/normalize-curriculum-templates.mjs');
  const templateIds = curriculumTemplatePlan.map(p => p.templateId);
  templateIds[6] = 'situation-register.v1';
  const pack = createPublicSchemaFixture({ templateIds }).pack;
  const puzzle = pack.puzzleInstances.find(p => p.editionId === 'edition-07');
  for (const step of puzzle.steps) {
    const target = pack.targets.find(t => t.id === step.targetId);
    for (const prompt of pack.reviewPrompts.filter(p => p.targetId === step.targetId))
      prompt.answerModel = 'Saya ' + target.forms[0] + ' di sini.';
  }
  const targetId = puzzle.steps[0].targetId;
  const prompts = pack.reviewPrompts.filter(p => p.targetId === targetId);
  const target = pack.targets.find(t => t.id === targetId);
  prompts[0].answerModel = 'No';
  prompts[0].transferContext = 'First situation';
  prompts[1].answerModel = 'Saya ' + target.forms[0] + ' di sini.';
  prompts[1].transferContext = 'Second situation';
  const adapted = { ...pack, puzzleInstances: [{ ...puzzle, editionId: 'l07' }] };
  normalizeCurriculumTemplates(adapted);
  assert.match(adapted.puzzleInstances[0].steps[0].prompt, /Second situation/);
});

function replacePin(f, pin, change) {
  const value = JSON.parse(f.files.get(pin.path));
  change(value);
  const bytes = Buffer.from(JSON.stringify(value));
  f.files.set(pin.path, bytes);
  pin.sha256 = hash(bytes);
}

test('rejects duplicate scopes, unaccepted receipts and mismatched synthesis dependencies', () => {
  const duplicate = fixture();
  replacePin(duplicate, duplicate.entries[1].batch, b => { b.scopeId = 'synthetic-0'; });
  assert.throws(() => assemblePublicCandidate(duplicate.entries, duplicate.read), /DUPLICATE-SCOPE/);
  const unaccepted = fixture();
  replacePin(unaccepted, unaccepted.entries[0].receipt, r => { r.disposition = 'pending'; });
  assert.throws(() => assemblePublicCandidate(unaccepted.entries, unaccepted.read), /REVIEW-RECEIPT/);
  const synthesis = fixture();
  replacePin(synthesis, synthesis.entries[8].batch, b => { b.acceptedBatches.reverse(); });
  replacePin(synthesis, synthesis.entries[8].receipt, r => { r.batchSha256 = synthesis.entries[8].batch.sha256; });
  assert.throws(() => assemblePublicCandidate(synthesis.entries, synthesis.read), /SYNTHESIS-DEPENDENCIES/);
});
