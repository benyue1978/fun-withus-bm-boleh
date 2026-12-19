import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { buildScaffoldHandoff } from './editorial-scaffold-handoff.mjs';
import { currentBeginnerPackChecksum, resolveCurrentBeginnerScaffold } from '../src/learner/current-beginner-scaffolds.ts';

const hash = value => createHash('sha256').update(value).digest('hex');
const check = (condition, message) => { if (!condition) throw new Error(message); };
const candidate = 'artifacts/LANG-FIX-04-BUILD/candidate';
const manifestSha = '639401f51f1dbf4374bac5e6bdab0ce07948acfea3e9fef17396720c420d8781';
const wrapper = 'src/learner/current-beginner-scaffolds.ts';

/** Rebind original scaffolding to the exact successor steps for fresh review. */
export function buildScaffold04(read = file => readFileSync(file)) {
  const manifestBytes = read(candidate + '/manifest.json');
  check(hash(manifestBytes) === manifestSha, 'Stale successor manifest');
  const manifest = JSON.parse(manifestBytes);
  check(manifest.contentChecksum === currentBeginnerPackChecksum, 'Stale successor checksum');
  const packBytes = read(candidate + '/pack.json');
  const packPin = manifest.files.find(f => f.name === 'pack.json')?.sha256;
  check(hash(packBytes) === packPin, 'Stale successor pack');
  const pack = JSON.parse(packBytes);
  const previous = buildScaffoldHandoff(read);
  const puzzle = pack.puzzleInstances.find(p => p.id === 'l01-puzzle');
  check(puzzle?.steps.length === 8, 'Missing successor first lesson');
  const subjects = previous.subjects.map(subject => {
    const step = puzzle.steps.find(s => s.id === subject.id);
    const scaffold = resolveCurrentBeginnerScaffold(currentBeginnerPackChecksum, puzzle.id, subject.id);
    check(step && scaffold && JSON.stringify(scaffold) === JSON.stringify(subject.content.scaffold), 'Missing successor scaffold');
    const oldStep = subject.content.step;
    const expected = subject.id === 'l01-step-4' ? { ...oldStep, prompt: 'Which phrase means “good evening”?' } : oldStep;
    check(JSON.stringify(step) === JSON.stringify(expected), 'Unexpected successor step: ' + subject.id);
    const content = { ...subject.content, scaffold, step };
    return { ...subject, content, contentSha256: hash(JSON.stringify(content)), decisions: {
      language: { decision: 'pending', notes: '' }, culture: { decision: 'pending', notes: '' },
      rights: { decision: 'pending', scope: '', notes: '' },
    } };
  });
  check(resolveCurrentBeginnerScaffold('stale', puzzle.id, 'l01-step-4') === null, 'Unexpected stale binding');
  return { formatVersion: 1, issue: 422, status: 'pending-qualified-review',
    candidateManifestSha256: manifestSha, contentChecksum: currentBeginnerPackChecksum,
    inputs: [{ path: candidate + '/manifest.json', sha256: manifestSha },
      { path: candidate + '/pack.json', sha256: packPin },
      { path: wrapper, sha256: hash(read(wrapper)) },
      { path: 'artifacts/EDIT-SCAFFOLD-01/handoff.json', sha256: hash(read('artifacts/EDIT-SCAFFOLD-01/handoff.json')) },
      ...previous.inputs.filter(i => i.path === 'src/learner/beginner-scaffolds.ts')],
    lessonId: previous.lessonId, subjects };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = 'artifacts/EDIT-SCAFFOLD-04';
  const bytes = Buffer.from(JSON.stringify(buildScaffold04(), null, 2) + '\n');
  if (process.argv.includes('--check')) check(readFileSync(join(output, 'handoff.json')).equals(bytes), 'Stale scaffold handoff');
  else if (process.argv.includes('--write')) {
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, 'handoff.json'), bytes);
  } else throw new Error('Use --check or --write');
}
