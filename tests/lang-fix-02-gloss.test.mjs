import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildScopedGlossReview, validateScopedGlossReview } from '../scripts/review-lang-fix-02-gloss.mjs';

const expected = buildScopedGlossReview();
const recorded = JSON.parse(readFileSync('artifacts/LANG-FIX-02-GLOSS/decisions.json', 'utf8'));

test('recorded decisions match the pinned corrected plan and historical coverage', () => {
  assert.equal(validateScopedGlossReview(recorded, expected), true);
  assert.equal(recorded.decisions.length, 19);
  assert.equal(recorded.stories.length, 3);
  assert.deepEqual([...new Set(recorded.decisions.map(d => d.id.split('-')[0]))], ['l56', 'l57', 'l60']);
  assert.ok(recorded.decisions.every(d => d.context && d.rationale && d.sourceIds.length && d.rightsIds.length));
});

test('reject missing, stale, altered or promoted decisions', () => {
  const variants = [
    r => r.decisions.pop(),
    r => { r.decisions[0].bodyChecksum = '0'.repeat(64); },
    r => { r.decisions[0].spanSha256 = '0'.repeat(64); },
    r => { r.decisions[0].context = 'stale context'; },
    r => { r.decisions[0].decision = 'uncertain'; },
    r => { r.decisions[0].rightsIds = []; },
    r => { r.planChecksum = '0'.repeat(64); },
  ];
  for (const mutate of variants) {
    const changed = globalThis.structuredClone(recorded);
    mutate(changed);
    assert.throws(() => validateScopedGlossReview(changed, expected), /Stale/);
  }
});
