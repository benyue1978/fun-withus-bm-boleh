import { canonicalChecksum, containsIllFormedUnicode, packContentChecksum } from './canonical-content.mjs';

// Proposal-only transformation. This deliberately does not update projections,
// version records, story offsets, gloss bindings, rights or authorization.
export const SOURCE_COMMIT = '13be8b5cef9746e448b656c66e0a754375e96246';
export const SOURCE_CHECKSUM = 'de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565';
// Unlike packContentChecksum, this also binds contentVersions and their metadata.
const SOURCE_CANONICAL_CHECKSUM = '32f535b4eaa46c37ea671c62a2b00979fe0e0e6bd8df50624f8e9b312c5bd490';

const nonempty = value => typeof value === 'string' && value.trim().length > 0
  && !value.includes('\0') && !containsIllFormedUnicode(value);
const index = value => Number.isSafeInteger(value) && value >= 0;
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
const stepArrays = new Set(['hints', 'feedbackMessages']);

function supportedPath(type, path) {
  if (!Array.isArray(path) || path.some(part =>
    typeof part === 'string' ? forbidden.has(part) : !index(part))) return false;
  const [a, b, c, d] = path;
  if (type === 'reviewPrompt') return path.length === 1 && ['transferContext', 'answerModel'].includes(a);
  if (type === 'spark') return path.length === 1 && a === 'body';
  if (type === 'target') return path.length === 3 && a === 'glosses' && index(b) && c === 'text';
  if (type !== 'step') return false;
  if (path.length === 1) return a === 'prompt';
  if (path.length === 3) {
    return (stepArrays.has(a) && index(b) && c === 'text')
      || (a === 'answerVariants' && index(b) && c === 'rationale');
  }
  if (path.length !== 4 || a !== 'interaction' || !index(c)) return false;
  return (['items', 'leftItems', 'rightItems', 'forms', 'meanings'].includes(b) && d === 'text')
    || (b === 'options' && d === 'label');
}

function exactKeys(object, keys) {
  return object !== null && typeof object === 'object' && !Array.isArray(object)
    && Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}

function entityMaps(pack) {
  const groups = {
    step: pack.puzzleInstances.flatMap(puzzle => puzzle.steps),
    reviewPrompt: pack.reviewPrompts,
    spark: pack.sparks,
    target: pack.targets,
  };
  return Object.fromEntries(Object.entries(groups).map(([type, records]) => {
    const map = new Map();
    for (const record of records) {
      if (map.has(record.id)) throw new Error('Duplicate entity ID');
      map.set(record.id, record);
    }
    return [type, map];
  }));
}

function locate(record, path) {
  let value = record;
  for (const part of path) {
    if (value === null || typeof value !== 'object'
      || (Array.isArray(value) ? !index(part) : typeof part !== 'string')
      || !Object.hasOwn(value, part)) throw new Error('Missing text path');
    value = value[part];
  }
  return value;
}

export function applyLangFix02Proposal(source, manifest) {
  if (!exactKeys(manifest, ['formatVersion', 'sourceCommit', 'sourceChecksum', 'changes', 'deferred'])
    || manifest.formatVersion !== 1 || manifest.sourceCommit !== SOURCE_COMMIT
    || manifest.sourceChecksum !== SOURCE_CHECKSUM || packContentChecksum(source) !== SOURCE_CHECKSUM
    || canonicalChecksum(source) !== SOURCE_CANONICAL_CHECKSUM)
    throw new Error('Stale or invalid proposal source');
  if (!Array.isArray(manifest.changes) || !manifest.changes.length || !Array.isArray(manifest.deferred))
    throw new Error('Invalid proposal lists');
  const deferredIds = new Set();
  for (const entry of manifest.deferred) {
    if (!exactKeys(entry, ['id', 'reason']) || !nonempty(entry.id) || !nonempty(entry.reason)
      || deferredIds.has(entry.id)) throw new Error('Invalid deferred finding');
    deferredIds.add(entry.id);
  }
  const maps = entityMaps(source);
  const seen = new Set();
  for (const change of manifest.changes) {
    if (!exactKeys(change, ['entityType', 'id', 'path', 'before', 'after', 'findings', 'reason'])
      || !Object.hasOwn(maps, change.entityType) || !nonempty(change.id)
      || !supportedPath(change.entityType, change.path)
      || !nonempty(change.before) || !nonempty(change.after) || change.before === change.after
      || !nonempty(change.reason) || !Array.isArray(change.findings) || !change.findings.length
      || change.findings.some(id => !nonempty(id) || deferredIds.has(id))
      || new Set(change.findings).size !== change.findings.length)
      throw new Error('Invalid text change');
    const key = JSON.stringify([change.entityType, change.id, change.path]);
    if (seen.has(key)) throw new Error('Duplicate text path');
    seen.add(key);
    if (locate(maps[change.entityType].get(change.id), change.path) !== change.before)
      throw new Error('Stale text preimage');
  }
  const result = globalThis.structuredClone(source);
  const resultMaps = entityMaps(result);
  for (const change of manifest.changes) {
    const parent = locate(resultMaps[change.entityType].get(change.id), change.path.slice(0, -1));
    parent[change.path.at(-1)] = change.after;
  }
  return result;
}
