import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(path);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('current launch-readiness entry points to the runtime-selected candidate', () => {
  const config = JSON.parse(read('content/local-assembled-candidate.json'));
  const bytes = read(config.manifest);
  assert.equal(hash(bytes), config.sha256);
  const manifest = JSON.parse(bytes);
  const doc = read('docs/planning/launch-readiness.md').toString();
  const current = doc.split('## 当前本地候选')[1].split('## 历史范围')[0];
  assert.ok(current.includes(manifest.packVersion));
  assert.ok(current.includes('../../' + config.manifest));
  assert.ok(doc.includes('公开 beta **未就绪**'));
});
