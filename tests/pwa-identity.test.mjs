import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = process.env.PWA_ASSET_DIR || 'public';
const manifest = JSON.parse(readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));

test('manifest has installable raster sizes and a separate maskable icon', () => {
  for (const [size, purpose] of [[192, 'any'], [512, 'any'], [512, 'maskable']]) {
    const icon = manifest.icons.find(i => i.sizes === size + 'x' + size && i.purpose === purpose);
    assert.ok(icon);
    assert.equal(icon.type, 'image/png');
    assert.match(icon.src, /^\.\/icons\/[a-z0-9-]+\.png$/);
    const bytes = readFileSync(path.join(root, icon.src));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR');
    assert.equal(bytes.readUInt32BE(16), size);
    assert.equal(bytes.readUInt32BE(20), size);
  }
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
});

test('apple icon and canonical maskable artwork exist', () => {
  const apple = readFileSync(path.join(root, 'icons/apple-touch-icon.png'));
  assert.equal(apple.readUInt32BE(16), 180);
  assert.equal(apple.readUInt32BE(20), 180);
  if (!process.env.PWA_ASSET_DIR) {
    const svg = readFileSync(path.join(root, 'icons/app-icon-maskable.svg'), 'utf8');
    assert.match(svg, /<rect width="64" height="64" fill=/);
  }
});
