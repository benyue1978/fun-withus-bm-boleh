import { readFileSync } from 'node:fs';
export const read = path => JSON.parse(readFileSync(path, 'utf8'));
export function originalGraph() {
  const graph = {};
  for (const path of ['content/drafts/cnt-06-target-graph.json', 'content/drafts/cnt-07-puzzles-sparks.json',
    'content/drafts/cnt-12-arc4.json', 'content/drafts/cnt-14-arc4.json', 'content/drafts/cnt-16-capstones.json']) {
    for (const [key, value] of Object.entries(read(path))) if (Array.isArray(value)) (graph[key] ??= []).push(...value);
  }
  return graph;
}
export function collection(graph, kind) {
  return kind === 'step' ? graph.puzzleInstances.flatMap(p => p.steps) : graph[kind] ?? [];
}
