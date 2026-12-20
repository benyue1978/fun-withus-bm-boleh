import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serialized, build } from '../scripts/build-release-gloss-fix-01.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
test('successor artifacts reproduce byte for byte', () => {
  for (const [name, bytes] of Object.entries(serialized())) {
    assert.equal(readFileSync('artifacts/RELEASE-GLOSS-FIX-01/' + name, 'utf8'), bytes);
  }
});
test('only the two target glosses change in the reviewed projection', () => {
  const old = JSON.parse(readFileSync('artifacts/AGENT-EDIT-01/candidate/reviewed-projection.json'));
  const next = build()['reviewed-projection.json'];
  for (const [id, text] of [['l24-t02', 'short'], ['l53-t05', 'had just']]) {
    old.targets.find(t => t.id === id).glosses.find(g => g.locale === 'en').text = text;
  }
  const refs = next.highlightRefs.filter(r => ['l24-spark-gloss-804', 'l53-spark-gloss-430'].includes(r.id));
  assert.equal(refs.length, 2);
  for (const ref of refs) {
    old.highlightRefs.push(ref);
    old.sparks.find(s => s.id === ref.sparkId).highlightRefIds.push(ref.id);
  }
  // Compare reference membership independent of insertion order.
  for (const p of [old, next]) {
    p.highlightRefs.sort((a,b) => a.id.localeCompare(b.id));
    for (const s of p.sparks) s.highlightRefIds.sort();
  }
  assert.deepEqual(next, old);
});
test('original core remains pinned', () => {
  assert.equal(sha(readFileSync('artifacts/AGENT-EDIT-01/candidate/pack.json')),
    'f46dc73f420faf8a8b41062fea3b793cd0b100862fc5266c262f606352698bf5');
});
