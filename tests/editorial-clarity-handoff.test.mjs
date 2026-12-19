import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildClarityHandoff } from '../scripts/editorial-clarity-handoff.mjs';

test('clarity handoff binds both changed prompts and leaves all decisions pending', () => {
  const handoff = buildClarityHandoff();
  assert.deepEqual(handoff.subjects.map(s => s.id).sort(), ['l01-step-4', 'l43-step-2']);
  for (const subject of handoff.subjects) {
    assert.equal(subject.context.target.id, subject.content.targetId);
    assert.ok(subject.references.sources.length);
    assert.ok(subject.references.rights.length);
    for (const decision of Object.values(subject.decisions)) assert.equal(decision.decision, 'pending');
  }
  assert.equal(readFileSync('artifacts/EDIT-CLARITY-04/handoff.json', 'utf8'), JSON.stringify(handoff, null, 2) + '\n');
});

test('stale candidate and historical packets fail closed', () => {
  for (const fragment of ['LANG-FIX-04-BUILD/candidate/manifest.json', 'EDIT-CANDIDATE-133/LANG-01.json']) {
    assert.throws(() => buildClarityHandoff(path => path.endsWith(fragment) ? Buffer.from('{}') : readFileSync(path)), /Stale clarity handoff input/);
  }
});
