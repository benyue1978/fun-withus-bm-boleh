import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';
import { URL } from 'node:url';
import { buildCredits, generateCredits } from '../scripts/build-source-credits.mjs';

const exceptions = JSON.parse(readFileSync('artifacts/RIGHTS-01/exceptions.json', 'utf8'));
const pack = JSON.parse(readFileSync('artifacts/PACK-04/candidate/pack.json', 'utf8'));
test('credits match the pinned pack and contain only public attribution fields', () => {
  const generated = generateCredits();
  assert.equal(generated, readFileSync('src/assets/credits/source-credits.json', 'utf8'));
  const credits = JSON.parse(generated);
  assert.equal(credits.contentChecksum, '2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c');
  assert.ok(credits.entries.length > 100);
  for (const entry of credits.entries) {
    const fields = ['title', 'creator', 'publisher', 'sourceUrl', 'attribution', 'license', 'licenseUrl'];
    if ('corroboration' in entry) fields.push('corroboration', 'scopeNotice');
    if ('linkNotice' in entry) fields.push('linkNotice');
    assert.deepEqual(Object.keys(entry).sort(), fields.sort());
    if (entry.sourceUrl) assert.equal(new URL(entry.sourceUrl).protocol, 'https:');
    assert.equal(new URL(entry.licenseUrl).hostname, 'creativecommons.org');
    if ('corroboration' in entry) {
      assert.equal(new URL(entry.sourceUrl).hostname, 'pawa.world');
      assert.match(entry.scopeNotice, /excluded/);
      assert.equal(new URL(entry.corroboration.licenseUrl).hostname, 'creativecommons.org');
    }
  }
});

test('rejects unsafe URLs, absent rights, wrong subjects, and unrecognized licenses', () => {
  for (const change of [
    p => { p.sources[0].canonicalUrl = 'javascript:alert(1)'; },
    p => { p.sources[0].canonicalUrl = 'https://github.com.evil.example/a'; },
    p => { p.sources[0].canonicalUrl = 'https://user@github.com/a'; },
    p => { p.rightsRecords[0].status = 'unknown'; },
    p => { p.rightsRecords[0].subjectId = 'other'; },
    p => { p.rightsRecords[0].permittedUses = []; },
    p => { p.rightsRecords[0].licenseOrConsent = 'https://example.org/license'; },
  ]) {
    const copy = globalThis.structuredClone(pack);
    change(copy);
    assert.throws(() => buildCredits(copy, exceptions));
  }
});

test('requires exact rights exceptions and limits the Pawa grant', () => {
  assert.throws(() => buildCredits(pack));
  const credits = buildCredits(pack, exceptions);
  const pawa = credits.entries.find(entry => entry.sourceUrl?.includes('pawa.world'));
  assert.equal(pawa.licenseUrl, 'https://creativecommons.org/licenses/by/4.0/');
  assert.match(pawa.scopeNotice, /Brand name, logo, pet and characters are excluded/);
  const stale = globalThis.structuredClone(exceptions);
  stale.entries[0].recordedLicense = 'https://example.org/';
  assert.throws(() => buildCredits(pack, stale));
  stale.entries[0].recordedLicense = exceptions.entries[0].recordedLicense;
  stale.entries[0].evidenceLinkIds = ['missing'];
  assert.throws(() => buildCredits(pack, stale));
});

test('only links title-matched DOI replacements and rejects unsafe overrides', () => {
  const links = JSON.parse(readFileSync('artifacts/ATTR-01/source-link-overrides.json', 'utf8'));
  const credits = buildCredits(pack, exceptions, links);
  assert.ok(credits.entries.some(entry => entry.linkNotice && entry.sourceUrl?.includes('gaexcellence.com')));
  assert.ok(credits.entries.some(entry => entry.sourceUrl === null));
  assert.ok(credits.entries.every(entry => !entry.sourceUrl || new URL(entry.sourceUrl).hostname !== 'doi.org'));
  const stale = globalThis.structuredClone(links);
  stale.entries[0].primaryUrl = 'https://evil.example/';
  assert.throws(() => buildCredits(pack, exceptions, stale));
  stale.entries[0].primaryUrl = links.entries[0].primaryUrl;
  stale.entries[0].titles = ['wrong title'];
  assert.throws(() => buildCredits(pack, exceptions, stale));
});
