import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { makeHarness } from './harness.mjs';
const path = 'content/overrides/cnt-19-template-balance.json';
const bytes = readFileSync(path), overlay = JSON.parse(bytes);
const { manifest, projection } = makeHarness(overlay);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let count = 0;
try {
  const { openAttemptContext } = await server.ssrLoadModule('/src/domain/puzzle-attempt.ts');
  const { ContextExpressionPuzzle } = await server.ssrLoadModule('/src/components/ContextExpressionPuzzle.tsx');
  for (const puzzle of overlay.puzzleInstances) for (const step of puzzle.steps) {
    const context = openAttemptContext(manifest, projection, puzzle.id, step.id);
    assert(context);
    const html = renderToStaticMarkup(createElement(ContextExpressionPuzzle, {
      context, projection, createSubmission: () => ({ id: 'test-attempt', submittedAtUtc: '2027-02-01T00:00:00Z' }),
      onCheckpoint: () => {}, onRecordAttempt: () => {}, onContinue: () => {}, onExit: () => {},
    }));
    const doc = new JSDOM(html).window.document;
    assert([...doc.querySelectorAll('h2[lang]')].some(h => h.textContent === step.prompt && h.lang === 'ms-MY'));
    assert([...doc.querySelectorAll('div[lang]')].some(d => d.textContent.includes(puzzle.prompt) && d.lang === 'ms-MY'));
    for (const item of [...step.interaction.leftItems, ...step.interaction.rightItems]) assert(doc.body.textContent.includes(item.text));
    count++;
  }
  const result = { result: 'pass', renderedSteps: count, locale: 'ms-MY',
    overlaySha256: createHash('sha256').update(bytes).digest('hex'),
    scope: 'Actual matching component with synthetic surrounding content. Keyboard and responsive browser behavior are covered by the accepted runtime tests.' };
  if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-19/render-verification.json', JSON.stringify(result, null, 2) + '\n');
  console.log('Rendered', count, 'matching steps');
} finally { await server.close(); }
