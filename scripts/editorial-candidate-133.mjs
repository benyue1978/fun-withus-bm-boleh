import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const hash = x => createHash('sha256').update(x).digest('hex');
const base = 'artifacts/LANG-FIX-03-BUILD/candidate';
const manifestSha = 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e';
const output = 'artifacts/EDIT-CANDIDATE-133';
const check = (condition, message) => { if (!condition) throw new Error(message); };
const pending = () => ({
  language: { decision: 'pending', notes: '' },
  culture: { decision: 'pending', notes: '' },
  rights: { decision: 'pending', scope: '', notes: '' },
});
const objectHash = value => hash(JSON.stringify(value));
export function highlightSurface(body, start, end) {
  const scalars = Array.from(body);
  check(Number.isSafeInteger(start) && Number.isSafeInteger(end)
    && start >= 0 && end > start && end <= scalars.length, 'Invalid highlight offsets');
  return scalars.slice(start, end).join('');
}
function indexHighlights(records) {
  const map = new Map(records.map(r => [r.id, r]));
  check(map.size === records.length, 'Duplicate highlight ID');
  return map;
}

export function buildEditorialHandoff(read = path => readFileSync(path)) {
  const manifestBytes = read(base + '/manifest.json');
  check(hash(manifestBytes) === manifestSha, 'Stale candidate manifest');
  const manifest = JSON.parse(manifestBytes);
  check(manifest.packVersion === '1.3.3', 'Unexpected candidate version');
  const load = name => {
    const entry = manifest.files.find(f => f.name === name);
    const bytes = read(base + '/' + name);
    check(entry && hash(bytes) === entry.sha256, 'Stale candidate file: ' + name);
    return JSON.parse(bytes);
  };
  const pack = load('pack.json');
  const morphology = load('morphology-practice.json');
  const dialogue = load('dialogue-practice.json');
  const projection = load('reviewed-projection.json');
  const plan = load('gloss-plan.json');
  const decisions = load('gloss-decisions.json');
  check(projection.contentVersionRef.checksum === manifest.contentChecksum
    && plan.packChecksum === manifest.contentChecksum, 'Stale reviewed projection');
  const highlights = indexHighlights(projection.highlightRefs);
  const spans = new Map(plan.stories.flatMap(story => story.spans.map(span => [span.id, { story, span }])));
  const glossDecisions = new Map(decisions.map(d => [d.id, d]));
  check(highlights.size === 522 && projection.highlightRefs.length === 522, 'Incomplete reviewed highlights');
  check(morphology.packChecksum === manifest.contentChecksum && dialogue.packChecksum === manifest.contentChecksum, 'Stale practice binding');
  const index = records => {
    const map = new Map(records.map(r => [r.id, r]));
    check(map.size === records.length, 'Duplicate record ID');
    return map;
  };
  const targets = index(pack.targets), puzzles = index(pack.puzzleInstances);
  const sparks = index(pack.sparks), reviewedSparks = index(projection.sparks), prompts = index(pack.reviewPrompts);
  const sources = index(pack.sources);
  index(pack.evidenceLinks);
  const rights = index(pack.rightsRecords);
  const lingByTarget = Map.groupBy(pack.linguisticRecords, r => r.targetId);
  const evidenceBySubject = Map.groupBy(pack.evidenceLinks, r => r.subjectId);
  const rightsBySource = Map.groupBy(pack.rightsRecords, r => r.subjectId);
  const uses = new Map();
  for (const edition of pack.editions) {
    const puzzle = puzzles.get(edition.puzzleInstanceId);
    check(puzzle, 'Missing puzzle');
    for (const id of new Set([...puzzle.steps.map(s => s.targetId),
      ...edition.reviewPromptIds.map(id => prompts.get(id)?.targetId),
      ...projection.highlightRefs.filter(h => h.sparkId === edition.sparkId).map(h => h.targetId)])) {
      check(targets.has(id), 'Missing target: ' + id);
      if (!uses.has(id)) uses.set(id, []);
      uses.get(id).push(edition.id);
    }
  }
  function refs(ids, extraSourceIds = [], inherited = []) {
    const direct = [...new Set(ids)];
    const inheritedIds = inherited.map(r => r.id);
    const subjectIds = [...new Set([...direct, ...inheritedIds])];
    const links = subjectIds.flatMap(id => evidenceBySubject.get(id) ?? []);
    const sourceIds = [...new Set([...links.map(e => e.sourceId), ...extraSourceIds])];
    return {
      evidence: links,
      provenance: links.map(link => ({ evidenceId: link.id, subjectId: link.subjectId,
        relation: direct.includes(link.subjectId) ? 'subject' : 'inherited',
        via: direct.includes(link.subjectId) ? [] : inherited.filter(r => r.id === link.subjectId).map(r => r.via) })),
      sources: sourceIds.map(id => { check(sources.has(id), 'Missing source: ' + id); return sources.get(id); }),
      rights: sourceIds.flatMap(id => {
        const found = rightsBySource.get(id);
        check(found?.length, 'Missing rights: ' + id);
        return found.map(r => { check(rights.has(r.id), 'Missing rights record'); return r; });
      }),
    };
  }
  const packets = Array.from({ length: 9 }, (_, i) => ({ id: 'LANG-0' + (i + 1), lessons: [] }));
  const seen = new Set();
  for (const [i, edition] of pack.editions.entries()) {
    const lesson = { edition, subjects: [] };
    const add = (type, id, content, references = refs([id])) => {
      const key = edition.id + '/' + type + '/' + id;
      check(!seen.has(key), 'Duplicate subject: ' + key);
      seen.add(key);
      lesson.subjects.push({ key, type, id, content, contentSha256: objectHash(content),
        references, referencesSha256: objectHash(references), decisions: pending() });
    };
    const puzzle = puzzles.get(edition.puzzleInstanceId);
    const spark = sparks.get(edition.sparkId);
    check(puzzle && spark, 'Missing lesson context');
    const targetInheritance = (targetIds, via) => [...new Set(targetIds)].flatMap(id => {
      check(targets.has(id), 'Missing inherited target: ' + id);
      return [id, ...(lingByTarget.get(id) ?? []).map(r => r.id)].map(subjectId => ({ id: subjectId, via: via + '/' + id }));
    });
    add('puzzle', puzzle.id, { ...puzzle, steps: undefined },
      refs([puzzle.id], [], targetInheritance(puzzle.steps.map(s => s.targetId), 'step-target')));
    for (const step of puzzle.steps) {
      const targetRefs = refs([step.id], [], targetInheritance([step.targetId], 'step-target'));
      add('step', step.id, step, targetRefs);
      for (const variant of step.answerVariants) add('answer-variant', variant.id, { stepId: step.id, variant }, targetRefs);
      for (const hint of step.hints) add('hint', hint.id, { stepId: step.id, hint }, targetRefs);
      for (const message of step.feedbackMessages) add('feedback', message.id, { stepId: step.id, message }, targetRefs);
    }
    for (const id of new Set([...puzzle.steps.map(s => s.targetId),
      ...edition.reviewPromptIds.map(id => prompts.get(id)?.targetId),
      ...pack.highlightRefs.filter(h => h.sparkId === spark.id).map(h => h.targetId)])) {
      const target = targets.get(id);
      check(target, 'Missing target: ' + id);
      const linguistic = lingByTarget.get(id) ?? [];
      add('target', id, { target, linguistic, lessonUses: uses.get(id),
        introducedIn: pack.editions.find(e => e.newTargetIds.includes(id))?.id ?? null },
      refs([id, ...linguistic.map(r => r.id)]));
      for (const record of linguistic) add('linguistic-record', record.id, record, refs([record.id, id]));
    }
    for (const id of edition.reviewPromptIds) {
      check(prompts.has(id), 'Missing transfer: ' + id);
      const prompt = prompts.get(id);
      add('transfer', id, prompt, refs([id], [], targetInheritance([prompt.targetId], 'transfer-target')));
    }
    const storyHighlights = projection.highlightRefs.filter(h => h.sparkId === spark.id);
    const reviewedSpark = reviewedSparks.get(spark.id);
    check(reviewedSpark?.body === spark.body
      && reviewedSpark.highlightRefIds.length === storyHighlights.length
      && storyHighlights.every(h => reviewedSpark.highlightRefIds.includes(h.id)), 'Stale reviewed spark');
    add('spark', spark.id, { authoringSpark: spark, reviewedSpark, highlights: storyHighlights }, refs([spark.id]));
    for (const highlight of storyHighlights) {
      const target = targets.get(highlight.targetId);
      check(target && highlight.bodyChecksum === hash(spark.body), 'Stale highlight body: ' + highlight.id);
      const surface = highlightSurface(spark.body, highlight.startOffset, highlight.endOffset);
      const planned = spans.get(highlight.id);
      const decision = glossDecisions.get(highlight.id);
      if (planned) {
        check(decision?.decision === 'accept' && decision.bodyChecksum === highlight.bodyChecksum
          && decision.spanSha256 === objectHash(planned.span) && planned.story.sparkId === spark.id
          && planned.span.targetId === target.id && planned.span.startOffset === highlight.startOffset
          && planned.span.endOffset === highlight.endOffset && planned.span.surface === surface,
        'Stale gloss decision: ' + highlight.id);
      } else check(pack.highlightRefs.some(h => h.id === highlight.id), 'Unknown highlight: ' + highlight.id);
      add('highlight', highlight.id, { highlight, surface, targetId: target.id,
        gloss: planned?.span.gloss ?? target.glosses, internalGlossDecision: decision ?? null },
      refs([highlight.id], [], [{ id: spark.id, via: 'highlight-spark/' + spark.id },
        ...targetInheritance([target.id], 'highlight-target')]));
    }
    for (const [kind, doc] of [['morphology', morphology], ['dialogue', dialogue]]) {
      const lessonPractice = doc.lessons.find(l => l.editionId === edition.id);
      if (!lessonPractice) continue;
      // Practice sources have their own namespace and rights notice.
      const practiceRefs = ids => {
        const selected = doc.sources.filter(source => ids.includes(source.id));
        check(selected.length === new Set(ids).size, 'Missing practice source');
        return { practiceSources: selected, practiceRights: doc.rights };
      };
      add('practice-' + kind, edition.id, lessonPractice, {
        practiceSources: doc.sources, practiceRights: doc.rights,
      });
      if (kind === 'morphology') {
        for (const [n, example] of lessonPractice.examples.entries())
          add('practice-example', edition.id + '/' + n, { theme: lessonPractice.theme, example }, practiceRefs(example.sourceIds));
      } else {
        for (const node of lessonPractice.nodes) for (const [n, choice] of node.choices.entries())
          add('practice-choice', edition.id + '/' + node.id + '/' + n,
            { theme: lessonPractice.theme, scene: node.scene, nodeId: node.id, choice },
            { practiceSources: doc.sources, practiceRights: doc.rights });
      }
    }
    const group = Math.min(8, Math.floor(i / 7));
    packets[group].lessons.push(lesson);
  }
  check(pack.editions.length === 60 && packets.every((p, i) => p.lessons.length === (i === 8 ? 4 : 7)), 'Incomplete lesson coverage');
  check([...uses.keys()].length === pack.targets.length, 'Uncovered target');
  const files = packets.map(packet => ({ name: packet.id + '.json', bytes: JSON.stringify(packet) + '\n' }));
  const summary = { formatVersion: 1, issue: 230, status: 'pending-qualified-review',
    candidateManifestSha256: manifestSha, contentChecksum: manifest.contentChecksum,
    packVersion: manifest.packVersion, schemaVersion: pack.schemaVersion,
    subjectCount: seen.size, lessonCount: pack.editions.length,
    inputs: ['pack.json', 'morphology-practice.json', 'dialogue-practice.json', 'reviewed-projection.json', 'gloss-plan.json', 'gloss-decisions.json'].map(name => ({
      path: base + '/' + name, sha256: manifest.files.find(f => f.name === name).sha256,
    })),
    files: files.map(f => ({ name: f.name, sha256: hash(f.bytes) })) };
  return { files, summary };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, summary } = buildEditorialHandoff();
  files.push({ name: 'manifest.json', bytes: JSON.stringify(summary, null, 2) + '\n' });
  if (process.argv.includes('--check')) {
    for (const f of files) check(readFileSync(join(output, f.name), 'utf8') === f.bytes, 'Stale handoff: ' + f.name);
  } else if (process.argv.includes('--write')) {
    mkdirSync(output, { recursive: true });
    for (const f of files) writeFileSync(join(output, f.name), f.bytes);
  } else throw new Error('Use --check or --write');
}
