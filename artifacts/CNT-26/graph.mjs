import { readFileSync } from 'node:fs';
export const read = p => JSON.parse(readFileSync(p, 'utf8'));
export function originalGraph() {
  const graph = {};
  for (const path of ['content/drafts/cnt-06-target-graph.json', 'content/drafts/cnt-07-puzzles-sparks.json',
    'content/drafts/cnt-08-arc3.json']) {
    for (const [key, value] of Object.entries(read(path))) if (Array.isArray(value)) (graph[key] ??= []).push(...value);
  }
  return graph;
}
export function collection(graph, kind) {
  if (kind === 'step') return graph.puzzleInstances.flatMap(p => p.steps);
  return graph[kind] ?? [];
}
