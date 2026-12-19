import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import { buildLangFix02, applyAcceptedProposals, BUILD_VERSION } from '../scripts/build-lang-fix-02.mjs';
import { langFixDraft } from '../scripts/export-lang-fix-01.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { rebindLangFix02StorySpans } from '../scripts/lang-fix-02-spans.mjs';
import { applyLangFix02Proposal } from '../scripts/lang-fix-02-transition.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const source = langFixDraft(process.cwd());
const proposals = [...'abcde'].map(letter => read('content/overrides/lang-fix-02-' + letter + '.json'));
const candidate = buildLangFix02();

test('real candidate binds versions, projections, evaluator and sidecars', () => {
  const { pack, projection, reviewedProjection, evaluationManifest, wordChallenges, morphology,
    dialogue, credits, plan, decisions, audit, metadata } = candidate;
  const checksum = packContentChecksum(pack);
  assert.equal(pack.packVersion, BUILD_VERSION);
  assert.equal(metadata.contentChecksum, checksum);
  assert.equal(projection.contentVersionRef.checksum, checksum);
  assert.equal(reviewedProjection.contentVersionRef.checksum, checksum);
  assert.equal(evaluationManifest.contentRef.checksum, checksum);
  assert.equal(morphology.packChecksum, checksum);
  assert.equal(dialogue.packChecksum, checksum);
  assert.equal(credits.contentChecksum, checksum);
  assert.ok(wordChallenges.every(d => d.pack.checksum === checksum && d.pack.packVersion === BUILD_VERSION));
  assert.equal(audit.structuralStatus, 'pass');
  for (const version of pack.contentVersions.filter(v => v.entityType === 'puzzle')) {
    const entity = pack.puzzleInstances.find(p => p.id === version.entityId);
    assert.equal(version.checksum, canonicalChecksum(entity));
  }
  assert.equal(decisions.length, plan.stories.flatMap(s => s.spans).length);
  for (const story of plan.stories) for (const span of story.spans) {
    const decision = decisions.find(d => d.id === span.id);
    assert.equal(decision.bodyChecksum, story.bodyChecksum);
    assert.equal(decision.spanSha256, hash(JSON.stringify(span)));
  }
});

test('provenance and unedited source remain unchanged', () => {
  assert.deepEqual(candidate.pack.sources, source.pack.sources);
  assert.deepEqual(candidate.pack.rightsRecords, source.pack.rightsRecords);
  const note = candidate.pack.linguisticRecords.find(r => r.id === 'l55-t07-ling-2');
  assert.match(note.text, /exactly like that/);
  const evidence = candidate.pack.evidenceLinks.find(r => r.id === 'l55-t07-evidence');
  const original = source.pack.evidenceLinks.find(r => r.id === evidence.id);
  assert.deepEqual(evidence, { ...original, claim: original.claim.replace('proposed gloss: is that really right', 'proposed gloss: exactly like that') });
  assert.match(evidence.claim, /Only the linked components are attested/);
  assert.deepEqual(candidate.credits.entries, read('src/assets/credits/source-credits.json').entries);
  assert.notEqual(candidate.pack, source.pack);
});

test('reject stale, duplicate, unsafe and unsupported transitions', () => {
  const altered = globalThis.structuredClone(proposals);
  altered[0].changes[0].before += ' stale';
  assert.throws(() => applyAcceptedProposals(source.pack, altered), /preimage/);
  const duplicate = globalThis.structuredClone(proposals);
  duplicate[1].changes.push(duplicate[0].changes[0]);
  assert.throws(() => applyAcceptedProposals(source.pack, duplicate), /Duplicate/);
  const unsafe = globalThis.structuredClone(proposals[0]);
  unsafe.changes[0].path = ['__proto__', 'text'];
  assert.throws(() => applyLangFix02Proposal(source.pack, unsafe));
  const badSource = globalThis.structuredClone(source.pack);
  badSource.evidenceLinks[0].claim += ' approved';
  assert.throws(() => applyAcceptedProposals(badSource, proposals), /source/);
  const unexpected = applyLangFix02Proposal(source.pack, proposals[0]);
  unexpected.sparks.find(s => s.id === 'l56-spark').body += ' changed';
  assert.throws(() => rebindLangFix02StorySpans(source.pack, unexpected), /Stale/);
});
