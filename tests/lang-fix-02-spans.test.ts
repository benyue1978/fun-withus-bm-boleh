import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { langFixDraft } from '../scripts/export-lang-fix-01.mjs';
import { rebindLangFix02StorySpans, rebindStoryHighlights } from '../scripts/lang-fix-02-spans.mjs';

const digest = (s: string) => createHash('sha256').update(s).digest('hex');
const source = langFixDraft(process.cwd()).pack;
const plan = JSON.parse(readFileSync('content/overrides/lang-fix-02-a.json', 'utf8'));
const proposed = structuredClone(source);
// Reproduce the raw approved proposal before version and gloss rebinding.
for (const change of plan.changes) {
  const entity = change.entityType === 'step'
    ? proposed.puzzleInstances.flatMap((p: { steps: { id: string }[] }) => p.steps).find((s: { id: string }) => s.id === change.id)
    : (change.entityType === 'reviewPrompt' ? proposed.reviewPrompts : change.entityType === 'spark'
      ? proposed.sparks : proposed.targets).find((s: { id: string }) => s.id === change.id);
  const parent = change.path.slice(0, -1).reduce((v: Record<string, unknown>, key: string | number) =>
    v[key] as Record<string, unknown>, entity);
  const key = change.path.at(-1);
  if (parent[key] !== change.before) throw new Error('Stale proposal');
  parent[key] = change.after;
}

function fixture(body = '😀 Café selesai.', next = '🦋 Sesi: Café selesai.') {
  const spark = { id: 's', body, highlightRefIds: ['h'] };
  const updated = { ...spark, body: next };
  const start = [...body].indexOf('C');
  const refs = [{ id: 'h', sparkId: 's', targetId: 't', locale: 'ms-MY', startOffset: start,
    endOffset: start + 4, bodyChecksum: digest(body) }];
  return { spark, updated, refs, targets: [{ id: 't', forms: ['Café'] }] };
}

describe('guarded LANG-FIX-02 story spans', () => {
  it('rebinds only the three approved stories without altering source, rights or targets', () => {
    const original = structuredClone(source), raw = structuredClone(proposed);
    const result = rebindLangFix02StorySpans(source, proposed);
    expect(source).toEqual(original);
    expect(proposed).toEqual(raw);
    expect(result.rightsRecords).toEqual(source.rightsRecords);
    expect(result.sources).toEqual(source.sources);
    expect(result.targets).toEqual(proposed.targets);
    expect(result.highlightRefs).toHaveLength(source.highlightRefs.length);
    for (const id of ['l56-spark', 'l57-spark', 'l60-spark']) {
      const before = source.sparks.find((s: { id: string }) => s.id === id);
      const after = result.sparks.find((s: { id: string }) => s.id === id);
      for (const ref of source.highlightRefs.filter((r: { sparkId: string }) => r.sparkId === id)) {
        const rebound = result.highlightRefs.find((r: { id: string }) => r.id === ref.id);
        expect([...after.body].slice(rebound.startOffset, rebound.endOffset).join(''))
          .toBe([...before.body].slice(ref.startOffset, ref.endOffset).join(''));
        expect(rebound).toMatchObject({ id: ref.id, targetId: ref.targetId, bodyChecksum: digest(after.body) });
      }
    }
  });

  it('rejects unpinned sources, changed proposals and rights mutations', () => {
    const altered = structuredClone(source);
    altered.contentVersions[0].checksum = '0'.repeat(64);
    expect(() => rebindLangFix02StorySpans(altered, proposed)).toThrow();
    const unknown = structuredClone(proposed);
    unknown.sparks[0].body += ' Unexpected.';
    expect(() => rebindLangFix02StorySpans(source, unknown)).toThrow();
    const rights = structuredClone(proposed);
    rights.rightsRecords[0].status = 'revoked';
    expect(() => rebindLangFix02StorySpans(source, rights)).toThrow();
  });

  it('counts Unicode code points and preserves the original surface and IDs', () => {
    const f = fixture();
    const result = rebindStoryHighlights(f.spark, f.updated, f.refs, f.targets);
    expect(f.refs[0].startOffset).toBe(2);
    expect(result[0]).toEqual({ ...f.refs[0], startOffset: 8, endOffset: 12, bodyChecksum: digest(f.updated.body) });
    expect(result[0]).not.toBe(f.refs[0]);
  });

  it('requires complete words on both sides of the edit', () => {
    const make = (body: string, updatedBody: string, surface: string, startOffset: number) => {
      const spark = { id: 's', body, highlightRefIds: ['h'] };
      const refs = [{ id: 'h', sparkId: 's', targetId: 't', startOffset,
        endOffset: startOffset + [...surface].length, bodyChecksum: digest(body) }];
      return () => rebindStoryHighlights(spark, { ...spark, body: updatedBody }, refs,
        [{ id: 't', forms: [surface] }]);
    };
    expect(make('Café, dibuka.', '(Café)!', 'Café', 0)()[0]).toMatchObject({ startOffset: 1, endOffset: 5 });
    expect(make('Buku-buku itu.', '(Buku-buku)', 'Buku-buku', 0)()[0]).toMatchObject({ startOffset: 1, endOffset: 10 });
    expect(make('Café itu.', 'Caféteria itu.', 'Café', 0)).toThrow();
    expect(make('Café itu.', 'pra-Café itu.', 'Café', 0)).toThrow();
    expect(make('Caféteria itu.', 'Café itu.', 'Café', 0)).toThrow();
    expect(make('éCafé itu.', 'Café itu.', 'Café', 1)).toThrow();
    expect(make('Café itu.', 'Café2 itu.', 'Café', 0)).toThrow();
  });

  it('rejects stale, missing, duplicate, overlapping, ambiguous and non-NFC spans', () => {
    const f = fixture();
    const run = (refs = f.refs, updated = f.updated, targets = f.targets) =>
      rebindStoryHighlights(f.spark, updated, refs, targets);
    expect(() => run([{ ...f.refs[0], bodyChecksum: '0'.repeat(64) }])).toThrow();
    expect(() => run([])).toThrow();
    expect(() => run([f.refs[0], f.refs[0]])).toThrow();
    expect(() => run([{ ...f.refs[0], startOffset: 1 }])).toThrow();
    expect(() => run(f.refs, { ...f.updated, body: 'Café Café' })).toThrow();
    expect(() => run(f.refs, { ...f.updated, body: 'Cafe\u0301' })).toThrow();
    expect(() => run(f.refs, { ...f.updated, body: 'No matching word' })).toThrow();
    expect(() => run(f.refs, { ...f.updated, id: 'other' })).toThrow();
    expect(() => run(f.refs, f.updated, [])).toThrow();
    const spark = { id: 's', body: 'abc', highlightRefIds: ['a', 'b'] };
    const refs = [
      { id: 'a', sparkId: 's', targetId: 't1', startOffset: 0, endOffset: 3, bodyChecksum: digest('abc') },
      { id: 'b', sparkId: 's', targetId: 't2', startOffset: 1, endOffset: 3, bodyChecksum: digest('abc') },
    ];
    expect(() => rebindStoryHighlights(spark, { ...spark, body: 'x abc' }, refs,
      [{ id: 't1', forms: ['abc'] }, { id: 't2', forms: ['bc'] }])).toThrow();
  });
});
