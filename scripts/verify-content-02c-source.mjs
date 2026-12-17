import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';

function pinned(path, hash) {
  const bytes = readFileSync(path);
  if (createHash('sha256').update(bytes).digest('hex') !== hash) throw new Error('Source hash mismatch: ' + path);
  return new Map(bytes.toString('utf8').split(/\r?\n/).filter(Boolean).map(line => {
    const [id, ...text] = line.split('\t');
    return [id, text.join('\t')];
  }));
}
const malay = pinned(process.argv[2], '1a9a73a6d5c4f50b3e8487685d4853f9ba896bc11cff2c67331b16731f8b63b2');
const english = pinned(process.argv[3], '11b6d7820b7a1fa36c19578a0f4bc3ab3baa46392c6c2d5b2e0488e81a1cd5cc');
const locators = JSON.parse(readFileSync('content/public-drafts/content-02c/source-locators.json', 'utf8'));
const sources = JSON.parse(readFileSync('content/public-drafts/content-02c/source-registry.json', 'utf8'));
for (const locator of locators.flatMap(item => [item, ...(item.components ?? [])])) {
  if (locator.sourceId) {
    const source = sources.find(s => s.id === locator.sourceId);
    if (source?.entityUrl) {
      if (!source.entityUrl.includes('revision=') || !/^[a-f0-9]{64}$/.test(source.entitySha256)
        || !locator.locator.includes('sense ')) throw new Error('Unbound lexeme sense: ' + locator.matchedText);
      continue;
    }
    if (!source || !/^Article p\. \d+$/.test(locator.locator) || !source.canonicalUrl.startsWith('https://') ||
      !/^[a-f0-9]{64}$/.test(source.pdfSha256)) throw new Error('Unbound external source: ' + locator.matchedText);
    continue; // Article bytes and occurrences are verified separately.
  }
  const escaped = locator.matchedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!new RegExp('(?<![\\p{L}\\p{M}])' + escaped + '(?![\\p{L}\\p{M}])', 'iu').test(malay.get(locator.sentenceId) ?? '')
    || !english.get(locator.sentenceId)) throw new Error('Unresolved corpus component: ' + locator.matchedText);
}
console.log('CONTENT-02C: corpus occurrences and aligned sentence availability verified. Sense and usage require independent review.');
