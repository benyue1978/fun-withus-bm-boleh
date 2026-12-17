import { readFileSync, realpathSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, relative, isAbsolute, join } from 'node:path';
import process from 'node:process';
import console from "node:console";
import { assemblePublicCandidate } from './assemble-public-candidate.mjs';

const [manifestPath, outputPath] = process.argv.slice(2);
if (!manifestPath || !outputPath) {
  console.error('Usage: node tools/content-operations/assemble-public-candidate-cli.mjs MANIFEST NEW_OUTPUT_DIRECTORY');
  process.exit(1);
}
const root = realpathSync(process.cwd());
function readPinnedPath(path) {
  const actual = realpathSync(resolve(root, path));
  const rel = relative(root, actual);
  if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Input outside repository');
  return readFileSync(actual);
}
const entries = JSON.parse(readFileSync(manifestPath, 'utf8')).entries;
const result = assemblePublicCandidate(entries, readPinnedPath);
// Refuse to overwrite existing output. Nothing is written until all checks pass.
mkdirSync(resolve(outputPath));
for (const [name, data] of Object.entries(result)) {
  writeFileSync(join(resolve(outputPath), name + '.json'), JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
}
console.log('Internal candidate assembled. Independent semantic review and public release gates remain required.');
