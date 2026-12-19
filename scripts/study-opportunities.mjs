import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import process from 'node:process';
import { prepareLangFix03Local } from './production-pack.mjs';
import { primaryReviewPrompt, nextReviewPrompt } from '../src/domain/review-context.ts';

const hash = value => createHash('sha256').update(value).digest('hex');
const key = value => value.trim().replace(/\s+/g, ' ').toLowerCase();
const require = (condition, message) => { if (!condition) throw new Error(message); };
const manifestSha256 = 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e';
const projectionSha256 = '0760a166b5a673682d85451565636453b1fd95cd6449dbe8197b1f6ac49ef4e0';

/** Pure binding of an already verified projection. No approval is implied. */
function studyBindings(projection, scoringProtocol) {
  require(typeof scoringProtocol === 'string' && scoringProtocol.length > 0, 'Missing scoring protocol');
  const mappings = new Map();
  const baselines = new Map();
  const lessonSteps = new Map();
  const promptIds = new Set();
  for (const prompt of projection.reviewPrompts) {
    require(prompt.id && !promptIds.has(prompt.id), 'Ambiguous review prompt ID');
    promptIds.add(prompt.id);
  }
  for (const edition of projection.editions) {
    const puzzles = projection.puzzles.filter(p => p.id === edition.puzzleInstanceId);
    require(puzzles.length === 1, 'Ambiguous edition puzzle');
    for (const step of puzzles[0].steps) {
      const { primary, ordinal } = primaryReviewPrompt(projection, puzzles[0].id, step.id);
      const alternateId = nextReviewPrompt(projection, {
        promptContentVersionId: projection.contentVersionRef.id, reviewPromptId: primary.id,
        targetId: step.targetId, editionOrdinal: ordinal,
      });
      const alternate = projection.reviewPrompts.find(p => p.id === alternateId);
      require(alternate && alternate.targetId === step.targetId && primary.targetId === step.targetId
        && typeof step.prompt === 'string' && step.prompt.trim()
        && primary.transferContext?.trim() && primary.answerModel?.trim()
        && alternate.transferContext?.trim() && alternate.answerModel?.trim()
        && key(alternate.transferContext) !== key(step.prompt)
        && key(alternate.transferContext) !== key(primary.transferContext),
      'Missing or ambiguous study context: ' + step.targetId);
      const scoringRevision = 'score-' + hash(JSON.stringify([
        scoringProtocol, primary.id, primary.transferContext, primary.answerModel,
        alternate.id, alternate.transferContext, alternate.answerModel,
      ]));
      const binding = { opportunityId: 'opportunity-' + hash(step.targetId), reviewPromptId: alternate.id,
        targetId: step.targetId, scoringRevision };
      const previous = mappings.get(step.targetId);
      require(!previous || (JSON.stringify(previous) === JSON.stringify(binding) && baselines.get(step.targetId) === primary.id),
        'Inconsistent repeated target: ' + step.targetId);
      mappings.set(step.targetId, binding);
      baselines.set(step.targetId, primary.id);
      lessonSteps.set(step.targetId, [...(lessonSteps.get(step.targetId) ?? []), step.id]);
    }
  }
  const opportunityBindings = [...mappings.values()].sort((a, b) => a.opportunityId < b.opportunityId ? -1 : a.opportunityId > b.opportunityId ? 1 : 0);
  require(new Set(opportunityBindings.map(b => b.reviewPromptId)).size === opportunityBindings.length, 'Duplicate opportunity prompt');
  const contextBindings = opportunityBindings.map(b => ({ ...b, baselinePromptId: baselines.get(b.targetId),
    lessonStepIds: lessonSteps.get(b.targetId) }));
  return { opportunityBindings, contextBindings };
}

export function bindStudyOpportunities(projection, scoringProtocol) {
  return studyBindings(projection, scoringProtocol).opportunityBindings;
}

export function generateStudyOpportunities(root, protocolRevision = 'proposed-self-check-v1') {
  require(typeof protocolRevision === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(protocolRevision), 'Invalid protocol revision');
  const config = JSON.parse(readFileSync(path.join(root, 'content/local-assembled-candidate.json'), 'utf8'));
  require(config.formatVersion === 1 && config.purpose === 'local-internal-evaluation'
    && config.sha256 === manifestSha256, 'Candidate configuration pin mismatch');
  const bundle = prepareLangFix03Local(root, config);
  const asset = bundle.assets.find(a => a.path === bundle.metadata.projection.path);
  require(asset && hash(asset.bytes) === projectionSha256 && bundle.metadata.projection.sha256 === projectionSha256,
    'Projection pin mismatch');
  const scoringFiles = ['src/domain/review-response.ts', 'src/domain/review-context.ts',
    'src/domain/review-scheduling.ts', 'src/learner/review-session.ts',
    'src/components/DueReview.tsx', 'src/components/JourneyDueReview.tsx']
    .map(file => ({ file, sha256: hash(readFileSync(path.join(root, file))) }));
  const scoringProtocol = 'review-self-check-v1:' + hash(JSON.stringify([protocolRevision, scoringFiles]));
  const { opportunityBindings, contextBindings } = studyBindings(JSON.parse(asset.bytes), scoringProtocol);
  require(opportunityBindings.length === 448, 'Expected 448 target bindings');
  return { opportunityBindings, audit: { status: 'unapproved-internal-candidate', manifestSha256,
    projectionSha256, protocolRevision, scoringProtocol, scoringFiles, targetCount: opportunityBindings.length, contextBindings } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  require(args.length === 0 || (args.length === 2 && args[0] === '--protocol-revision'), 'Usage: study-opportunities.mjs [--protocol-revision ID]');
  process.stdout.write(JSON.stringify(generateStudyOpportunities(process.cwd(), args[1]), null, 2) + '\n');
}
