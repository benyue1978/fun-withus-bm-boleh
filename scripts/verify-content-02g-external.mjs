import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import process from 'node:process';
import console from 'node:console';

const directory = process.argv[2];
if (!directory) throw new Error('Supply cached source responses named by source ID and .json or .pdf.');
const sources = JSON.parse(readFileSync('content/public-drafts/content-02g/source-registry.json', 'utf8'));
for (const source of sources) {
  const bytes = readFileSync(path.join(directory, source.id + (source.pdfUrl ? '.pdf' : '.json')));
  const expected = source.pdfSha256 ?? source.sha256;
  if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error('Source hash mismatch: ' + source.id);
  if (source.senseId) {
    const entity = JSON.parse(bytes).entities[source.title];
    const sense = entity?.senses.find(s => s.id === source.senseId);
    if (entity?.language !== 'Q9237' || entity?.lastrevid !== source.revision || sense?.glosses?.en?.value !== source.englishGloss)
      throw new Error('Lexeme sense mismatch: ' + source.id);
  }
}
console.log('Pinned external response hashes and Malay lexeme senses verified. Context remains subject to review.');
