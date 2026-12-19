import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { applyMatchingCorrections, buildLangFix03, SOURCE_MANIFEST_SHA } from '../scripts/build-lang-fix-03.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceDir = 'artifacts/LANG-FIX-02-BUILD/candidate';
const source = read(sourceDir + '/pack.json');
const proposal = read('content/overrides/lang-fix-03.json');
const candidate = buildLangFix03();

test('only the four reviewed matching texts and their version records change', () => {
  assert.equal(hash(readFileSync(sourceDir + '/manifest.json')), SOURCE_MANIFEST_SHA);
  assert.deepEqual(proposal.changes.map(c => [c.finding, c.itemId]), [
    ['V380-05', 'l32-step-6-context-1'], ['V380-01', 'l32-step-7-context-2'],
    ['V380-03', 'l46-step-6-context-1'], ['V380-02', 'l46-step-7-context-2'],
  ]);
  const expected = globalThis.structuredClone(source);
  for (const change of proposal.changes) {
    const puzzle = expected.puzzleInstances.find(p => p.id === change.puzzleId);
    const step = puzzle.steps.find(s => s.id === change.stepId);
    const item = step.interaction.leftItems.find(i => i.id === change.itemId);
    assert.equal(item.text, change.before);
    item.text = change.after;
  }
  expected.packVersion = '1.3.3';
  for (const record of expected.contentVersions) {
    if (record.entityType === 'puzzle' && ['l32-puzzle', 'l46-puzzle'].includes(record.entityId)) {
      assert.equal(record.checksum, canonicalChecksum(source.puzzleInstances.find(p => p.id === record.entityId)));
      record.entityVersion = '1.3.3';
      record.checksum = canonicalChecksum(expected.puzzleInstances.find(p => p.id === record.entityId));
    } else if (record.entityType === 'pack') {
      record.id = 'candidate-pack-version-lang-fix-03';
      record.entityVersion = '1.3.3';
      record.checksum = packContentChecksum(expected);
    }
  }
  assert.deepEqual(candidate.pack, expected);
});

test('all current projections and sidecars bind to the same candidate', () => {
  const checksum = packContentChecksum(candidate.pack);
  assert.equal(candidate.metadata.contentChecksum, checksum);
  assert.equal(candidate.projection.contentVersionRef.checksum, checksum);
  assert.equal(candidate.reviewedProjection.contentVersionRef.checksum, checksum);
  assert.equal(candidate.evaluationManifest.contentRef.checksum, checksum);
  assert.equal(candidate.morphology.packChecksum, checksum);
  assert.equal(candidate.dialogue.packChecksum, checksum);
  assert.equal(candidate.credits.contentChecksum, checksum);
  assert.ok(candidate.wordChallenges.every(d => d.pack.checksum === checksum && d.pack.packVersion === '1.3.3'));
  assert.equal(candidate.audit.structuralStatus, 'pass');
  assert.deepEqual(candidate.pack.sources, source.sources);
  assert.deepEqual(candidate.pack.rightsRecords, source.rightsRecords);
});

test('reject stale sources, duplicate findings and incorrect preimages', () => {
  const stale = globalThis.structuredClone(source);
  stale.puzzleInstances[0].steps[0].prompt += ' changed';
  assert.throws(() => applyMatchingCorrections(stale, proposal), /Stale correction source/);
  const duplicate = globalThis.structuredClone(proposal);
  duplicate.changes[1] = duplicate.changes[0];
  assert.throws(() => applyMatchingCorrections(source, duplicate), /Invalid correction/);
  const preimage = globalThis.structuredClone(proposal);
  preimage.changes[0].before += ' changed';
  assert.throws(() => applyMatchingCorrections(source, preimage), /Stale matching item/);
});
