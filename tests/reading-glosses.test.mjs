import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { applyReadingGlosses } from '../scripts/reading-glosses.mjs';

const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const candidate = assemblePublicCandidate(json('artifacts/PACK-04/candidate-manifest.json').entries, read);
const manifest = json('artifacts/FB-02/coverage.json');
const decisions = ['01', '02'].flatMap(part => json('artifacts/FB-02/review-decisions-' + part + '.json'));

test('all 60 stories retain verified original marks and add bounded nonoverlapping contextual targets', () => {
  const { pack, learnerProjection, checksum } = candidate;
  const result = applyReadingGlosses(pack, learnerProjection, checksum, manifest, decisions);
  assert.equal(manifest.stories.length, 60);
  assert.ok(manifest.stories.every(s => s.spans.length > 0));
  assert.equal(result.highlightRefs.length - learnerProjection.highlightRefs.length,
    decisions.filter(d => d.decision === 'accept').length);
  for (const story of manifest.stories) {
    const spark = result.sparks.find(s => s.id === story.sparkId);
    const refs = result.highlightRefs.filter(r => r.sparkId === spark.id).sort((a,b) => a.startOffset-b.startOffset);
    for (let i=1; i<refs.length; i++) assert.ok(refs[i-1].endOffset <= refs[i].startOffset);
    for (const span of story.spans) {
      assert.equal([...spark.body].slice(span.startOffset,span.endOffset).join(''), span.surface);
      assert.ok(pack.targets.find(t => t.id === span.targetId).glosses.some(g => g.text === span.gloss));
      assert.ok(span.rightsIds.length && span.evidenceLinkIds.length);
      assert.equal(spark.highlightRefIds.includes(span.id), decisions.find(d => d.id === span.id).decision === 'accept');
    }
  }
  assert.equal(JSON.stringify(result).includes('"languageReview"'), false);
  assert.equal(JSON.stringify(result).includes('"rightsIds"'), false);
});

test('stale meaning, source, version and revoked rights block projection', () => {
  const { pack, learnerProjection, checksum } = candidate;
  const altered = globalThis.structuredClone(manifest);
  altered.stories[0].spans[0].gloss = 'changed';
  assert.throws(() => applyReadingGlosses(pack, learnerProjection, checksum, altered), /Stale/);
  assert.throws(() => applyReadingGlosses(pack, learnerProjection, '0'.repeat(64), manifest), /Stale/);
  const revoked = globalThis.structuredClone(pack);
  const id = manifest.stories[0].spans[0].rightsIds[0];
  revoked.rightsRecords.find(r => r.id === id).status = 'revoked';
  assert.throws(() => applyReadingGlosses(revoked, learnerProjection, checksum, manifest), /rights/);
});

test('missing, duplicate and stale per-span decisions fail closed', () => {
  const { pack, learnerProjection, checksum } = candidate;
  assert.throws(() => applyReadingGlosses(pack, learnerProjection, checksum, manifest, decisions.slice(1)), /Incomplete/);
  const duplicate = globalThis.structuredClone(decisions);
  duplicate[1] = duplicate[0];
  assert.throws(() => applyReadingGlosses(pack, learnerProjection, checksum, manifest, duplicate), /Invalid reading decision/);
  const stale = globalThis.structuredClone(decisions);
  stale[0].spanSha256 = '0'.repeat(64);
  assert.throws(() => applyReadingGlosses(pack, learnerProjection, checksum, manifest, stale), /Invalid reading decision/);
});
