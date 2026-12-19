import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = value => hash(JSON.stringify(value));
const check = (ok, message) => { if (!ok) throw new Error(message); };
const oldBase = 'artifacts/LANG-FIX-03-BUILD/candidate';
const newBase = 'artifacts/LANG-FIX-04-BUILD/candidate';
const baseline = 'artifacts/EDIT-CANDIDATE-133';
const oldPin = 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e';
const baselinePin = 'd8aaee0093eb2f5e4aab6c46b7f0d499365ba3ae6b224619dba33de94dc5cb46';
const newPin = '639401f51f1dbf4374bac5e6bdab0ce07948acfea3e9fef17396720c420d8781';
const pending = () => ({
  language: { decision: 'pending', notes: '' },
  culture: { decision: 'pending', notes: '' },
  rights: { decision: 'pending', scope: '', notes: '' },
});

export function buildClarityHandoff(read = path => readFileSync(path)) {
  const inputs = [];
  function pinned(path, pin) {
    const bytes = read(path);
    check(hash(bytes) === pin, 'Stale clarity handoff input: ' + path);
    inputs.push({ path, sha256: pin });
    return JSON.parse(bytes);
  }
  const oldManifest = pinned(oldBase + '/manifest.json', oldPin);
  const newManifest = pinned(newBase + '/manifest.json', newPin);
  const history = pinned(baseline + '/manifest.json', baselinePin);
  check(oldManifest.packVersion === '1.3.3' && newManifest.packVersion === '1.3.4'
    && history.candidateManifestSha256 === oldPin, 'Unexpected candidate binding');
  function candidate(base, manifest, name) {
    const pin = manifest.files.find(f => f.name === name)?.sha256;
    check(pin, 'Missing candidate file: ' + name);
    return pinned(base + '/' + name, pin);
  }
  const oldPack = candidate(oldBase, oldManifest, 'pack.json');
  const newPack = candidate(newBase, newManifest, 'pack.json');
  const allowedPackChanges = new Set(['packVersion', 'contentVersions', 'puzzleInstances']);
  for (const key of Object.keys(oldPack)) {
    if (!allowedPackChanges.has(key)) check(digest(oldPack[key]) === digest(newPack[key]), 'Unexpected pack change: ' + key);
  }
  check(Object.keys(oldPack).length === Object.keys(newPack).length, 'Unexpected pack fields');
  const restoredPuzzles = newPack.puzzleInstances.map(puzzle => {
    const prior = oldPack.puzzleInstances.find(p => p.id === puzzle.id);
    check(prior && puzzle.steps.length === prior.steps.length, 'Unexpected puzzle');
    return { ...puzzle, steps: puzzle.steps.map(step => {
      const oldStep = prior.steps.find(s => s.id === step.id);
      check(oldStep, 'Unexpected step');
      return { ...step, prompt: oldStep.prompt };
    }) };
  });
  check(digest(restoredPuzzles) === digest(oldPack.puzzleInstances), 'Unexpected puzzle change');
  const subjects = [];
  const packets = history.files.map(f => pinned(baseline + '/' + f.name, f.sha256));
  const historical = packets.flatMap(p => p.lessons.flatMap(l => l.subjects.map(s => ({ editionId: l.edition.id, subject: s }))));
  const index = new Map(historical.map(x => [x.subject.key, x]));
  check(index.size === historical.length, 'Duplicate historical subject');
  function add(type, id, before, after) {
    const matches = historical.filter(x => x.subject.type === type && x.subject.id === id);
    check(matches.length, 'Missing historical subject: ' + id);
    for (const { editionId, subject } of matches) {
      check(digest(subject.content) === digest(before) && subject.contentSha256 === digest(before),
        'Historical content mismatch: ' + subject.key);
      check(digest(subject.references) === subject.referencesSha256, 'Historical reference mismatch: ' + subject.key);
      const edition = newPack.editions.find(e => e.id === editionId);
      const target = newPack.targets.find(t => t.id === after.targetId);
      check(edition && target, 'Missing subject context: ' + subject.key);
      subjects.push({ key: subject.key, type, id, editionId,
        context: { editionId, puzzleId: edition.puzzleInstanceId, target,
          targetSha256: digest(target) },
        baselineContentSha256: subject.contentSha256,
        content: after, contentSha256: digest(after),
        references: subject.references,
        referencesSha256: subject.referencesSha256,
        decisions: pending() });
    }
  }
  function compare(oldRecords, newRecords, type, allowedField) {
    const before = new Map(oldRecords.map(x => [x.id, x]));
    check(before.size === oldRecords.length && newRecords.length === oldRecords.length
      && new Set(newRecords.map(x => x.id)).size === newRecords.length, 'Record identity mismatch: ' + type);
    for (const after of newRecords) {
      const prior = before.get(after.id);
      check(prior, 'Unknown record: ' + after.id);
      if (digest(prior) === digest(after)) continue;
      const restored = { ...after, [allowedField]: prior[allowedField] };
      check(digest(restored) === digest(prior), 'Unexpected change: ' + after.id);
      add(type, after.id, prior, after);
    }
  }
  compare(oldPack.puzzleInstances.flatMap(p => p.steps), newPack.puzzleInstances.flatMap(p => p.steps), 'step', 'prompt');
  compare(oldPack.reviewPrompts, newPack.reviewPrompts, 'transfer', 'transferContext');
  check(subjects.length === 2 && subjects.map(s => s.id).sort().join(',') === 'l01-step-4,l43-step-2'
    && new Set(subjects.map(s => s.key)).size === subjects.length, 'Invalid changed subjects');
  return { formatVersion: 1, status: 'pending-qualified-review',
    baselineCandidateManifestSha256: oldPin, baselineHandoffManifestSha256: baselinePin,
    candidateManifestSha256: newPin, contentChecksum: newManifest.contentChecksum,
    unchangedPolicy: 'Historical decisions remain bound to 1.3.3. Verify unchanged subject and reference identity before carrying any decision forward. Review all changed subjects and rights independently.',
    inputs, subjects };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = 'artifacts/EDIT-CLARITY-04';
  const bytes = Buffer.from(JSON.stringify(buildClarityHandoff(), null, 2) + '\n');
  if (process.argv.includes('--check')) check(readFileSync(join(output, 'handoff.json')).equals(bytes), 'Stale clarity handoff output');
  else if (process.argv.includes('--write')) {
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, 'handoff.json'), bytes);
  } else throw new Error('Use --check or --write');
}
