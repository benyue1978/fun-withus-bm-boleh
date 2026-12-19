import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { prepareAssembledInternalPack, prepareProductionPack } from './production-pack.mjs';
import { curriculumTemplatePlan } from '../tools/content-operations/curriculum-template-plan.mjs';
import { verifyRel05CurrentPin, verifyRel05OriginalConfig } from './rel-05-config-transition.mjs';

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
    const currentPins = new Set([
      'content/local-assembled-candidate.json', 'src/components/JourneyEditionPlayer.tsx',
      'src/components/LessonWarmup.tsx',
      'src/components/LessonProductivePractice.tsx',
      'docs/planning/public-launch.md', 'docs/planning/launch-readiness.md', 'docs/planning/00-mvp-charter.md',
    ]);
    if (currentPins.has(value.path)) {
      verifyRel05CurrentPin(read(value.path), value);
      if (value.path === 'content/local-assembled-candidate.json')
        verifyRel05OriginalConfig(read('artifacts/REL-05/local-assembled-candidate.original.json'), value);
    } else assert(hash(read(value.path)) === value.sha256, 'Working tree pin mismatch: ' + value.path);
    if (args.has('--git') && value.revision) {
      assert(/^[a-f0-9]{40}$/.test(value.revision), 'Invalid revision');
      const bytes = execFileSync('git', ['show', value.revision + ':' + value.path], { cwd: root, maxBuffer: 32 * 1024 * 1024 });
      assert(hash(bytes) === value.sha256, 'Git pin mismatch: ' + value.path);
    }
  }
  for (const child of Object.values(value)) verifyPins(child);
}

verifyPins(ledger);
const sums = read('artifacts/REL-05/SHA256SUMS').toString('utf8').trim().split('\n');
const expectedSumFiles = new Set(['eligibility.json', 'build-files.json']);
for (const line of sums) {
  const match = /^([a-f0-9]{64}) {2}(eligibility\.json|build-files\.json)$/.exec(line);
  assert(match && expectedSumFiles.delete(match[2]), 'Invalid checksum record');
  assert(hash(read('artifacts/REL-05/' + match[2])) === match[1], 'Checksum mismatch: ' + match[2]);
}
assert(expectedSumFiles.size === 0, 'Missing checksum record');
assert(ledger.issue === 296 && ledger.formatVersion === 1, 'Unexpected ledger');
assert(ledger.decision.localInternalEvaluation === 'accepted' &&
  ledger.decision.publicBeta === 'blocked' && !ledger.decision.launchAuthorized &&
  !ledger.decision.deploymentAuthorized && !ledger.decision.publicDistributionAuthorized,
'Public authorization must remain blocked');
if (args.has('--git')) {
  for (const dependency of ledger.dependencies) {
    for (const [ancestor, descendant] of [[dependency.head, dependency.merge], [dependency.merge, ledger.baseline]]) {
      assert(/^[a-f0-9]{40}$/.test(ancestor) && /^[a-f0-9]{40}$/.test(descendant), 'Invalid dependency revision');
      execFileSync('git', ['merge-base', '--is-ancestor', ancestor, descendant], { cwd: root });
    }
  }
}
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
assert(ledger.scopeAlignment.status === 'mapped-for-internal-review' && ledger.scopeAlignment.interactiveTemplates === counts.size &&
  ledger.scopeAlignment.independentPerLessonWarmup && ledger.scopeAlignment.independentPerLessonActiveUse,
  'Scope alignment decision must remain open');
const blueprintRows = read('docs/curriculum/blueprint.md').toString('utf8').split('\n')
  .filter(line => /^\| L\d\d \|/.test(line))
  .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
const categories = ledger.scopeAlignment.categories;
const descriptors = json('artifacts/PACK-04/candidate/wordChallenges.json');
assert(blueprintRows.length === scope.lessons && curriculumTemplatePlan.length === scope.lessons &&
  categories.length >= ledger.scopeAlignment.plannedGameplayRange[0] &&
  categories.length <= ledger.scopeAlignment.plannedGameplayRange[1], 'Gameplay mapping incomplete');
const actualCategories = new Map();
for (const [index, row] of blueprintRows.entries()) {
  const editionId = row[0].toLowerCase();
  const label = row[index < scope.lessons - scope.synthesisLessons ? 5 : 4];
  const category = categories.find(item => item.blueprintLabel === label);
  const plan = curriculumTemplatePlan.find(item => item.editionId === editionId);
  const puzzle = pack.puzzleInstances.find(item => item.editionId === editionId);
  assert(category && plan && puzzle && category.templates.includes(plan.templateId) &&
    puzzle.templateRef.id === plan.templateId, 'Gameplay template mismatch: ' + editionId);
  if (plan.challengeKind) {
    const descriptor = descriptors.find(item => item.editionId === editionId);
    assert(descriptor?.kind === plan.challengeKind && descriptor.puzzleId === puzzle.id,
      'Word challenge mismatch: ' + editionId);
  }
  actualCategories.set(label, (actualCategories.get(label) ?? 0) + 1);
}
assert(actualCategories.size === categories.length &&
  categories.every(item => actualCategories.get(item.blueprintLabel) === item.lessons), 'Gameplay count mismatch');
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
    // REL-05 pins the pre-FB-02 projection. Verify that historical baseline
    // without the later reading overlay, which has its own tests and pins.
    const config = json('artifacts/REL-05/local-assembled-candidate.original.json');
    const result = prepareAssembledInternalPack(read(config.manifest), config.sha256, read);
    assert(result.metadata.contentChecksum === ledger.candidate.canonicalChecksum, 'Runtime checksum mismatch');
    for (const expected of ledger.candidate.runtimeAssets) {
      assert(result.assets.some(asset => asset.sha256 === expected.sha256 &&
        hash(asset.bytes) === expected.sha256 && asset.path.includes('/' + expected.name + '-')),
      'Runtime asset mismatch: ' + expected.name);
    }
    const current = await prepareProductionPack(root, 'local-assembled');
    assert(current.metadata.contentChecksum === 'c698520b69344b3d563dab89aae09e8dedd401f78ab15467990b278785c0bc88',
      'Corrected runtime checksum mismatch');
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
