const anchors = ['l01','l08','l15','l22','l29','l36','l43','l50'];

export function projectDialoguePractice(data, checksum) {
  const fail = () => { throw new Error('Invalid dialogue practice'); };
  const keys = (o, allowed) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(k => allowed.includes(k));
  const text = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 1000;
  if (!keys(data, ['schemaVersion','packChecksum','rights','sources','lessons']) || data.schemaVersion !== 1
    || !/^[a-f0-9]{64}$/.test(data.packChecksum) || data.packChecksum !== checksum
    || !keys(data.rights, ['status','notice']) || data.rights.status !== 'internal-review-pending' || !text(data.rights.notice)
    || !Array.isArray(data.sources) || !data.sources.length || !Array.isArray(data.lessons) || data.lessons.length !== anchors.length) fail();
  const ids = new Set();
  for (const source of data.sources) {
    if (!keys(source, ['id','url','scope']) || !text(source.id) || ids.has(source.id) || !text(source.scope)
      || !text(source.url) || !/^https:\/\//.test(source.url)) fail();
    ids.add(source.id);
  }
  const seen = new Set();
  for (const lesson of data.lessons) {
    if (!keys(lesson, ['editionId','theme','nodes']) || !anchors.includes(lesson.editionId) || seen.has(lesson.editionId)
      || !text(lesson.theme) || !Array.isArray(lesson.nodes) || lesson.nodes.length < 2 || lesson.nodes.length > 8) fail();
    seen.add(lesson.editionId);
    const nodes = new Map();
    for (const node of lesson.nodes) {
      if (!keys(node, ['id','scene','choices']) || !text(node.id) || nodes.has(node.id) || !text(node.scene)
        || !Array.isArray(node.choices) || node.choices.length < 2 || node.choices.length > 4) fail();
      nodes.set(node.id, node);
      for (const choice of node.choices) {
        if (!keys(choice, ['text','feedback','next','accepted']) || !text(choice.text) || !text(choice.feedback)
          || typeof choice.accepted !== 'boolean' || (choice.next !== null && !text(choice.next))
          || (!choice.accepted && choice.next !== null)) fail();
      }
      if (!node.choices.some(c => c.accepted) || !node.choices.some(c => !c.accepted)
        || new Set(node.choices.map(c => c.text)).size !== node.choices.length) fail();
    }
    const visited = new Set();
    const walk = id => {
      if (visited.has(id) || !nodes.has(id)) fail();
      visited.add(id);
      for (const choice of nodes.get(id).choices) if (choice.accepted && choice.next !== null) walk(choice.next);
    };
    walk('start');
    if (visited.size !== nodes.size) fail();
  }
  return { packChecksum: checksum, references: data.sources.map(({url,id}) => ({url, label: id === 'nomoto-soh-2019' ? 'Nomoto and Soh · Malay' : 'Language reference'})),
    lessons: data.lessons.map(({editionId,theme,nodes}) => ({editionId,theme,
      nodes: nodes.map(({id,scene,choices}) => ({id,scene,choices: choices.map(({text,feedback,next,accepted}) =>
        ({text,feedback,next,accepted}))}))})) };
}

// Legacy and synthetic local packs do not contain the PACK-04 anchor editions.
export function selectDialoguePractice(data, checksum, publicBuild = false) {
  if (data.packChecksum !== checksum && !publicBuild) return null;
  return projectDialoguePractice(data, checksum);
}
