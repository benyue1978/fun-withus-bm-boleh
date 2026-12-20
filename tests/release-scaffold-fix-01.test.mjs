import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildReleaseScaffoldFix } from '../scripts/build-release-scaffold-fix-01.mjs';

test('binds all eight unchanged first-lesson steps and scaffolds to 1.3.5', () => {
  const handoff = buildReleaseScaffoldFix();
  assert.equal(handoff.contentChecksum, '027673f6c70889580a54bb554864fc1a50b96aa2b2b36ba06ad00b9ed4a803ce');
  assert.equal(handoff.subjects.length, 8);
  assert.ok(handoff.subjects.every(s => s.decisions.language.decision === 'pending' &&
    s.decisions.culture.decision === 'pending' && s.decisions.rights.decision === 'pending'));
  assert.equal(JSON.stringify(handoff, null, 2) + '\n', readFileSync('artifacts/RELEASE-SCAFFOLD-FIX-01/handoff.json', 'utf8'));
});

test('rejects altered candidate, support and historical evidence', () => {
  for (const fragment of ['manifest.json', 'pack.json', 'lesson-support.agent-edit-01', 'EDIT-SCAFFOLD-04']) {
    assert.throws(() => buildReleaseScaffoldFix(path => {
      const bytes = readFileSync(path);
      return path.includes(fragment) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    }), /Unexpected revision/);
  }
});
