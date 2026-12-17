import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL, URL } from 'node:url';
import process from 'node:process';
import console from 'node:console';
import { packContentChecksum } from './canonical-content.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = {
  manifest: 'dd59ba3d23dccacf970c1ea29c8485e7d44d5ec6327a4620302b0de970339aff',
  pack: '2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e',
  links: '337f5385ff29b2c639558822275402f784a31e7084afe00f3811dfbecab1d6d7',
  exceptions: 'e0b88bb4d697532c159bd89ac13a191ad7dfec969c75ff4a38fae4155fd34dbf',
  adaptations: '7e9fcc57579afc6c09fe447f6cc0114c64a352672df63789c4ab6e6ecd6a0683',
  checksum: '2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c',
};
const hosts = new Set(['github.com', 'doi.org', 'gaexcellence.com', 'ptsldigital.ukm.edu.my',
  'magiex.my', 'pawa.world', 'www.wikidata.org', 'en.wiktionary.org', 'upload.wikimedia.org',
  'apics-online.info', 'www.ukm.my']);
const licenses = new Map([
  ['https://creativecommons.org/licenses/by/4.0/', ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']],
  ['https://creativecommons.org/licenses/by/4.0/legalcode', ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']],
  ['https://creativecommons.org/licenses/by-sa/4.0/', ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/']],
  ['https://creativecommons.org/publicdomain/zero/1.0/', ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/']],
  ['https://creativecommons.org/publicdomain/mark/1.0/', ['Public Domain Mark 1.0', 'https://creativecommons.org/publicdomain/mark/1.0/']],
]);

export function buildCredits(pack, exceptions = { formatVersion: 1, packChecksum: packContentChecksum(pack), entries: [] },
  links = { formatVersion: 1, packChecksum: packContentChecksum(pack), entries: [] }) {
  const rights = new Map(pack.rightsRecords.map(record => [record.id, record]));
  if (rights.size !== pack.rightsRecords.length) throw Error('Duplicate rights record');
  if (exceptions.formatVersion !== 1 || exceptions.packChecksum !== packContentChecksum(pack) || !Array.isArray(exceptions.entries))
    throw Error('Invalid rights exceptions');
  if (links.formatVersion !== 1 || links.packChecksum !== exceptions.packChecksum || !Array.isArray(links.entries))
    throw Error('Invalid source link records');
  const linkMap = new Map();
  for (const link of links.entries) {
    const original = new URL(link.recordedUrl), primary = new URL(link.primaryUrl);
    if (original.origin !== 'https://doi.org' || linkMap.has(original.href)
      || primary.protocol !== 'https:' || primary.username || primary.password || primary.port
      || !['gaexcellence.com', 'www.gaexcellence.com', 'academicinspired.com'].includes(primary.hostname)
      || !Array.isArray(link.titles) || !link.titles.length) throw Error('Unsafe source link override');
    linkMap.set(original.href, { url: primary.href, titles: link.titles });
  }
  const usedLinks = new Set();
  const overrides = new Map(exceptions.entries.map(entry => [entry.rightsRecordId, entry]));
  if (overrides.size !== exceptions.entries.length) throw Error('Duplicate rights exception');
  const usedOverrides = new Set();
  const entries = new Map();
  for (const source of pack.sources) {
    const url = new URL(source.canonicalUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !hosts.has(url.hostname))
      throw Error('Unsafe source URL: ' + source.id);
    const link = linkMap.get(url.href);
    if (link && !link.titles.includes(source.title.toLowerCase())) throw Error('Source link title mismatch: ' + source.id);
    if (link) usedLinks.add(url.href);
    const pinnedWiki =
      (url.hostname === 'en.wiktionary.org' && url.pathname === '/w/index.php'
        && /^\d+$/.test(url.searchParams.get('oldid') ?? '')) ||
      (url.hostname === 'www.wikidata.org' &&
        ((url.pathname === '/w/index.php' && /^\d+$/.test(url.searchParams.get('oldid') ?? '')) ||
        (/^\/wiki\/Special:EntityData\/L\d+\.json$/.test(url.pathname)
          && /^\d+$/.test(url.searchParams.get('revision') ?? ''))));
    const pinnedCorpus = url.href === 'https://github.com/matbahasa/TALPCo/blob/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt'
      || url.href === 'https://github.com/matbahasa/TALPCo/tree/eb4746249830e2c0a8b192a464a74616da3e0453';
    const scopedPrimary = url.hostname === 'pawa.world' && overrides.has(source.rightsRecordIds[0]);
    const sourceUrl = link?.url ?? (pinnedWiki || pinnedCorpus || scopedPrimary ? url.href : null);
    if (!source.title?.trim() || !source.creatorAttribution?.trim() || !source.rightsRecordIds?.length)
      throw Error('Incomplete source: ' + source.id);
    for (const id of source.rightsRecordIds) {
      const right = rights.get(id);
      if (!right || right.subjectType !== 'sourceRecord' || right.subjectId !== source.id
        || right.status !== 'eligible' || !right.permittedUses?.includes('learner-projection')
        || !right.attribution?.trim()) throw Error('Unusable rights record: ' + id);
      const license = licenses.get(right.licenseOrConsent);
      if (!license) throw Error('Unrecognized license: ' + id);
      const override = overrides.get(id);
      // Pawa's grant covers specified material only. Require the scoped
      // correction before displaying its recorded license.
      if (url.hostname === 'pawa.world' && !override) throw Error('Missing rights exception: ' + id);
      let entry = { title: source.title, creator: source.creatorAttribution, publisher: source.publisher,
        sourceUrl, attribution: right.attribution, license: license[0], licenseUrl: license[1] };
      if (link) entry.linkNotice = 'Title-matched primary location.';
      if (override) {
        if (override.sourceId !== source.id || override.recordedLicense !== right.licenseOrConsent
          || override.disposition !== 'page-grant-scoped' || !override.evidenceLinkIds?.length
          || !override.evidenceLinkIds.every(eid => pack.evidenceLinks.some(link => link.id === eid && link.sourceId === source.id)))
          throw Error('Invalid rights exception: ' + id);
        const corroboration = override.corroboration;
        const corroborationUrl = new URL(corroboration?.url);
        const corroborationLicense = licenses.get(corroboration?.license);
        if (corroborationUrl.protocol !== 'https:' || corroborationUrl.hostname !== 'ms.wiktionary.org'
          || corroborationUrl.username || corroborationUrl.password || corroborationUrl.port
          || !corroborationLicense || !corroboration.title?.trim()) throw Error('Unsafe corroboration: ' + id);
        const scope = override.scope;
        if (JSON.stringify(scope?.included) !== JSON.stringify(['paper questions', 'answer key', 'images'])
          || JSON.stringify(scope?.excluded) !== JSON.stringify(['Pawa name', 'logo', 'pet', 'characters'])
          || scope.attribution !== 'Pawa (pawa.world)' || url.hostname !== 'pawa.world')
          throw Error('Unrecognized scoped grant: ' + id);
        entry = { ...entry, attribution: scope.attribution,
          scopeNotice: 'Recorded CC BY 4.0 covers paper questions, answer key and images. Brand name, logo, pet and characters are excluded. Used for lexical lookup.',
          corroboration: { title: corroboration.title, url: corroborationUrl.href,
            license: corroborationLicense[0], licenseUrl: corroborationLicense[1] } };
        usedOverrides.add(id);
      }
      entries.set(JSON.stringify(entry), entry);
    }
  }
  if (usedLinks.size !== linkMap.size) throw Error('Unmatched source link override');
  if (usedOverrides.size !== overrides.size) throw Error('Unmatched rights exception');
  const sorted = [...entries.values()].sort((a, b) => {
    const x = JSON.stringify([a.title, a.creator, a.sourceUrl, a.attribution]);
    const y = JSON.stringify([b.title, b.creator, b.sourceUrl, b.attribution]);
    return x < y ? -1 : x > y ? 1 : 0;
  });
  return { formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: packContentChecksum(pack), entries: sorted };
}

export function generateCredits() {
  const readPinned = (path, expected) => {
    const bytes = readFileSync(path);
    if (hash(bytes) !== expected) throw Error('Stale source pin: ' + path);
    return JSON.parse(bytes);
  };
  const config = JSON.parse(readFileSync('content/local-assembled-candidate.json'));
  if (config.sha256 !== pins.manifest || config.manifest !== 'artifacts/PACK-04/candidate-manifest.json')
    throw Error('Candidate configuration changed');
  readPinned(config.manifest, pins.manifest);
  const pack = readPinned('artifacts/PACK-04/candidate/pack.json', pins.pack);
  const exceptions = readPinned('artifacts/RIGHTS-01/exceptions.json', pins.exceptions);
  const links = readPinned('artifacts/ATTR-01/source-link-overrides.json', pins.links);
  const credits = buildCredits(pack, exceptions, links);
  const adaptations = readPinned('artifacts/PACK-04/candidate/adaptations.json', pins.adaptations);
  const formats = new Map([['word-form-meaning.v1', 'word meaning'], ['situation-register.v1', 'situational choice'],
    ['sentence-ordering.v1', 'sentence ordering']]);
  credits.formatChanges = adaptations.map(({ editionId, puzzleId, from, to }) => {
    const puzzle = pack.puzzleInstances.find(item => item.id === puzzleId && item.editionId === editionId);
    if (!/^l\d{2}$/.test(editionId) || !puzzle || puzzle.templateRef.id !== to || !formats.has(from) || !formats.has(to))
      throw Error('Invalid exercise adaptation');
    return { lesson: Number(editionId.slice(1)), from: formats.get(from), to: formats.get(to) };
  });
  if (credits.contentChecksum !== pins.checksum) throw Error('Candidate checksum mismatch');
  return JSON.stringify(credits, null, 2) + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = 'src/assets/credits/source-credits.json';
  const bytes = generateCredits();
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== bytes) throw Error('Generated credits are stale');
    console.log('Source credits match the pinned candidate');
  } else writeFileSync(path, bytes);
}
