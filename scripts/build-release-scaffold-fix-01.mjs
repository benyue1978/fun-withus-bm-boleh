import { Buffer } from 'node:buffer';
import process from 'node:process';
import { URL } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const manifestPath = 'artifacts/AGENT-EDIT-01/candidate/manifest.json';
const packPath = 'artifacts/AGENT-EDIT-01/candidate/pack.json';
const supportPath = 'content/learner-copy/lesson-support.agent-edit-01.v1.json';
const historyPath = 'artifacts/EDIT-SCAFFOLD-04/handoff.json';
const pins = {
  [manifestPath]: 'f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334',
  [supportPath]: '3a1dc27d42c6d8a0d89c4eec90d1b5735e7ce25cfaac076bc60d75de835c41e3',
  [historyPath]: '72a2ef6905fdb933bfe43fa7b67b3efb42ac5d890e1beebe8068a1d72c862828',
};
const checksum = '027673f6c70889580a54bb554864fc1a50b96aa2b2b36ba06ad00b9ed4a803ce';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const check = (ok, message) => { if (!ok) throw Error(message); };

export function buildReleaseScaffoldFix(read = path => readFileSync(new URL(path, root))) {
  const inputs = [];
  const load = (path, pin) => {
    const bytes = read(path);
    check(hash(bytes) === pin, 'Unexpected revision: ' + path);
    inputs.push({ path, sha256: pin });
    return JSON.parse(bytes);
  };
  const manifest = load(manifestPath, pins[manifestPath]);
  check(manifest.packVersion === '1.3.5' && manifest.contentChecksum === checksum, 'Wrong candidate');
  const pack = load(packPath, manifest.files.find(f => f.name === 'pack.json')?.sha256);
  const support = load(supportPath, pins[supportPath]);
  const history = load(historyPath, pins[historyPath]);
  check(support.contentChecksum === checksum && support.packVersion === '1.3.5', 'Wrong support binding');
  const puzzle = pack.puzzleInstances.find(p => p.id === 'l01-puzzle');
  check(puzzle?.steps.length === 8 && history.subjects.length === 8, 'Incomplete lesson');
  const subjects = history.subjects.map((old, index) => {
    const id = 'l01-step-' + (index + 1);
    const step = puzzle.steps.find(s => s.id === id);
    const scaffold = support.scaffolds[id];
    check(old.id === id && step && scaffold, 'Missing subject: ' + id);
    check(JSON.stringify(step) === JSON.stringify(old.content.step), 'Step differs: ' + id);
    const example = id === 'l01-step-8' ? scaffold.form + ' ' + scaffold.meaning + '.' :
      scaffold.form + ' means ' + scaffold.meaning + '.';
    check(scaffold.clue === old.content.scaffold.clue && scaffold.words === old.content.scaffold.words &&
      example === old.content.scaffold.example && scaffold.formLocale === 'ms-MY' && scaffold.meaningLocale === 'en',
    'Scaffold differs: ' + id);
    const content = { ...old.content, step, scaffold };
    return { key: old.key, id, content, contentSha256: hash(JSON.stringify(content)),
      decisions: { language: { decision: 'pending', notes: '' }, culture: { decision: 'pending', notes: '' },
        rights: { decision: 'pending', scope: '', notes: '' } } };
  });
  return { formatVersion: 1, issue: 437, status: 'pending-qualified-review', contentChecksum: checksum,
    inputs, lessonId: 'l01', subjects };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = new URL('artifacts/RELEASE-SCAFFOLD-FIX-01/', root);
  const bytes = Buffer.from(JSON.stringify(buildReleaseScaffoldFix(), null, 2) + '\n');
  if (process.argv.includes('--check')) {
    check(readFileSync(new URL('handoff.json', output)).equals(bytes), 'Stale handoff');
  } else if (process.argv.includes('--write')) {
    mkdirSync(output, { recursive: true });
    writeFileSync(new URL('handoff.json', output), bytes);
  } else throw Error('Use --check or --write');
  process.stdout.write(hash(bytes) + '\n');
}
