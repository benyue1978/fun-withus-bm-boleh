import { readFileSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';

// This is a handoff gate, not a semantic validator. Only independently recorded
// sense decisions can resolve these provisional source matches.
const locators = JSON.parse(readFileSync('content/public-drafts/content-01/source-locators.json', 'utf8'));
const unresolved = locators.filter(loc => loc.senseStatus !== 'independently-supported' || !loc.reviewEvidence?.trim());
if (unresolved.length) {
  console.error('Source sense review remains open for ' + unresolved.length + ' targets:');
  for (const loc of unresolved) console.error('  ' + loc.form + ' (' + loc.senseStatus + ')');
  process.exitCode = 1;
} else console.log('All source sense decisions have recorded independent evidence.');
