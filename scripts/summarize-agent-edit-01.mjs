import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

const base = 'artifacts/AGENT-EDIT-01/';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => readFileSync(file);
const reports = ['lessons-01-20.md', 'lessons-21-40.md', 'lessons-41-60.md'];
const evidence = [...reports, 'skill-v1.0.0.md', 'correction-recheck.md', 'final-fix-recheck.md',
  'rebuilt-recheck.md', 'gloss-recheck.json', 'skill-iteration-recheck.md', 'gate-recheck.md', 'support-recheck.md', 'rights-gate-recheck.md'];
const overrides = new Map([
  ['l19', 'correction-recheck.md'], ['l25', 'rebuilt-recheck.md'], ['l38', 'rebuilt-recheck.md'],
  ['l43', 'final-fix-recheck.md'], ['l48', 'rebuilt-recheck.md'], ['l59', 'final-fix-recheck.md'],
]);
export function summarizeAgentEdit() {
  const manifest = JSON.parse(read(base + 'candidate/manifest.json'));
  const packBytes = read(base + 'candidate/pack.json');
  if (hash(packBytes) !== manifest.files.find(f => f.name === 'pack.json')?.sha256) throw new Error('Stale pack');
  const pack = JSON.parse(packBytes);
  const decisions = new Map();
  for (const file of reports) {
    const text = read(base + file).toString();
    for (const match of text.matchAll(/^\| (l\d\d) \| (accept|revise|hold) \|/gm)) {
      const [, id, decision] = match;
      if (decisions.has(id)) throw new Error('Duplicate lesson');
      const recheck = overrides.get(id);
      if (decision !== 'accept' && !recheck) throw new Error('Unresolved lesson ' + id);
      decisions.set(id, { id, decision: 'accepted', source: file, ...(recheck ? { recheck } : {}) });
    }
  }
  if (decisions.size !== pack.editions.length || pack.editions.some(e => !decisions.has(e.id)))
    throw new Error('Incomplete lesson coverage');
  return { formatVersion: 1, scope: 'agent-language-editorial-only', packVersion: pack.packVersion,
    contentChecksum: manifest.contentChecksum, packSha256: hash(packBytes),
    skillSha256: hash(read('skills/bm-boleh-malay-editor/SKILL.md')),
    priorSkillSha256: hash(read(base + 'skill-v1.0.0.md')),
    supportSha256: hash(read('content/learner-copy/lesson-support.agent-edit-01.v1.json')),
    evidence: Object.fromEntries(evidence.map(file => [file, hash(read(base + file))])),
    decisions: pack.editions.map(e => decisions.get(e.id)),
    limitations: ['Source and rights claims were not independently verified in full.',
      'Transfer review scope varies by batch; see individual reports.',
      'This record is not public distribution, learner validation or launch authorization.'] };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = JSON.stringify(summarizeAgentEdit(), null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (read(base + 'editorial-summary.json').toString() !== output) throw new Error('Stale editorial summary');
  } else writeFileSync(base + 'editorial-summary.json', output);
}
