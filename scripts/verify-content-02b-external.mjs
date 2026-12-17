import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import path from 'node:path';

const registry = JSON.parse(readFileSync('content/public-drafts/content-02b/source-registry.json', 'utf8'));
const directory = process.argv[2];
if (!directory) throw new Error('Supply a directory of pinned JSON responses named by source ID.');
for (const source of registry) {
  const bytes = readFileSync(path.join(directory, source.id + '.json'));
  const data = JSON.parse(bytes);
  const text = source.hashScope === 'wikitext-utf8' ? data.source : bytes.toString('utf8');
  const hash = createHash('sha256').update(text).digest('hex');
  if (hash !== source.sha256) throw new Error('Source hash mismatch: ' + source.id);
  if (source.hashScope === 'wikitext-utf8' && data.id !== source.revision)
    throw new Error('Source revision mismatch: ' + source.id);
  if (source.concept) {
    const conceptBytes = readFileSync(path.join(directory, source.concept.id + '.json'));
    if (createHash('sha256').update(conceptBytes).digest('hex') !== source.concept.sha256 ||
      !text.includes(source.concept.id) ||
      JSON.parse(conceptBytes).entities[source.concept.id].descriptions.en.value !== source.concept.description)
      throw new Error('Linked concept mismatch: ' + source.id);
  }
  for (const token of source.evidenceTokens) {
    if (!text.includes(token)) throw new Error('Missing evidence token: ' + source.id + ' ' + token);
  }
}
console.log('Pinned external source responses and lexical evidence tokens verified. Contextual sense remains subject to review.');
