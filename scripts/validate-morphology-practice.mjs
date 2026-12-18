/** Validate structure and exact routing only. Linguistic and rights review remain separate. */
export function validateMorphologyPractice(data, descriptors) {
  const fail = () => { throw new Error('Invalid morphology practice'); };
  const text = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 300;
  const keys = (o, allowed) => o && typeof o === 'object' && !Array.isArray(o)
    && Object.keys(o).every(k => allowed.includes(k));
  if (!keys(data, ['schemaVersion', 'packChecksum', 'rights', 'sources', 'lessons'])
    || data.schemaVersion !== 1 || !/^[a-f0-9]{64}$/.test(data.packChecksum)
    || !keys(data.rights, ['status', 'notice']) || data.rights.status !== 'internal-review-pending'
    || !text(data.rights.notice) || !Array.isArray(data.sources) || !data.sources.length
    || !Array.isArray(data.lessons) || !Array.isArray(descriptors)
    || data.lessons.length !== descriptors.length) fail();
  const sourceIds = new Set();
  for (const source of data.sources) {
    if (!keys(source, ['id', 'url', 'scope']) || !text(source.id) || sourceIds.has(source.id)
      || !text(source.url) || !/^https:\/\//.test(source.url) || !text(source.scope)) fail();
    sourceIds.add(source.id);
  }
  const editions = new Set();
  for (const lesson of data.lessons) {
    if (!keys(lesson, ['editionId', 'kind', 'theme', 'examples']) || !text(lesson.theme)
      || editions.has(lesson.editionId) || !['root-affix', 'reduplication'].includes(lesson.kind)) fail();
    editions.add(lesson.editionId);
    const matches = descriptors.filter(d => d.editionId === lesson.editionId);
    if (matches.length !== 1 || matches[0].kind !== lesson.kind
      || matches[0].pack?.checksum !== data.packChecksum
      || !Array.isArray(lesson.examples) || lesson.examples.length < 2 || lesson.examples.length > 4) fail();
    const forms = new Set();
    for (const example of lesson.examples) {
      if (!keys(example, ['form', 'base', 'affix', 'meaning', 'distractor', 'sourceIds', 'context'])
        || !text(example.form) || !text(example.base) || !text(example.meaning) || forms.has(example.form)
        || !Array.isArray(example.sourceIds) || example.sourceIds.length < 2
        || new Set(example.sourceIds).size !== example.sourceIds.length
        || example.sourceIds.some(id => !sourceIds.has(id))) fail();
      forms.add(example.form);
      if (lesson.kind === 'root-affix') {
        if (!['meN-…-i', 'meN-', 'ke-…-an', 'ter-', 'beR-', '-kan', 'beR-…-an', 'meN-…-kan'].includes(example.affix)
          || example.distractor !== undefined || example.context !== undefined) fail();
      } else if (example.form !== example.base + '-' + example.base || !text(example.context)
        || !example.context.toLocaleLowerCase('ms').includes(example.form.toLocaleLowerCase('ms'))
        || !text(example.distractor)
        || example.distractor === example.meaning || example.affix !== undefined) fail();
    }
    if (new Set(lesson.examples.map(e => e.base)).size !== lesson.examples.length) fail();
  }
  return true;
}
