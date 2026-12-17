import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));
const statuses = new Set(['eligible', 'pending', 'unknown', 'revoked', 'expired']);
export function validateCatalog(data) {
  const errors = [];
  const ids = new Set();
  const sourceIds = new Set();
  function idCheck(id) {
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) errors.push('invalid ID');
    if (ids.has(id)) errors.push('duplicate ID: ' + id);
    ids.add(id);
  }
  function link(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error();
    } catch { errors.push('invalid HTTPS URL: ' + value); }
  }
  if (data.version !== '1.0.0' || data.issue !== 241 || data.backlog !== 'CONTENT-OPS-06') errors.push('invalid catalog identity');
  for (const s of data.sources) {
    idCheck(s.id);
    sourceIds.add(s.id);
    link(s.url);
    link(s.evidenceUrl);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.accessed) || Number.isNaN(Date.parse(s.accessed))) errors.push('invalid access date');
    const r = s.rights;
    if (!statuses.has(r.status)) errors.push('invalid rights status');
    for (const field of ['basis', 'scope', 'attribution']) if (!r[field]?.trim()) errors.push('missing rights ' + field);
    if (r.status === 'eligible' && (r.license !== 'CC-BY-4.0' || r.termsUrl !== 'https://creativecommons.org/licenses/by/4.0/legalcode')) errors.push('unsupported eligible rights');
    if (r.termsUrl) link(r.termsUrl);
  }
  for (const c of data.claims) {
    idCheck(c.id);
    if (!sourceIds.has(c.source)) errors.push('missing source: ' + c.source);
    if (!['lexical', 'grammar', 'pragmatics'].includes(c.kind)) errors.push('invalid claim kind');
    if (!c.domains?.length || !c.locator || !c.support || !c.limit) errors.push('incomplete claim');
  }
  return errors;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = validateCatalog(catalog);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Catalog structure valid');
}
