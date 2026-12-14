import { createHash } from 'node:crypto';

function isWellFormedUnicode(value) {
  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) return false;
  }
  return true;
}

function assertCanonicalJson(value, currentPath = '$') {
  if (typeof value === 'string') {
    if (!isWellFormedUnicode(value)) throw new TypeError(`Canonical JSON contains ill-formed Unicode at ${currentPath}.`);
    return;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value))) {
      throw new TypeError(`Canonical JSON contains a non-portable number at ${currentPath}.`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertCanonicalJson(item, `${currentPath}[${index}]`));
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (!isWellFormedUnicode(key)) throw new TypeError(`Canonical JSON contains an ill-formed Unicode key at ${currentPath}.`);
    assertCanonicalJson(child, `${currentPath}.${key}`);
  }
}

export function containsIllFormedUnicode(value) {
  if (typeof value === 'string') return !isWellFormedUnicode(value);
  if (Array.isArray(value)) return value.some(containsIllFormedUnicode);
  if (!value || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, child]) => !isWellFormedUnicode(key) || containsIllFormedUnicode(child));
}

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(',')}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalStringify(value[key])}`).join(',')}}`;
}

export function canonicalChecksum(value) {
  assertCanonicalJson(value);
  return createHash('sha256').update(canonicalStringify(value), 'utf8').digest('hex');
}

export function packContentChecksum(pack) {
  const content = Object.fromEntries(Object.entries(pack).filter(([key]) => key !== 'contentVersions'));
  return canonicalChecksum(content);
}
