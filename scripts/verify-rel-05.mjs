import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { prepareProductionPack } from './production-pack.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = new Set(process.argv.slice(2));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = relative => readFileSync(path.join(root, relative));
const json = relative => JSON.parse(read(relative));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const ledger = json('artifacts/REL-05/eligibility.json');

function verifyPins(value) {
  if (!value || typeof value !== 'object') return;
  if (typeof value.path === 'string' && typeof value.sha256 === 'string') {
    assert(!path.isAbsolute(value.path) && !value.path.split('/').includes('..'), 'Unsafe path');
    assert(hash(read(value.path)) === value.sha256, 'Working tree pin mismatch: ' + value.path);
    if (args.has('--git') && value.revision) {
      assert(/^[a-f0-9]{40}$/.test(value.revision), 'Invalid revision');
      const bytes = execFileSync('git', ['show', value.revision + ':' + value.path], { cwd: root, maxBuffer: 32 * 1024 * 1024 });
      assert(hash(bytes) === value.sha256, 'Git pin mismatch: ' + value.path);
    }
  }
  for (const child of Object.values(value)) verifyPins(child);
}

verifyPins(ledger);
assert(ledger.issue === 296 && ledger.formatVersion === 1, 'Unexpected ledger');
assert(ledger.decision.localInternalEvaluation === 'accepted' &&
  ledger.decision.publicBeta === 'blocked' && !ledger.decision.launchAuthorized &&
  !ledger.decision.deploymentAuthorized && !ledger.decision.publicDistributionAuthorized,
'Public authorization must remain blocked');
assert(ledger.gates.every(gate => gate.status === 'pending' || gate.status === 'blocked'),
  'Unexpected public gate approval');
const pack = json('artifacts/PACK-04/candidate/pack.json');
const scope = ledger.scope;
assert(pack.editions.length === scope.lessons && pack.arcs.length === scope.sevenLessonArcs &&
  pack.targets.length === scope.uniqueTargets && pack.linguisticRecords.length === scope.linguisticRecords &&
  pack.reviewPrompts.length === scope.transferPrompts && pack.sparks.length === scope.sparks &&
  pack.templates.length === scope.templates &&
  pack.puzzleInstances.reduce((sum, puzzle) => sum + puzzle.steps.length, 0) === scope.steps,
'Scope mismatch');
const counts = new Map();
for (const puzzle of pack.puzzleInstances) {
  const key = puzzle.templateRef.id;
  counts.set(key, (counts.get(key) ?? 0) + 1);
}
assert(counts.size === scope.templates && [...counts.values()].every(count => count === scope.lessonsPerTemplate),
  'Template distribution mismatch');
assert(ledger.scopeAlignment.status === 'decision-required' && ledger.scopeAlignment.interactiveTemplates === counts.size,
  'Scope alignment decision must remain open');
assert(pack.contentVersions.some(version => version.checksum === ledger.candidate.canonicalChecksum),
  'Canonical checksum not bound');
const build = json(ledger.candidate.buildFiles.path);
assert(build.files.length === build.fileCount && hash(Buffer.from(JSON.stringify(build.files))) === build.treeSha256,
  'Build tree record mismatch');

if (args.has('--guard')) {
  const keys = ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV'];
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    for (const key of keys) delete process.env[key];
    const result = await prepareProductionPack(root, 'local-assembled');
    assert(result.metadata.contentChecksum === ledger.candidate.canonicalChecksum, 'Runtime checksum mismatch');
    for (const expected of ledger.candidate.runtimeAssets) {
      assert(result.assets.some(asset => asset.sha256 === expected.sha256 &&
        hash(asset.bytes) === expected.sha256 && asset.path.includes('/' + expected.name + '-')),
      'Runtime asset mismatch: ' + expected.name);
    }
    for (const key of keys) {
      process.env[key] = '1';
      let rejected = false;
      try { await prepareProductionPack(root, 'local-assembled'); }
      catch (error) { rejected = /not authorized for Vercel/.test(error.message); }
      delete process.env[key];
      assert(rejected, 'Hosted guard failed: ' + key);
    }
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
}

if (args.has('--dist')) {
  const walk = relative => readdirSync(path.join(root, 'dist', relative), { withFileTypes: true })
    .flatMap(entry => {
      const name = relative ? relative + '/' + entry.name : entry.name;
      return entry.isDirectory() ? walk(name) : [name];
    });
  const files = walk('').sort().map(name => {
    const bytes = read('dist/' + name);
    return { path: name, bytes: bytes.length, sha256: hash(bytes) };
  });
  assert(JSON.stringify(files) === JSON.stringify(build.files), 'Built files differ from recorded fixed-ID build');
}
process.stdout.write('REL-05 verification passed' + (args.size ? ' (' + [...args].join(', ') + ')' : '') + '\n');
