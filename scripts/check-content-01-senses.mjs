import { readFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { checkContent01Senses } from './content-01-sense-contract.mjs';

const draft = 'content/public-drafts/content-01/';
const evidence = 'artifacts/CONTENT-01/';
const read = path => readFileSync(path);
try {
  const result = checkContent01Senses({
    packBytes: read(draft + 'pack.json'),
    locatorBytes: read(draft + 'source-locators.json'),
    reviewBytes: read(evidence + 'sense-review-cae0aa3.json'),
    recheckBytes: read(evidence + 'review.md'),
    authorHandoff: JSON.parse(read(evidence + 'author-handoff.json')),
    disposition: JSON.parse(read(evidence + 'coordinator-sense-disposition.json')),
  });
  console.log('CONTENT-01 scoped independent sense decisions bound:', result.decisions);
  console.log(result.scope);
} catch (error) {
  console.error('CONTENT-01 sense gate blocked:', error.message);
  process.exitCode = 1;
}
