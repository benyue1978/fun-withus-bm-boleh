import { readFileSync } from 'node:fs';
export const read = p => JSON.parse(readFileSync(p, 'utf8'));
export function originalGraph() {
  const graph = {};
  for (const p of ['content/drafts/cnt-01-target-graph.json', 'content/drafts/cnt-03-puzzles-transfer.json',
    'content/drafts/cnt-14-arc4.json', 'artifacts/CNT-03/provenance-overlay.json']) {
    for (const [key, value] of Object.entries(read(p))) if (Array.isArray(value)) (graph[key] ??= []).push(...value);
  }
  return graph;
}
