import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';

const dir = 'content/public-drafts/content-01/';
function readPinned(path, expected) {
  const bytes = readFileSync(path);
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== expected) throw new Error('TALPCo source hash mismatch: ' + path);
  return new Map(bytes.toString('utf8').split(/\r?\n/).filter(Boolean).map(line => {
    const [id, ...text] = line.split(String.fromCharCode(9)); return [id, text.join(String.fromCharCode(9))];
  }));
}
const malay = readPinned(process.argv[2], '1a9a73a6d5c4f50b3e8487685d4853f9ba896bc11cff2c67331b16731f8b63b2');
const english = process.argv[3] ? readPinned(process.argv[3], '11b6d7820b7a1fa36c19578a0f4bc3ab3baa46392c6c2d5b2e0488e81a1cd5cc') : null;
const locators = JSON.parse(readFileSync(dir + 'source-locators.json', 'utf8'));
for (const loc of locators.flatMap(item => [item, ...(item.components ?? []).map(c => ({ ...c, form: item.form, senseStatus: 'component-only' }))])) {
  if (loc.sourceId === 'source-dbp-prpm' && loc.senseStatus === 'lookup-only' && /^https:\/\/prpm(?:v1)?\.dbp\.gov\.my\//.test(loc.locator ?? '')) continue;
  if (['source-jised', 'source-usim', 'source-fatwa'].includes(loc.sourceId) && loc.locator) continue;
  const text = malay.get(loc.sentenceId);
  const escaped = loc.matchedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!text || !new RegExp('(?<![\\p{L}\\p{M}])' + escaped + '(?![\\p{L}\\p{M}])', 'iu').test(text))
    throw new Error('Unresolved source locator for ' + loc.form);
  if (english && ['candidate', 'component-only', 'constructed'].includes(loc.senseStatus)
    && !new RegExp(loc.englishKeywordPattern, 'iu').test(english.get(loc.sentenceId) ?? ''))
    throw new Error('Aligned English keyword missing for ' + loc.form);
}
console.log('Verified ' + (locators.length - locators.filter(l => ['source-jised', 'source-usim', 'source-fatwa'].includes(l.sourceId)).length) + ' corpus locators' + (english ? ' and aligned keyword matches' : '') + ' against pinned files. Semantic review remains open.');
