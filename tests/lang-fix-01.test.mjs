import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyLangFix, planLangFix } from '../scripts/lang-fix-01.mjs';
import { prepareProductionPack } from '../scripts/production-pack.mjs';
import { packContentChecksum } from '../scripts/canonical-content.mjs';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const source = read('artifacts/PACK-04/candidate/pack.json');
const projection = read('artifacts/PACK-04/candidate/learnerProjection.json');
const challenges = read('artifacts/PACK-04/candidate/wordChallenges.json');
const plan = read('content/overrides/lang-fix-01.json');

test('bounded ordering changes preserve source, routes and rights with a new binding', () => {
  const original = structuredClone(source);
  assert.deepEqual(planLangFix(source), plan);
  assert.equal(plan.changes.length, 88);
  const corrected = applyLangFix(source, projection, challenges, plan);
  assert.deepEqual(source, original);
  assert.deepEqual(corrected.pack.sources, source.sources);
  assert.deepEqual(corrected.pack.rightsRecords, source.rightsRecords);
  assert.deepEqual(corrected.pack.editorialReviews, source.editorialReviews);
  assert.notEqual(packContentChecksum(corrected.pack), packContentChecksum(source));
  assert.equal(corrected.projection.contentVersionRef.checksum, packContentChecksum(corrected.pack));
  assert.equal(corrected.evaluationManifest.contentRef.checksum, corrected.projection.contentVersionRef.checksum);
  assert.ok(corrected.wordChallenges.every(d => d.pack.checksum === corrected.projection.contentVersionRef.checksum));
  for (const puzzle of corrected.pack.puzzleInstances) {
    const previous = source.puzzleInstances.find(p => p.id === puzzle.id);
    puzzle.steps.forEach((step, index) => {
      assert.deepEqual(step.answerVariants, previous.steps[index].answerVariants);
      if (step.interaction?.kind === 'sentence-ordering') {
        assert.ok(!step.hints[0].text.startsWith('Perhatikan huruf pertama:'));
        assert.ok(!step.hints[1].text.startsWith('Bentuk yang dicari'));
      }
    });
  }
  const step = corrected.projection.puzzles.find(p => p.id === 'l38-puzzle').steps.find(s => s.id === 'l38-step-7');
  assert.equal(step.interaction.items.find(i => i.id === 'l38-step-7-part-3').text, 'syif ini?');
  assert.throws(() => applyLangFix(source, projection, challenges, { ...plan, changes: [] }), /stale plan/);
  assert.throws(() => applyLangFix(source, { ...projection, contentVersionRef: {} }, challenges, plan), /stale projection/);
});

test('local candidate and source credit bindings match the corrected projection', async () => {
  const bundle = await prepareProductionPack(process.cwd(), 'local-assembled');
  const credit = read('src/assets/credits/lang-fix-binding.json');
  assert.equal(bundle.metadata.packVersion, credit.packVersion);
  assert.equal(bundle.metadata.contentChecksum, credit.contentChecksum);
  assert.equal(bundle.metadata.packId, credit.sourcePackId);
});
