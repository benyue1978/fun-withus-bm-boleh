import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { beginnerPackChecksum, resolveBeginnerScaffold } from '../src/learner/beginner-scaffolds.ts';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const check = (condition, message) => { if (!condition) throw new Error(message); };
const historical = 'artifacts/EDIT-CANDIDATE-133';
const candidate = 'artifacts/LANG-FIX-03-BUILD/candidate';
const scaffoldPath = 'src/learner/beginner-scaffolds.ts';
const historicalSha = 'd8aaee0093eb2f5e4aab6c46b7f0d499365ba3ae6b224619dba33de94dc5cb46';
const scaffoldSha = '6e7b993ab619f5c41ae04cbe14649ff74dcdb94640e304265cf4cd113e131bcb';
const candidateSha = 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e';
const pending = () => ({
  language: { decision: 'pending', notes: '' },
  culture: { decision: 'pending', notes: '' },
  rights: { decision: 'pending', scope: '', notes: '' },
});

/** A supplement to the immutable 133 packets, using the runtime resolver as its source. */
export function buildScaffoldHandoff(read = file => readFileSync(file), resolveScaffold = resolveBeginnerScaffold) {
  const pinned = (file, sha) => {
    const bytes = read(file);
    check(hash(bytes) === sha, 'Stale scaffold handoff input: ' + file);
    return bytes;
  };
  pinned(scaffoldPath, scaffoldSha);
  const candidateManifest = JSON.parse(pinned(candidate + '/manifest.json', candidateSha));
  check(candidateManifest.contentChecksum === beginnerPackChecksum, 'Stale scaffold checksum');
  const pack = JSON.parse(pinned(candidate + '/pack.json',
    candidateManifest.files.find(f => f.name === 'pack.json')?.sha256));
  const manifest = JSON.parse(pinned(historical + '/manifest.json', historicalSha));
  check(manifest.contentChecksum === beginnerPackChecksum && manifest.candidateManifestSha256 === candidateSha,
    'Stale historical handoff binding');
  const packetPin = manifest.files.find(f => f.name === 'LANG-01.json');
  const packet = JSON.parse(pinned(historical + '/LANG-01.json', packetPin?.sha256));
  const edition = pack.editions.find(e => e.id === 'l01');
  const lesson = packet.lessons.find(l => l.edition.id === edition?.id);
  const puzzle = pack.puzzleInstances.find(p => p.id === edition?.puzzleInstanceId);
  check(edition && lesson && puzzle?.id === 'l01-puzzle' && puzzle.steps.length === 8, 'Missing first lesson context');
  const subjects = [];
  for (const step of puzzle.steps) {
    const scaffold = resolveScaffold(beginnerPackChecksum, puzzle.id, step.id);
    const original = lesson.subjects.find(s => s.type === 'step' && s.id === step.id);
    const target = lesson.subjects.find(s => s.type === 'target' && s.id === step.targetId);
    check(scaffold && typeof scaffold.clue === 'string' && typeof scaffold.example === 'string'
      && Number.isSafeInteger(scaffold.words) && scaffold.words > 0
      && original && target && JSON.stringify(original.content) === JSON.stringify(step),
      'Missing scaffold context: ' + step.id);
    check(resolveScaffold('stale', puzzle.id, step.id) === null
      && resolveScaffold(beginnerPackChecksum, 'wrong-puzzle', step.id) === null,
    'Unexpected scaffold binding: ' + step.id);
    const content = { scaffold, editionId: edition.id, puzzleId: puzzle.id, step, target: target.content,
      stepSubjectKey: original.key, targetSubjectKey: target.key };
    const references = original.references;
    const key = edition.id + '/beginner-scaffold/' + step.id;
    subjects.push({ key, type: 'beginner-scaffold', id: step.id, content, contentSha256: hash(JSON.stringify(content)),
      references, referencesSha256: hash(JSON.stringify(references)), decisions: pending() });
  }
  check(new Set(subjects.map(s => s.key)).size === 8, 'Duplicate scaffold subject');
  for (const p of pack.puzzleInstances) for (const step of p.steps) {
    if (p.id !== puzzle.id) check(resolveScaffold(beginnerPackChecksum, p.id, step.id) === null,
      'Unexpected scaffold outside first lesson: ' + step.id);
  }
  check(resolveScaffold(beginnerPackChecksum, puzzle.id, '__proto__') === null, 'Unexpected unknown scaffold');
  const output = { formatVersion: 1, issue: 415, status: 'pending-qualified-review',
    candidateManifestSha256: candidateSha, contentChecksum: beginnerPackChecksum,
    inputs: [{ path: scaffoldPath, sha256: scaffoldSha },
      { path: historical + '/manifest.json', sha256: historicalSha },
      { path: historical + '/LANG-01.json', sha256: packetPin.sha256 },
      { path: candidate + '/manifest.json', sha256: candidateSha },
      { path: candidate + '/pack.json', sha256: candidateManifest.files.find(f => f.name === 'pack.json').sha256 }],
    lessonId: edition.id, subjects };
  return output;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = 'artifacts/EDIT-SCAFFOLD-01';
  const bytes = Buffer.from(JSON.stringify(buildScaffoldHandoff(), null, 2) + '\n');
  if (process.argv.includes('--check')) {
    check(readFileSync(join(output, 'handoff.json')).equals(bytes), 'Stale scaffold handoff output');
  } else if (process.argv.includes('--write')) {
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, 'handoff.json'), bytes);
  } else throw new Error('Use --check or --write');
}
