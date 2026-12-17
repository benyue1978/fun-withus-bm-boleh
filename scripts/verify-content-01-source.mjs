import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';

const dir = 'content/public-drafts/content-01/';
const bytes = readFileSync(process.argv[2]);
const sha = createHash('sha256').update(bytes).digest('hex');
if (sha !== '1a9a73a6d5c4f50b3e8487685d4853f9ba896bc11cff2c67331b16731f8b63b2')
  throw new Error('TALPCo source hash mismatch');
const lines = new Map(bytes.toString('utf8').split(/\r?\n/).filter(Boolean).map(line => {
  const [id, ...text] = line.split(String.fromCharCode(9)); return [id, text.join(String.fromCharCode(9))];
}));
const locators = JSON.parse(readFileSync(dir + 'source-locators.json', 'utf8'));
for (const loc of locators) {
  const text = lines.get(loc.sentenceId);
  const escaped = loc.matchedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!text || !new RegExp('(?<![\\p{L}\\p{M}])' + escaped + '(?![\\p{L}\\p{M}])', 'iu').test(text))
    throw new Error('Unresolved source locator for ' + loc.form);
}
console.log('Verified ' + locators.length + ' lexical locators against the pinned TALPCo file.');
