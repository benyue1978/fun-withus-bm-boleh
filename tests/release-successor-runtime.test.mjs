import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { test } from 'node:test';
import { createReleasePacket } from '../scripts/verify-release-packet-01.mjs';
import { prepareReleaseSuccessor01Local, prepareProductionPack } from '../scripts/production-pack.mjs';

test('successor runtime uses the coherent candidate and bound support', async () => {
  const candidate = await prepareProductionPack(process.cwd(), 'release-successor-01');
  const pack = JSON.parse(readFileSync('artifacts/RELEASE-REVIEWED-01/candidate/pack.json'));
  assert.equal(candidate.metadata.packVersion, '1.3.6');
  assert.equal(candidate.lessonSupport.contentChecksum, candidate.metadata.contentChecksum);
  assert.equal(candidate.localPractice.dialogue.packChecksum, candidate.metadata.contentChecksum);
  assert.equal(candidate.localPractice.dialogue.lessons.find(l => l.editionId === 'l50')
    .nodes.find(n => n.id === 'start').choices[0].text, 'Saya mahu menonton filem di pawagam.');
  assert.equal(pack.targets.find(t => t.id === 'l24-t02').glosses[0].text, 'short');
  assert.equal(pack.targets.find(t => t.id === 'l53-t05').glosses[0].text, 'had just');
  assert.equal((await prepareProductionPack(process.cwd())).metadata.packVersion, '1.3.4');
});

test('successor rejects every hosted marker', () => {
  const markers = ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV'];
  const original = Object.fromEntries(markers.map(key => [key, process.env[key]]));
  try {
    for (const key of markers) delete process.env[key];
    for (const key of markers) {
      process.env[key] = '1';
      assert.throws(() => prepareReleaseSuccessor01Local(process.cwd()), /not authorized for Vercel/);
      delete process.env[key];
    }
  } finally {
    for (const key of markers) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});

test('release handoff is current and remains unapproved', () => {
  const packet = createReleasePacket();
  assert.deepEqual(packet, JSON.parse(readFileSync('artifacts/RELEASE-PACKET-01/manifest.json')));
  assert.equal(packet.status, 'blocked');
  assert.equal(packet.deploymentAuthorized, false);
});
