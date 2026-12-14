import { createHash } from 'node:crypto';

export function canonicalizeJson(value) {
  if (Array.isArray(value)) return value.map(canonicalizeJson);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalizeJson(value[key])]));
}

export function canonicalChecksum(value) {
  return createHash('sha256').update(JSON.stringify(canonicalizeJson(value))).digest('hex');
}

export function packContentChecksum(pack) {
  const content = Object.fromEntries(Object.entries(pack).filter(([key]) => key !== 'contentVersions'));
  return canonicalChecksum(content);
}
