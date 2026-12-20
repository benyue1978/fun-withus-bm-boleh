import { Buffer } from 'node:buffer';
import process from 'node:process';
import { URL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
export const sourcePath = 'artifacts/AGENT-EDIT-01/candidate/dialogue-practice.json';
export const outputPath = 'artifacts/RELEASE-DIALOGUE-FIX-01/dialogue-practice.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export function transform(bytes) {
  if (sha(bytes) !== '56783e98306a85555fdc6acb6d4cd2e9532250c60e35ef81462bace898339440') throw Error('Unexpected source revision');
  const source = bytes.toString('utf8');
  const data = JSON.parse(source);
  const choice = data.lessons.find(x => x.editionId === 'l50').nodes.find(x => x.id === 'start').choices[0];
  if (choice.text !== 'Saya mahu pergi ke taman.') throw Error('Unexpected opening');
  const before = '"text":"Saya mahu pergi ke taman."';
  const after = '"text":"Saya mahu menonton filem di pawagam."';
  if (source.split(before).length !== 2) throw Error('Ambiguous replacement');
  return Buffer.from(source.replace(before, after));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = transform(readFileSync(new URL(sourcePath, root)));
  const path = new URL(outputPath, root);
  if (process.argv.includes('--check')) {
    if (!readFileSync(path).equals(output)) throw Error('Output differs');
  } else writeFileSync(path, output);
  process.stdout.write(sha(output) + '\n');
}
