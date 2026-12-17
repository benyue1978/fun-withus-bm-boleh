import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateRightsExceptions } from '../tools/source-rights/exceptions.mjs';

const pack = readFileSync(new URL('../artifacts/PACK-04/candidate/pack.json', import.meta.url));
const exceptions = readFileSync(new URL('../artifacts/RIGHTS-01/exceptions.json', import.meta.url));

test('pinned source exception covers the affected evidence without granting clearance', () => {
  assert.deepEqual(validateRightsExceptions(pack, exceptions), {
    packChecksum: '2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c',
    exceptions: 1, publicClearance: false,
  });
});
test('modified candidate or exception fails closed', () => {
  assert.throws(() => validateRightsExceptions(Buffer.concat([pack, Buffer.from(' ')]), exceptions), /STALE-PIN/);
  assert.throws(() => validateRightsExceptions(pack, Buffer.concat([exceptions, Buffer.from(' ')])), /STALE-PIN/);
});
