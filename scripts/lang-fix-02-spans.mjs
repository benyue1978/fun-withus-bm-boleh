import { createHash } from 'node:crypto';
import { canonicalChecksum, containsIllFormedUnicode } from './canonical-content.mjs';

// Full canonical identities of the LANG-FIX-01 draft and the raw 02A proposal
// applied to it, before any version or gloss rebinding.
const SOURCE = '32f535b4eaa46c37ea671c62a2b00979fe0e0e6bd8df50624f8e9b312c5bd490';
const PROPOSED = 'c79d0054dd9cf0a1400ade1144f07ee94e600d26b66b84816bd1a9b09c2ef9dc';
const CHANGED = new Set(['l56-spark', 'l57-spark', 'l60-spark']);
const hash = text => createHash('sha256').update(text, 'utf8').digest('hex');
const validText = text => typeof text === 'string' && text.length > 0 && !text.includes('\0')
  && !containsIllFormedUnicode(text) && text === text.normalize('NFC');
const fail = () => { throw new Error('Invalid or stale story highlight binding'); };
// Match the reading-gloss token boundary, including combining marks and hyphens.
const word = /[\p{L}\p{M}\p{N}-]/u;

function assertWordBoundaries(body, start, end) {
  if ((start > 0 && word.test(body[start - 1])) || (end < body.length && word.test(body[end]))) fail();
}

function uniquePosition(haystack, needle) {
  const matches = [];
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    if (needle.every((character, j) => haystack[i + j] === character)) matches.push(i);
  }
  if (matches.length !== 1) fail();
  return matches[0];
}

function assertDisjoint(spans) {
  const sorted = [...spans].sort((a, b) => a.startOffset - b.startOffset);
  for (let i = 1; i < sorted.length; i++)
    if (sorted[i].startOffset < sorted[i - 1].endOffset) fail();
}

/** Low-level pure span operation. The caller must separately authorize the
 * story edit. It returns new references and never changes targets or rights. */
export function rebindStoryHighlights(original, updated, references, targets) {
  if (!original || !updated || !validText(original.body) || !validText(updated.body)
    || canonicalChecksum({ ...original, body: '' }) !== canonicalChecksum({ ...updated, body: '' })
    || !Array.isArray(original.highlightRefIds) || !Array.isArray(references) || !Array.isArray(targets)) fail();
  const ids = original.highlightRefIds;
  if (!ids.length || new Set(ids).size !== ids.length || references.length !== ids.length
    || new Set(references.map(ref => ref.id)).size !== references.length) fail();
  const oldBody = [...original.body], newBody = [...updated.body];
  const result = [];
  for (const id of ids) {
    const ref = references.find(r => r.id === id);
    if (!ref || ref.sparkId !== original.id || ref.bodyChecksum !== hash(original.body)
      || !Number.isSafeInteger(ref.startOffset) || !Number.isSafeInteger(ref.endOffset)
      || ref.startOffset < 0 || ref.endOffset <= ref.startOffset || ref.endOffset > oldBody.length) fail();
    const matchingTargets = targets.filter(t => t.id === ref.targetId);
    if (matchingTargets.length !== 1 || !Array.isArray(matchingTargets[0].forms)) fail();
    const surface = oldBody.slice(ref.startOffset, ref.endOffset);
    if (!matchingTargets[0].forms.some(form => validText(form)
      && form.toLocaleLowerCase('ms') === surface.join('').toLocaleLowerCase('ms'))) fail();
    // Matching is exact, including case and diacritics. Offsets count scalars.
    if (uniquePosition(oldBody, surface) !== ref.startOffset) fail();
    assertWordBoundaries(oldBody, ref.startOffset, ref.endOffset);
    const startOffset = uniquePosition(newBody, surface);
    assertWordBoundaries(newBody, startOffset, startOffset + surface.length);
    result.push({ ...globalThis.structuredClone(ref), startOffset,
      endOffset: startOffset + surface.length, bodyChecksum: hash(updated.body) });
  }
  assertDisjoint(references);
  assertDisjoint(result);
  return result;
}

/** Only the pinned raw 02A proposal is accepted. No version, rights, or
 * reading-gloss decision is changed or reapproved here. */
export function rebindLangFix02StorySpans(source, proposed) {
  if (canonicalChecksum(source) !== SOURCE || canonicalChecksum(proposed) !== PROPOSED)
    throw new Error('Stale or unexpected LANG-FIX-02 story proposal');
  const result = globalThis.structuredClone(proposed);
  const seen = new Set();
  for (const id of CHANGED) {
    const originals = source.sparks.filter(s => s.id === id);
    const updates = result.sparks.filter(s => s.id === id);
    if (originals.length !== 1 || updates.length !== 1 || originals[0].body === updates[0].body) fail();
    const original = originals[0];
    const refs = source.highlightRefs.filter(r => r.sparkId === id);
    const rebound = rebindStoryHighlights(original, updates[0], refs, source.targets);
    for (const ref of rebound) {
      if (seen.has(ref.id)) fail();
      seen.add(ref.id);
      const index = result.highlightRefs.findIndex(r => r.id === ref.id);
      if (index < 0) fail();
      result.highlightRefs[index] = ref;
    }
  }
  return result;
}
