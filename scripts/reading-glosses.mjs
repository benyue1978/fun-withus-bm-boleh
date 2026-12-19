import { createHash } from 'node:crypto';

const hash = value => createHash('sha256').update(value).digest('hex');
const word = /[\p{L}\p{M}\p{N}-]/u;

// Select only existing curriculum targets occurring verbatim in the story.
// Longest forms take precedence so phrases remain intact.
export function planReadingGlosses(pack, projection, checksum) {
  const targets = new Map(pack.targets.map(t => [t.id, t]));
  const evidence = new Map(pack.evidenceLinks.map(e => [e.id, e]));
  const sources = new Map(pack.sources.map(s => [s.id, s]));
  const rights = new Map(pack.rightsRecords.map(r => [r.id, r]));
  const stories = projection.editions.map(edition => {
    const spark = projection.sparks.find(s => s.id === edition.sparkId && s.editionId === edition.id);
    const puzzle = projection.puzzles.find(p => p.id === edition.puzzleInstanceId);
    if (!spark || !puzzle || spark.body !== spark.body.normalize('NFC')) throw new Error('Invalid story');
    const body = [...spark.body];
    const occupied = [];
    const spans = [];
    const existing = projection.highlightRefs.filter(r => r.sparkId === spark.id && spark.highlightRefIds.includes(r.id));
    for (const ref of existing) {
      if (ref.bodyChecksum !== hash(spark.body)) throw new Error('Stale highlight');
      occupied.push([ref.startOffset, ref.endOffset]);
    }
    const candidates = [...new Set(puzzle.steps.map(s => s.targetId))].flatMap(id => {
      const target = targets.get(id);
      if (!target) return [];
      return target.forms.map(form => ({ target, form }));
    }).sort((a,b) => b.form.length - a.form.length || a.target.id.localeCompare(b.target.id, 'en'));
    for (const { target, form } of candidates) {
      const needle = [...form.normalize('NFC')];
      if (!needle.length) continue;
      for (let start = 0; start + needle.length <= body.length; start++) {
        const end = start + needle.length;
        if (start && word.test(body[start-1]) || end < body.length && word.test(body[end])) continue;
        if (body.slice(start,end).join('').toLocaleLowerCase('ms') !== form.toLocaleLowerCase('ms')) continue;
        if (occupied.some(([a,b]) => start < b && end > a)) continue;
        const gloss = target.glosses.find(g => g.locale === 'en' && g.text);
        const links = target.evidenceLinkIds.map(id => evidence.get(id));
        if (!gloss || !links.length || links.some(e => !e || e.subjectType !== 'target' || e.subjectId !== target.id))
          throw new Error('Missing target evidence');
        const sourceIds = [...new Set(links.map(e => e.sourceId))];
        const rightsIds = sourceIds.flatMap(id => {
          const source = sources.get(id);
          if (!source || !source.rightsRecordIds.length) throw new Error('Missing source rights');
          return source.rightsRecordIds.map(rid => {
            const r = rights.get(rid);
            if (!r || r.subjectType !== 'sourceRecord' || r.subjectId !== id || r.status !== 'eligible'
              || !r.permittedUses.includes('learner-projection')) throw new Error('Ineligible rights');
            return rid;
          });
        });
        spans.push({ id: spark.id + '-gloss-' + start, targetId: target.id, startOffset: start,
          endOffset: end, surface: body.slice(start,end).join(''), gloss: gloss.text,
          evidenceLinkIds: links.map(e => e.id), sourceIds, rightsIds,
          languageReview: 'required', contextReview: 'required' });
        occupied.push([start,end]);
      }
    }
    spans.sort((a,b) => a.startOffset-b.startOffset);
    return { editionId: edition.id, sparkId: spark.id, bodyChecksum: hash(spark.body),
      existingCount: existing.length, spans, unmatchedTargetIds: [...new Set(puzzle.steps.map(s => s.targetId))]
        .filter(id => !spans.some(s => s.targetId === id) && !existing.some(r => r.targetId === id)) };
  });
  return { formatVersion: 1, issue: 338, packChecksum: checksum,
    purpose: 'internal-candidate-only', stories };
}

// Decisions are evidence, never learner data. The source revision identifies the
// reviewed proposal. Only explicitly accepted occurrences are projected.
export function validateReadingDecisions(manifest, decisions) {
  const spans = new Map(manifest.stories.flatMap(story => story.spans.map(span =>
    [span.id, { bodyChecksum: story.bodyChecksum, spanSha256: hash(JSON.stringify(span)) }])));
  const result = new Map();
  if (!Array.isArray(decisions) || decisions.length !== spans.size) throw new Error('Incomplete reading decisions');
  for (const decision of decisions) {
    if (!decision || !spans.has(decision.id) || result.has(decision.id)
      || decision.bodyChecksum !== spans.get(decision.id).bodyChecksum
      || decision.spanSha256 !== spans.get(decision.id).spanSha256
      || !['accept', 'reject', 'uncertain'].includes(decision.decision)
      || typeof decision.rationale !== 'string' || !decision.rationale.trim()
      || typeof decision.reviewerRole !== 'string' || !decision.reviewerRole.trim()
      || !/^[a-f0-9]{40}$/.test(decision.sourceRevision ?? ''))
      throw new Error('Invalid reading decision');
    result.set(decision.id, decision.decision);
  }
  return result;
}

export function readingGlossEvidenceHash(bytes) {
  return hash(JSON.stringify(bytes.map(value => hash(value))));
}

// The manifest is checked against the validated candidate before projection.
export function applyReadingGlosses(pack, projection, checksum, manifest, decisions) {
  const planned = planReadingGlosses(pack, projection, checksum);
  if (JSON.stringify(planned) !== JSON.stringify(manifest)) throw new Error('Stale reading gloss manifest');
  const accepted = validateReadingDecisions(planned, decisions);
  const result = globalThis.structuredClone(projection);
  for (const story of planned.stories) {
    const spark = result.sparks.find(s => s.id === story.sparkId);
    for (const span of story.spans) {
      if (accepted.get(span.id) !== 'accept') continue;
      spark.highlightRefIds.push(span.id);
      result.highlightRefs.push({ id: span.id, sparkId: spark.id, targetId: span.targetId,
        locale: 'ms-MY', startOffset: span.startOffset, endOffset: span.endOffset, bodyChecksum: story.bodyChecksum });
    }
  }
  return result;
}
