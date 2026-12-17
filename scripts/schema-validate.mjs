import Ajv2020 from 'ajv/dist/2020.js';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { canonicalChecksum, containsIllFormedUnicode, packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest, typedResponseIdentity } from './evaluation-manifest.mjs';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtureDir = path.join(root, 'content/schema/fixtures');
const projectionKeys = new Set(['format', 'schemaVersion', 'packId', 'packVersion', 'locale', 'editionTimezone', 'editionReleaseLocalTime', 'editions', 'targets', 'puzzles', 'sparks', 'highlightRefs', 'reviewPrompts']);
const forbiddenKeys = new Set(['status', 'reviewer', 'reviewerId', 'actorId', 'runId', 'findings', 'rightsStatus', 'workflowStatus', 'releaseStatus', 'decision', 'reviewerQualification', 'answerVariantId', 'answerVariants', 'responseRoutes', 'feedbackRefId']);
const forbiddenValues = new Set(['draft', 'agent-review-pending', 'agent-reviewed', 'release-eligible', 'released']);
const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function issue(errors, id, detail) {
  errors.push({ id, detail });
}

function inputDiagnostic(errorId) {
  if (errorId === 'FIXTURE-UTF8-001') return 'A v1.1.0 or v1.2.0 fixture wrapper contains malformed UTF-8 bytes; decode without replacement before parsing.';
  if (errorId.endsWith('-UTF8-001')) return 'JSON artifact contains malformed UTF-8 bytes; decode without replacement before parsing.';
  if (errorId.endsWith('-NUMBER-001')) return 'JSON artifact contains a numeric token that is not an exact safe integer; reject it before JavaScript number rounding.';
  return 'Input JSON contains a duplicate object member name; duplicate names are not portable canonical JSON.';
}

function sameSet(left, right) {
  const leftValues = [...left];
  const rightValues = [...right];
  const leftSet = new Set(leftValues);
  const rightSet = new Set(rightValues);
  return leftSet.size === leftValues.length && rightSet.size === rightValues.length && leftSet.size === rightSet.size && [...leftSet].every((value) => rightSet.has(value));
}

function checkUniqueIds(pack, errors) {
  const groups = ['arcs', 'editions', 'targets', 'linguisticRecords', 'templates', 'puzzleInstances', 'sparks', 'highlightRefs', 'reviewPrompts', 'sources', 'contentAssets', 'evidenceLinks', 'rightsRecords', 'editorialReviews', 'contentVersions'];
  const seen = new Set();
  for (const group of groups) {
    for (const item of pack[group] ?? []) {
      if (seen.has(item.id)) issue(errors, 'GRAPH-ID-001', `Duplicate ID ${item.id}`);
      seen.add(item.id);
    }
  }
  const nested = (pack.puzzleInstances ?? []).flatMap((puzzle) => (puzzle.steps ?? []).flatMap((step) => [
    step,
    ...(step.options ?? []),
    ...Object.values(step.interaction ?? {}).filter(Array.isArray).flat(),
    ...(step.hints ?? []),
    ...(step.feedbackMessages ?? []),
    ...(step.answerVariants ?? []),
  ]));
  for (const item of nested) {
    if (seen.has(item.id)) issue(errors, 'GRAPH-ID-001', `Duplicate ID ${item.id}`);
    seen.add(item.id);
  }
}

function checkInteractionStep(step, template, errors) {
  const interaction = step.interaction;
  const kind = interaction.kind;
  if (template && template.interactionKind !== kind) issue(errors, 'INTERACTION-TEMPLATE-001', `Step ${step.id} uses ${kind}, but template ${template.id}@${template.version} requires ${template.interactionKind}.`);
  let ids;
  if (kind === 'situation-register-choice') ids = new Set(interaction.options.map((item) => item.id));
  if (kind === 'word-form-meaning') ids = {
    forms: new Set(interaction.forms.map((item) => item.id)),
    meanings: new Set(interaction.meanings.map((item) => item.id)),
  };
  if (kind === 'sentence-ordering') ids = new Set(interaction.items.map((item) => item.id));
  if (kind === 'context-expression-matching') ids = {
    left: new Set(interaction.leftItems.map((item) => item.id)),
    right: new Set(interaction.rightItems.map((item) => item.id)),
  };
  if (!step.answerVariants.some((answer) => answer.decision === 'accept')) issue(errors, 'INTERACTION-ANSWER-001', `Step ${step.id} needs at least one accepted response variant.`);
  const decisionByResponse = new Map();
  for (const answer of step.answerVariants) {
    const response = answer.response;
    if (response.kind !== kind) {
      issue(errors, 'INTERACTION-ANSWER-KIND-001', `Answer variant ${answer.id} has ${response.kind}; step ${step.id} uses ${kind}.`);
      continue;
    }
    const identity = typedResponseIdentity(response);
    const priorDecision = decisionByResponse.get(identity);
    if (priorDecision && priorDecision !== answer.decision) issue(errors, 'INTERACTION-ANSWER-CONFLICT-001', `Step ${step.id} assigns conflicting decisions to the same typed response.`);
    else decisionByResponse.set(identity, answer.decision);
    if (kind === 'situation-register-choice' && !ids.has(response.optionId)) issue(errors, 'INTERACTION-ITEM-REF-001', `Answer variant ${answer.id} references missing option ${response.optionId}.`);
    if (kind === 'word-form-meaning' && (!ids.forms.has(response.formId) || !ids.meanings.has(response.meaningId))) issue(errors, 'INTERACTION-ITEM-REF-001', `Answer variant ${answer.id} references a missing form or meaning.`);
    if (kind === 'sentence-ordering') {
      if (response.orderedItemIds.some((id) => !ids.has(id))) issue(errors, 'INTERACTION-ITEM-REF-001', `Answer variant ${answer.id} references a missing ordering item.`);
      if (answer.decision === 'accept' && !sameSet(response.orderedItemIds, ids)) issue(errors, 'INTERACTION-ORDER-CARDINALITY-001', `Accepted response ${answer.id} must order every item exactly once.`);
    }
    if (kind === 'context-expression-matching') {
      const left = response.pairs.map(({ leftItemId }) => leftItemId);
      const right = response.pairs.map(({ rightItemId }) => rightItemId);
      if (response.pairs.some(({ leftItemId, rightItemId }) => !ids.left.has(leftItemId) || !ids.right.has(rightItemId))) issue(errors, 'INTERACTION-ITEM-REF-001', `Answer variant ${answer.id} references a missing context or expression.`);
      if (new Set(left).size !== left.length || new Set(right).size !== right.length) issue(errors, 'INTERACTION-MATCH-PAIR-001', `Answer variant ${answer.id} repeats a context or expression.`);
      if (answer.decision === 'accept' && (!sameSet(left, ids.left) || !sameSet(right, ids.right))) issue(errors, 'INTERACTION-MATCH-COVERAGE-001', `Accepted response ${answer.id} must pair every context and expression exactly once.`);
    }
  }
}

function checkHintsAndFeedback(puzzle, step, errors) {
  if (step.hints.length !== 2 || step.hints[0].level !== 1 || step.hints[1].level !== 2) {
    issue(errors, 'HINT-LEVEL-001', `Step ${step.id} must expose exactly ordered hint levels 1 and 2.`);
  }
  for (const hint of step.hints) if (hint.locale !== puzzle.learningLocale) {
    issue(errors, 'HINT-LOCALE-001', `Hint ${hint.id} must use puzzle learningLocale ${puzzle.learningLocale}; no fallback is allowed.`);
  }
  const feedbackById = new Map();
  const duplicateFeedbackIds = new Set();
  for (const message of step.feedbackMessages) {
    if (feedbackById.has(message.id)) duplicateFeedbackIds.add(message.id);
    else feedbackById.set(message.id, message);
    if (message.locale !== puzzle.learningLocale) {
      issue(errors, 'FEEDBACK-LOCALE-001', `Feedback ${message.id} must use puzzle learningLocale ${puzzle.learningLocale}; no fallback is allowed.`);
    }
  }
  for (const id of duplicateFeedbackIds) issue(errors, 'FEEDBACK-ID-001', `Step ${step.id} contains duplicate feedback ID ${id}.`);
  for (const answer of step.answerVariants) {
    if (!feedbackById.has(answer.feedbackRefId) || duplicateFeedbackIds.has(answer.feedbackRefId)) {
      issue(errors, 'FEEDBACK-REF-001', `Answer variant ${answer.id} must resolve exactly one feedback message on step ${step.id}.`);
    }
  }
  const routeByResponse = new Map();
  for (const answer of step.answerVariants) {
    const identity = typedResponseIdentity(answer.response);
    if (identity === null) continue;
    const prior = routeByResponse.get(identity);
    if (prior && prior.feedbackRefId !== answer.feedbackRefId && prior.decision === answer.decision) {
      issue(errors, 'FEEDBACK-ROUTE-CONFLICT-001', `Step ${step.id} maps one typed response to multiple feedback messages.`);
    } else if (!prior) routeByResponse.set(identity, answer);
  }
}

function checkPack(pack, errors) {
  const byId = (items) => new Map((items ?? []).map((item) => [item.id, item]));
  const arcs = byId(pack.arcs); const editions = byId(pack.editions); const targets = byId(pack.targets);
  const records = byId(pack.linguisticRecords); const templates = byId(pack.templates);
  const puzzles = byId(pack.puzzleInstances); const sparks = byId(pack.sparks);
  const prompts = byId(pack.reviewPrompts); const sources = byId(pack.sources);
  const rights = byId(pack.rightsRecords); const assets = byId(pack.contentAssets); const evidence = byId(pack.evidenceLinks);
  const highlightRefs = byId(pack.highlightRefs);
  const steps = byId((pack.puzzleInstances ?? []).flatMap((puzzle) => puzzle.steps ?? []));
  const answerVariants = byId((pack.puzzleInstances ?? []).flatMap((puzzle) => (puzzle.steps ?? []).flatMap((step) => step.answerVariants ?? [])));
  const editorialReviews = byId(pack.editorialReviews);
  if (JSON.stringify(pack.arcIds) !== JSON.stringify((pack.arcs ?? []).map((arc) => arc.id))) issue(errors, 'GRAPH-PACK-REF-001', 'Pack arcIds must exactly match ordered Arc records.');
  if (JSON.stringify(pack.editionIds) !== JSON.stringify((pack.editions ?? []).map((edition) => edition.id))) issue(errors, 'GRAPH-PACK-REF-001', 'Pack editionIds must exactly match ordered Edition records.');
  const expanded = pack.schemaVersion === '1.3.0';
  if (pack.arcs?.length !== (expanded ? 8 : 4)) issue(errors, 'GRAPH-ARC-001', expanded ? 'Pack must contain exactly eight Arcs.' : 'Pack must contain exactly four Arcs.');
  if (pack.editions?.length !== (expanded ? 60 : 30)) issue(errors, 'GRAPH-EDITION-001', expanded ? 'Pack must contain exactly 60 editions.' : 'Pack must contain exactly 30 editions.');
  if ((expanded ? pack.targets?.length < 400 || pack.targets?.length > 500 : pack.targets?.length !== 140)) issue(errors, 'GRAPH-TARGET-001', expanded ? 'Pack must contain 400–500 primary targets.' : 'Pack must contain exactly 140 primary targets.');
  const totalSteps = (pack.puzzleInstances ?? []).reduce((total, puzzle) => total + puzzle.steps.length, 0);
  if (pack.puzzleInstances?.length !== (expanded ? 60 : 30) || (!expanded && totalSteps !== 150)) issue(errors, 'GRAPH-PUZZLE-CARDINALITY-001', expanded ? 'Pack must contain exactly 60 puzzles.' : 'Pack must contain exactly 30 puzzles and 150 steps.');
  if (pack.sparks?.length !== (expanded ? 60 : 30)) issue(errors, 'GRAPH-SPARK-CARDINALITY-001', expanded ? 'Pack must contain exactly 60 Sparks.' : 'Pack must contain exactly 30 Sparks.');
  if (pack.templates?.length !== 4) issue(errors, 'GRAPH-TEMPLATE-COUNT-001', 'Pack must contain four supported templates.');

  if (expanded) {
    const dates = (pack.editions ?? []).map((edition) => edition.releaseLocalDate);
    for (const [index, date] of dates.entries()) {
      const parsed = new Date(`${date}T00:00:00Z`);
      if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || (index > 0 && date <= dates[index - 1])) {
        issue(errors, 'GRAPH-EDITION-ORDER-001', `Edition at index ${index} must have a valid, strictly increasing local date.`);
      }
    }
    for (const [index, arc] of (pack.arcs ?? []).entries()) {
      const expected = (pack.editions ?? []).slice(index * 7, index * 7 + 7).map(({ id }) => id);
      if (!isDeepStrictEqual(arc.editionIds, expected)) issue(errors, 'GRAPH-ARC-ORDER-001', `Arc ${arc.id} must list its seven consecutive daily editions in order.`);
    }
  }
  const templateCounts = new Map([...templates.keys()].map((id) => [id, 0]));
  for (const [index, arc] of (pack.arcs ?? []).entries()) {
    if (arc.sequence !== index + 1 || arc.editionIds.some((id) => !editions.has(id))) issue(errors, 'GRAPH-ARC-REF-001', `Arc ${arc.id} sequence or edition references are invalid.`);
  }
  for (const [index, edition] of (pack.editions ?? []).entries()) {
    const daily = index < (expanded ? 56 : 28);
    if ((daily && (edition.editionType !== 'daily' || !edition.arcId || !arcs.has(edition.arcId))) || (!daily && (edition.editionType !== 'synthesis' || edition.arcId !== null))) {
      issue(errors, 'GRAPH-EDITION-ARC-001', `Edition ${edition.id} has an invalid type/Arc relationship.`);
    }
    if (!puzzles.has(edition.puzzleInstanceId) || puzzles.get(edition.puzzleInstanceId).editionId !== edition.id || pack.puzzleInstances.filter((puzzle) => puzzle.editionId === edition.id).length !== 1) issue(errors, 'GRAPH-PUZZLE-001', `Edition ${edition.id} must have exactly one matching puzzle.`);
    if (!sparks.has(edition.sparkId) || sparks.get(edition.sparkId).editionId !== edition.id || pack.sparks.filter((spark) => spark.editionId === edition.id).length !== 1) issue(errors, 'GRAPH-SPARK-001', `Edition ${edition.id} must have exactly one matching Spark.`);
    if (daily && (expanded ? edition.newTargetIds.length < 7 || edition.newTargetIds.length > 9 || edition.reviewPromptIds.length !== edition.newTargetIds.length * 2 : edition.newTargetIds.length !== 5 || edition.reviewPromptIds.length !== 5)) issue(errors, 'GRAPH-EDITION-CARDINALITY-001', `Daily edition ${edition.id} has invalid target and prompt counts.`);
    if (!daily && (edition.newTargetIds.length !== 0 || edition.reviewPromptIds.length !== 0)) issue(errors, 'GRAPH-SYNTHESIS-001', `Synthesis edition ${edition.id} must not introduce targets or prompts.`);
    for (const targetId of edition.newTargetIds) if (!targets.has(targetId)) issue(errors, 'GRAPH-EDITION-REF-001', `Edition ${edition.id} references missing target ${targetId}.`);
    for (const promptId of edition.reviewPromptIds) if (!prompts.has(promptId) || prompts.get(promptId).introducedByEditionId !== edition.id) issue(errors, 'GRAPH-EDITION-REF-001', `Edition ${edition.id} references invalid transfer prompt ${promptId}.`);
    if (expanded && daily && edition.arcId !== pack.arcs[Math.floor(index / 7)]?.id) issue(errors, 'GRAPH-ARC-ORDER-001', `Edition ${edition.id} belongs to the wrong Arc.`);
    const arc = arcs.get(edition.arcId);
    if (arc && !arc.editionIds.includes(edition.id)) issue(errors, 'GRAPH-ARC-REF-001', `Arc ${arc.id} does not list ${edition.id}.`);
    if (daily) {
      const puzzle = puzzles.get(edition.puzzleInstanceId);
      const newTargetSet = new Set(edition.newTargetIds);
      if (puzzle && (expanded ? !isDeepStrictEqual(edition.newTargetIds, puzzle.steps.map((step) => step.targetId)) : !sameSet(newTargetSet, puzzle.steps.map((step) => step.targetId)))) issue(errors, 'GRAPH-EDITION-OWNERSHIP-001', `Edition ${edition.id} new targets do not match its introducing puzzle steps.`);
      const promptTargetSet = edition.reviewPromptIds.map((id) => prompts.get(id)?.targetId).filter(Boolean);
      const promptCoverage = expanded ? [...newTargetSet].every((id) => promptTargetSet.filter((targetId) => targetId === id).length === 2) : sameSet(newTargetSet, promptTargetSet);
      if (promptTargetSet.length !== edition.reviewPromptIds.length || !promptCoverage) issue(errors, 'GRAPH-TRANSFER-OWNERSHIP-001', `Edition ${edition.id} transfer prompts do not cover its new targets.`);
    }
  }
  for (const puzzle of pack.puzzleInstances ?? []) {
    if (!editions.has(puzzle.editionId) || editions.get(puzzle.editionId).puzzleInstanceId !== puzzle.id) issue(errors, 'GRAPH-PUZZLE-EDITION-001', `Puzzle ${puzzle.id} is not the Puzzle owned by its Edition ${puzzle.editionId}.`);
    const template = templates.get(puzzle.templateRef.id);
    if (!template || template.version !== puzzle.templateRef.version) issue(errors, 'GRAPH-TEMPLATE-001', `Puzzle ${puzzle.id} references an unsupported template version.`);
    else templateCounts.set(template.id, (templateCounts.get(template.id) ?? 0) + 1);
    if (puzzle.stepIds.length !== puzzle.steps.length || puzzle.targetIds.length !== puzzle.steps.length || (!expanded && puzzle.steps.length !== 5) || puzzle.steps.some((step, i) => step.id !== puzzle.stepIds[i] || step.targetId !== puzzle.targetIds[i])) issue(errors, 'GRAPH-STEP-001', `Puzzle ${puzzle.id} step arrays do not match ordered step records.`);
    for (const [index, step] of puzzle.steps.entries()) {
      if (step.sequence !== index + 1) issue(errors, 'GRAPH-STEP-SEQUENCE-001', `Puzzle ${puzzle.id} step ${step.id} has sequence ${step.sequence}; expected ${index + 1}.`);
      if (!targets.has(step.targetId)) issue(errors, 'GRAPH-TARGET-REF-001', `Step ${step.id} references missing target ${step.targetId}.`);
      if (pack.schemaVersion === '1.0.0') {
        if (step.options.filter((option) => option.correct).length !== 1) issue(errors, 'GRAPH-ANSWER-001', `Step ${step.id} must have exactly one correct option.`);
        if (step.options.some((option) => !option.rationale.trim())) issue(errors, 'GRAPH-ANSWER-001', `Step ${step.id} has an option without a rationale.`);
      } else checkInteractionStep(step, template, errors);
      if (['1.2.0', '1.3.0'].includes(pack.schemaVersion)) checkHintsAndFeedback(puzzle, step, errors);
      if (step.answerVariants.some((answer) => !answer.rationale.trim())) issue(errors, 'GRAPH-ANSWER-001', `Step ${step.id} has an answer without a rationale.`);
    }
  }
  for (const [id, count] of templateCounts) if (expanded ? count !== 15 : count < 7 || count > 8) issue(errors, 'GRAPH-TEMPLATE-DISTRIBUTION-001', `Template ${id} is assigned ${count} times; expected ${expanded ? '15' : '7–8'}.`);
  for (const target of pack.targets ?? []) {
    const introduction = steps.get(target.introducedByStepId);
    const introductionPuzzle = (pack.puzzleInstances ?? []).find((puzzle) => puzzle.steps.some((step) => step.id === target.introducedByStepId));
    const introductionEdition = introductionPuzzle ? editions.get(introductionPuzzle.editionId) : undefined;
    if (!introduction || introduction.targetId !== target.id || introductionEdition?.editionType !== 'daily' || !introductionEdition.newTargetIds.includes(target.id)) issue(errors, 'GRAPH-TARGET-INTRO-001', `Target ${target.id} must resolve from a matching step in its introducing daily Edition.`);
    const targetRecords = (pack.linguisticRecords ?? []).filter((record) => record.targetId === target.id);
    if (targetRecords.length < 2 || targetRecords.length > 3) issue(errors, 'GRAPH-LINGUISTIC-CARDINALITY-001', `Target ${target.id} needs 2–3 linguistic records.`);
    if (!pack.editions.some((edition) => edition.newTargetIds.includes(target.id))) issue(errors, 'GRAPH-EDITION-REF-001', `Target ${target.id} is not listed by an introducing edition.`);
  }
  for (const record of pack.linguisticRecords ?? []) if (!targets.has(record.targetId)) issue(errors, 'GRAPH-LINGUISTIC-REF-001', `Linguistic record ${record.id} references missing target ${record.targetId}.`);
  if (pack.linguisticRecords?.length < (expanded ? pack.targets.length * 2 : 280) || pack.linguisticRecords?.length > (expanded ? pack.targets.length * 3 : 420)) issue(errors, 'GRAPH-LINGUISTIC-TOTAL-001', expanded ? 'Each target needs 2–3 linguistic records.' : 'Pack needs 280–420 linguistic records.');
  if (pack.reviewPrompts?.length !== (expanded ? pack.targets.length * 2 : 140)) issue(errors, 'GRAPH-TRANSFER-001', expanded ? 'Pack must contain exactly two transfer prompts per target.' : 'Pack must contain exactly one first-transfer prompt per target.');
  for (const target of pack.targets ?? []) {
    const prompts = (pack.reviewPrompts ?? []).filter((prompt) => prompt.targetId === target.id);
    const contexts = new Set(prompts.map(({ transferContext }) => transferContext.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en')));
    if (prompts.length !== (expanded ? 2 : 1) || (expanded && contexts.size !== 2)) issue(errors, 'GRAPH-TRANSFER-001', `Target ${target.id} needs distinct transfer contexts in the required count.`);
  }
  for (const prompt of pack.reviewPrompts ?? []) if (!targets.has(prompt.targetId) || !editions.has(prompt.introducedByEditionId)) issue(errors, 'GRAPH-TRANSFER-REF-001', `Prompt ${prompt.id} has a dangling target or edition.`);

  for (const link of pack.evidenceLinks ?? []) {
    const subjectCollection = { target: targets, linguisticRecord: records, spark: sparks, step: steps, reviewPrompt: prompts }[link.subjectType];
    if (!subjectCollection?.has(link.subjectId) || !sources.has(link.sourceId)) issue(errors, 'PROV-SUBJECT-001', `Evidence link ${link.id} has an unresolved subject or source.`);
  }
  for (const target of pack.targets ?? []) for (const linkId of target.evidenceLinkIds) if (evidence.get(linkId)?.subjectId !== target.id) issue(errors, 'PROV-LINK-001', `Target ${target.id} has invalid evidence link ${linkId}.`);
  for (const record of pack.linguisticRecords ?? []) for (const linkId of record.evidenceLinkIds) if (evidence.get(linkId)?.subjectId !== record.id) issue(errors, 'PROV-LINK-001', `Record ${record.id} has invalid evidence link ${linkId}.`);
  for (const target of pack.targets ?? []) if (target.evidenceLinkIds.length === 0) issue(errors, 'PROV-LINK-001', `Target ${target.id} has no evidence link.`);
  for (const record of pack.linguisticRecords ?? []) if (record.evidenceLinkIds.length === 0) issue(errors, 'PROV-LINK-001', `Record ${record.id} has no evidence link.`);
  for (const spark of pack.sparks ?? []) {
    if (!editions.has(spark.editionId) || editions.get(spark.editionId).sparkId !== spark.id) issue(errors, 'GRAPH-SPARK-EDITION-001', `Spark ${spark.id} is not the Spark owned by its Edition ${spark.editionId}.`);
    if (spark.evidenceLinkIds.length === 0) issue(errors, 'PROV-LINK-001', `Spark ${spark.id} has no evidence link.`);
    for (const linkId of spark.evidenceLinkIds) if (evidence.get(linkId)?.subjectId !== spark.id) issue(errors, 'PROV-LINK-001', `Spark ${spark.id} has invalid evidence link ${linkId}.`);
  }
  for (const source of pack.sources ?? []) for (const rightsId of source.rightsRecordIds) if (rights.get(rightsId)?.subjectType !== 'sourceRecord' || rights.get(rightsId)?.subjectId !== source.id) issue(errors, 'PROV-RIGHTS-001', `Source ${source.id} has invalid rights reference ${rightsId}.`);
  for (const source of pack.sources ?? []) if (source.rightsRecordIds.length === 0) issue(errors, 'PROV-RIGHTS-001', `Source ${source.id} has no rights record.`);
  for (const asset of pack.contentAssets ?? []) for (const rightsId of asset.rightsRecordIds) if (rights.get(rightsId)?.subjectType !== 'contentAsset' || rights.get(rightsId)?.subjectId !== asset.id) issue(errors, 'PROV-RIGHTS-001', `Asset ${asset.id} has invalid rights reference ${rightsId}.`);
  for (const rightsRecord of pack.rightsRecords ?? []) {
    if ((rightsRecord.subjectType === 'sourceRecord' && !sources.has(rightsRecord.subjectId)) || (rightsRecord.subjectType === 'contentAsset' && !assets.has(rightsRecord.subjectId))) issue(errors, 'PROV-RIGHTS-001', `Rights ${rightsRecord.id} references a missing subject.`);
  }

  for (const spark of pack.sparks ?? []) for (const refId of spark.highlightRefIds) if (highlightRefs.get(refId)?.sparkId !== spark.id) issue(errors, 'GRAPH-HIGHLIGHT-REF-001', `Spark ${spark.id} has invalid highlight reference ${refId}.`);
  for (const ref of pack.highlightRefs ?? []) {
    const spark = sparks.get(ref.sparkId);
    if (!spark || !targets.has(ref.targetId) || spark.body.normalize('NFC') !== spark.body || ref.endOffset <= ref.startOffset || ref.endOffset > [...spark.body].length || sha256(spark.body) !== ref.bodyChecksum) issue(errors, 'GRAPH-HIGHLIGHT-001', `Highlight ${ref.id} does not match an NFC Spark body span/checksum.`);
  }
  const reviewableSubjects = { target: targets, linguisticRecord: records, spark: sparks, step: steps, reviewPrompt: prompts, answerVariant: answerVariants };
  for (const review of pack.editorialReviews ?? []) {
    const subjectCollection = reviewableSubjects[review.subjectType];
    if (!subjectCollection?.has(review.subjectId)) issue(errors, 'REVIEW-SUBJECT-001', `Editorial review ${review.id} has an unresolved subject.`);
  }
  for (const [subjectType, collection] of Object.entries({ target: pack.targets, linguisticRecord: pack.linguisticRecords, spark: pack.sparks, reviewPrompt: pack.reviewPrompts, answerVariant: [...answerVariants.values()] })) {
    for (const subject of collection ?? []) for (const reviewId of subject.editorialReviewIds ?? []) {
      const review = editorialReviews.get(reviewId);
      if (!review) issue(errors, 'REVIEW-REF-001', `${subjectType} ${subject.id} references missing editorial review ${reviewId}.`);
      else if (review.subjectType !== subjectType || review.subjectId !== subject.id) issue(errors, 'REVIEW-SUBJECT-001', `${subjectType} ${subject.id} references review ${reviewId} for another subject.`);
    }
  }

  const versionEntities = {
    pack: new Map([[pack.packId, pack]]), arc: arcs, edition: editions, target: targets,
    puzzle: puzzles, spark: sparks, reviewPrompt: prompts,
  };
  const matchingPackVersions = (pack.contentVersions ?? []).filter((version) => version.entityType === 'pack' && version.entityId === pack.packId && version.entityVersion === pack.packVersion);
  if (matchingPackVersions.length !== 1) issue(errors, 'VERSION-CARDINALITY-001', 'Pack requires exactly one ContentVersion matching its current pack ID and version.');
  if (['1.1.0', '1.2.0', '1.3.0'].includes(pack.schemaVersion)) for (const puzzle of pack.puzzleInstances ?? []) {
    const puzzleVersions = (pack.contentVersions ?? []).filter((version) => version.entityType === 'puzzle' && version.entityId === puzzle.id);
    if (puzzleVersions.length !== 1) issue(errors, 'VERSION-PUZZLE-CARDINALITY-001', `Puzzle ${puzzle.id} requires exactly one ContentVersion for attempt snapshots.`);
  }
  for (const version of pack.contentVersions ?? []) {
    if (version.packId !== pack.packId || !versionEntities[version.entityType]?.has(version.entityId)) issue(errors, 'VERSION-REF-001', `Content version ${version.id} does not resolve to a supported entity in this pack.`);
    if (version.entityType === 'pack' && version.entityVersion !== pack.packVersion) issue(errors, 'VERSION-REF-001', `Content version ${version.id} does not match the current pack version.`);
    if (['1.1.0', '1.2.0', '1.3.0'].includes(pack.schemaVersion) && versionEntities[version.entityType]?.has(version.entityId)) {
      try {
        const actualChecksum = version.entityType === 'pack'
          ? packContentChecksum(pack)
          : canonicalChecksum(versionEntities[version.entityType].get(version.entityId));
        if (actualChecksum !== version.checksum) issue(errors, 'VERSION-CHECKSUM-001', `Content version ${version.id} checksum does not match its canonical entity snapshot.`);
      } catch (error) {
        if (!(error instanceof TypeError) || !error.message.startsWith('Canonical JSON contains')) throw error;
        issue(errors, 'VERSION-CANONICAL-INPUT-001', 'Canonical checksum input contains a non-portable number or Unicode value.');
      }
    }
  }
}

function checkProjection(projection, errors, validateProjection, expectedProjection, schemaVersion) {
  const schemaValid = validateProjection(projection);
  if (!schemaValid) issue(errors, 'PROJECTION-SCHEMA-001', `Learner projection failed its allowlist schema: ${ajv.errorsText(validateProjection.errors)}`);
  if (!projection || typeof projection !== 'object' || Array.isArray(projection)) return;
  if (['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion) && containsIllFormedUnicode(projection)) {
    issue(errors, 'PROJECTION-UNICODE-001', 'Learner projection contains ill-formed Unicode; preserve valid Unicode scalar values without repair before validation.');
    return;
  }

  const allowedProjectionKeys = new Set(projectionKeys);
  if (['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion)) allowedProjectionKeys.add('contentVersionRef');
  if (Object.keys(projection).some((key) => !allowedProjectionKeys.has(key)) || [...allowedProjectionKeys].some((key) => !(key in projection))) issue(errors, 'PROJECTION-ALLOWLIST-001', 'Learner projection does not match the explicit top-level allowlist.');
  const checkItems = (items, allowed, label) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (item && typeof item === 'object' && !Array.isArray(item) && Object.keys(item).some((key) => !allowed.has(key))) {
        issue(errors, 'PROJECTION-ALLOWLIST-001', `${label} contains a field outside its learner allowlist.`);
      }
    }
  };
  const puzzles = Array.isArray(projection.puzzles) ? projection.puzzles : [];
  const steps = puzzles.flatMap((puzzle) => Array.isArray(puzzle?.steps) ? puzzle.steps : []);
  const options = steps.flatMap((step) => Array.isArray(step?.options) ? step.options : []);
  checkItems(projection.editions, new Set(['id', 'releaseLocalDate', 'editionType', 'arcId', 'puzzleInstanceId', 'sparkId']), 'Edition projection');
  checkItems(projection.targets, new Set(['id', 'kind', 'forms', 'glosses', 'register', 'region']), 'Target projection');
  checkItems(projection.puzzles, new Set(['id', 'editionId', 'templateRef', 'authoringLocale', 'learningLocale', 'prompt', ...(['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion) ? ['contentVersionRef'] : []), 'steps']), 'Puzzle projection');
  if (schemaVersion === '1.0.0') {
    checkItems(steps, new Set(['id', 'sequence', 'targetId', 'prompt', 'options']), 'Step projection');
    checkItems(options, new Set(['id', 'label', 'correct', 'rationale']), 'Option projection');
  } else if (schemaVersion === '1.1.0') checkItems(steps, new Set(['id', 'sequence', 'targetId', 'prompt', 'interaction', 'acceptedResponses']), 'Step projection');
  else checkItems(steps, new Set(['id', 'sequence', 'targetId', 'prompt', 'interaction', 'hints', 'feedbackMessages']), 'Step projection');
  checkItems(projection.sparks, new Set(['id', 'editionId', 'title', 'body', 'highlightRefIds']), 'Spark projection');
  checkItems(projection.highlightRefs, new Set(['id', 'sparkId', 'targetId', 'locale', 'startOffset', 'endOffset', 'bodyChecksum']), 'HighlightRef projection');
  checkItems(projection.reviewPrompts, new Set(['id', 'targetId', 'transferContext', 'answerModel', 'introducedByEditionId']), 'Transfer projection');

  const visit = (value, pathName = '$') => {
    if (Array.isArray(value)) return value.forEach((item, index) => visit(item, `${pathName}[${index}]`));
    if (!value || typeof value !== 'object') {
      if (typeof value === 'string' && forbiddenValues.has(value)) issue(errors, 'PROJECTION-INTERNAL-001', `Internal workflow value at ${pathName}.`);
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      if (forbiddenKeys.has(key)) issue(errors, 'PROJECTION-INTERNAL-001', `Forbidden internal field ${key} at ${pathName}.`);
      visit(child, `${pathName}.${key}`);
    }
  };
  visit(projection);

  if (!schemaValid) return;
  if (expectedProjection && !isDeepStrictEqual(projection, expectedProjection)) issue(errors, 'PROJECTION-MISMATCH-001', 'Learner projection does not equal the explicit allowlist projection of this pack.');

  const projectedSparks = new Map(projection.sparks.map((spark) => [spark.id, spark]));
  const projectedTargets = new Map(projection.targets.map((target) => [target.id, target]));
  const projectedRefs = new Map();
  let hasInvalidHighlightReference = false;
  for (const ref of projection.highlightRefs) {
    if (projectedRefs.has(ref.id)) hasInvalidHighlightReference = true;
    projectedRefs.set(ref.id, ref);
    const spark = projectedSparks.get(ref.sparkId);
    if (!spark || !projectedTargets.has(ref.targetId) || spark.body.normalize('NFC') !== spark.body || ref.endOffset <= ref.startOffset || ref.endOffset > [...spark.body].length || sha256(spark.body) !== ref.bodyChecksum) {
      hasInvalidHighlightReference = true;
    }
  }
  for (const spark of projection.sparks) for (const refId of spark.highlightRefIds) if (projectedRefs.get(refId)?.sparkId !== spark.id) hasInvalidHighlightReference = true;
  if (hasInvalidHighlightReference) issue(errors, 'PROJECTION-HIGHLIGHT-REF-001', 'A projected Spark HighlightRef is missing, duplicated, mismatched, or has an invalid Target/span/checksum.');
}

function checkEvaluationManifest(manifest, pack, errors, validateManifest, projection) {
  if (!manifest) {
    issue(errors, 'EVALUATOR-SCHEMA-001', `A v${pack.schemaVersion} pack requires a separate evaluator-only manifest.`);
    return;
  }
  if (containsIllFormedUnicode(manifest)) {
    issue(errors, 'EVALUATOR-UNICODE-001', 'Evaluator manifest contains ill-formed Unicode; preserve valid Unicode scalar values without repair before validation.');
    return;
  }
  if (!validateManifest(manifest)) {
    issue(errors, 'EVALUATOR-SCHEMA-001', `Evaluator manifest failed its allowlist schema: ${ajv.errorsText(validateManifest.errors)}`);
    return;
  }
  if (!isDeepStrictEqual(manifest, buildEvaluationManifest(pack))) issue(errors, 'EVALUATOR-MISMATCH-001', 'Evaluator manifest does not exactly match the pack version, puzzle/template references, and typed response routes.');
  if (['1.2.0', '1.3.0'].includes(pack.schemaVersion) && isDeepStrictEqual(manifest, buildEvaluationManifest(pack))) {
    const projectedMessages = new Map();
    for (const puzzle of projection?.puzzles ?? []) for (const step of puzzle.steps ?? []) {
      projectedMessages.set(`${puzzle.id}:${step.id}`, new Map((step.feedbackMessages ?? []).map((message) => [message.id, message])));
    }
    for (const puzzle of manifest.puzzles) for (const step of puzzle.steps) for (const route of step.responseRoutes) {
      const messages = projectedMessages.get(`${puzzle.id}:${step.id}`);
      if (!messages?.has(route.feedbackRefId)) issue(errors, 'FEEDBACK-REF-001', `Evaluator route for ${puzzle.id}/${step.id} does not resolve to learner-projected feedback.`);
    }
  }
}

const ajv = new Ajv2020({ allErrors: true, strict: true });
const contracts = new Map();
for (const [schemaVersion, schemaFile, projectionFile, evaluatorFile] of [
  ['1.0.0', 'content.schema.json', 'learner-projection.schema.json', null],
  ['1.1.0', 'content.schema.v1.1.0.json', 'learner-projection.v1.1.0.schema.json', 'evaluation-manifest.v1.1.0.schema.json'],
  ['1.3.0', 'content.schema.v1.3.0.json', 'learner-projection.v1.3.0.schema.json', 'evaluation-manifest.v1.3.0.schema.json'],
  ['1.2.0', 'content.schema.v1.2.0.json', 'learner-projection.v1.2.0.schema.json', 'evaluation-manifest.v1.2.0.schema.json'],
]) {
  const contentSchema = JSON.parse(readFileSync(path.join(root, 'content/schema', schemaFile), 'utf8'));
  const projectionSchema = JSON.parse(readFileSync(path.join(root, 'content/schema', projectionFile), 'utf8'));
  const evaluationSchema = evaluatorFile ? JSON.parse(readFileSync(path.join(root, 'content/schema', evaluatorFile), 'utf8')) : null;
  ajv.addSchema(contentSchema);
  if (evaluationSchema) ajv.addSchema(evaluationSchema);
  contracts.set(schemaVersion, { contentSchema, projectionSchema, evaluationSchema });
}
for (const contract of contracts.values()) {
  contract.validatePack = ajv.compile(contract.contentSchema);
  contract.validateProjection = ajv.compile(contract.projectionSchema);
  if (contract.evaluationSchema) contract.validateEvaluation = ajv.compile(contract.evaluationSchema);
}

function findFixtures(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) return findFixtures(path.join(directory, entry.name), relative);
    return /^(valid|invalid)-.*\.json$/.test(entry.name) ? [relative] : [];
  }).sort();
}

function scanJsonSource(source) {
  let index = 0;
  const duplicates = [];
  const numbers = [];
  const skipWhitespace = () => { while (/\s/.test(source[index] ?? '')) index += 1; };
  const parseString = () => {
    const start = index;
    index += 1;
    while (index < source.length) {
      if (source[index] === '\\') index += 2;
      else if (source[index++] === '"') break;
    }
    return JSON.parse(source.slice(start, index));
  };
  const parseValue = (currentPath) => {
    skipWhitespace();
    if (source[index] === '"') { parseString(); return; }
    if (source[index] === '{') {
      index += 1;
      skipWhitespace();
      if (source[index] === '}') { index += 1; return; }
      const names = new Set();
      while (index < source.length) {
        skipWhitespace();
        const key = parseString();
        const childPath = `${currentPath}.${key}`;
        if (names.has(key)) duplicates.push(childPath);
        names.add(key);
        skipWhitespace();
        index += 1;
        parseValue(childPath);
        skipWhitespace();
        if (source[index] === '}') { index += 1; return; }
        index += 1;
      }
      return;
    }
    if (source[index] === '[') {
      index += 1;
      skipWhitespace();
      if (source[index] === ']') { index += 1; return; }
      let itemIndex = 0;
      while (index < source.length) {
        parseValue(`${currentPath}[${itemIndex}]`);
        itemIndex += 1;
        skipWhitespace();
        if (source[index] === ']') { index += 1; return; }
        index += 1;
      }
      return;
    }
    const start = index;
    while (index < source.length && !/[\s,}\]]/.test(source[index])) index += 1;
    const token = source.slice(start, index);
    if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(token)) numbers.push({ path: currentPath, token });
  };
  parseValue('$');
  return { duplicates, numbers };
}

function duplicateMemberErrorId(memberPath) {
  if (memberPath.startsWith('$.pack.')) return 'CONTENT-JSON-DUPLICATE-KEY-001';
  if (memberPath.startsWith('$.learnerProjection.')) return 'PROJECTION-JSON-DUPLICATE-KEY-001';
  if (memberPath.startsWith('$.evaluationManifest.')) return 'EVALUATOR-JSON-DUPLICATE-KEY-001';
  return 'FIXTURE-JSON-DUPLICATE-KEY-001';
}

function isExactSafeIntegerToken(token) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(token);
  if (!match) return false;
  const [, sign, whole, fraction = '', exponentText = '0'] = match;
  const digits = `${whole}${fraction}`.replace(/^0+/, '');
  if (!digits) return true;
  const exponent = Number(exponentText);
  if (!Number.isSafeInteger(exponent)) return false;
  const scale = fraction.length - exponent;
  let integerDigits;
  if (scale > 0) {
    if (scale > digits.length || !digits.endsWith('0'.repeat(scale))) return false;
    integerDigits = digits.slice(0, -scale) || '0';
  } else {
    if (-scale > 16) return false;
    integerDigits = `${digits}${'0'.repeat(-scale)}`;
  }
  const integer = BigInt(`${sign}${integerDigits}`);
  return integer <= BigInt(Number.MAX_SAFE_INTEGER) && integer >= BigInt(Number.MIN_SAFE_INTEGER);
}

function numberTokenErrorIds(scan, kind, schemaVersion) {
  if (!['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion)) return [];
  const prefix = { CONTENT: 'CONTENT', PROJECTION: 'PROJECTION', EVALUATOR: 'EVALUATOR' }[kind];
  return scan.numbers.some(({ token }) => !isExactSafeIntegerToken(token)) ? [`${prefix}-NUMBER-001`] : [];
}

function fixtureNumberTokenErrorIds(scan, schemaVersion) {
  if (!['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion)) return [];
  const kinds = [
    ['CONTENT', '$.pack.'], ['PROJECTION', '$.learnerProjection.'], ['EVALUATOR', '$.evaluationManifest.'],
  ];
  return kinds.flatMap(([kind, pathPrefix]) => numberTokenErrorIds({
    numbers: scan.numbers.filter(({ path: itemPath }) => itemPath.startsWith(pathPrefix)),
  }, kind, schemaVersion));
}

function mutationNumberTokenErrorIds(scan, mutations, schemaVersion) {
  if (!['1.1.0', '1.2.0', '1.3.0'].includes(schemaVersion)) return [];
  const errorIds = new Set();
  for (const [index, mutation] of (mutations ?? []).entries()) {
    if (!['replace', 'add', 'append'].includes(mutation.op)) continue;
    const [, artifact] = /^\/(pack|learnerProjection|evaluationManifest)(?:\/|$)/.exec(mutation.path ?? '') ?? [];
    if (!artifact) continue;
    const valuePath = `$.mutations[${index}].value`;
    const hasInvalidNumber = scan.numbers.some(({ path: numberPath, token }) => (
      (numberPath === valuePath || numberPath.startsWith(`${valuePath}.`) || numberPath.startsWith(`${valuePath}[`))
      && !isExactSafeIntegerToken(token)
    ));
    if (hasInvalidNumber) errorIds.add(`${{ pack: 'CONTENT', learnerProjection: 'PROJECTION', evaluationManifest: 'EVALUATOR' }[artifact]}-NUMBER-001`);
  }
  return [...errorIds];
}

function parseFixtureJson(buffer) {
  const source = buffer.toString('utf8');
  const value = JSON.parse(source);
  let hasMalformedUtf8 = false;
  if (['1.1.0', '1.2.0', '1.3.0'].includes(value.pack?.schemaVersion)) {
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      hasMalformedUtf8 = true;
    }
  }
  return { value, scan: scanJsonSource(source), hasMalformedUtf8 };
}

function readExternalArtifact(fullPath, kind, schemaVersion, fixture) {
  const buffer = readFileSync(fullPath);
  let effectiveSchemaVersion = schemaVersion;
  if (kind === 'CONTENT') {
    try {
      effectiveSchemaVersion = JSON.parse(buffer.toString('utf8')).schemaVersion;
    } catch {
      // The parse below emits the usual malformed JSON error; this probe only selects version-specific input rules.
    }
  }
  let source;
  if (['1.1.0', '1.2.0', '1.3.0'].includes(effectiveSchemaVersion)) {
    try {
      source = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      fixture.parseErrorIds.push(`${kind}-UTF8-001`);
      return undefined;
    }
  } else {
    source = buffer.toString('utf8');
  }
  const value = JSON.parse(source);
  const scan = scanJsonSource(source);
  const duplicateId = `${kind}-JSON-DUPLICATE-KEY-001`;
  if (scan.duplicates.length) fixture.parseErrorIds.push(duplicateId);
  fixture.parseErrorIds.push(...numberTokenErrorIds(scan, kind, effectiveSchemaVersion));
  return value;
}

function readFixture(fullPath) {
  const { value: fixture, scan, hasMalformedUtf8 } = parseFixtureJson(readFileSync(fullPath));
  fixture.parseErrorIds = scan.duplicates.map(duplicateMemberErrorId);
  if (hasMalformedUtf8) fixture.parseErrorIds.push('FIXTURE-UTF8-001');
  if (fixture.baseFixture) {
    const basePath = path.resolve(path.dirname(fullPath), fixture.baseFixture);
    if (!basePath.startsWith(`${fixtureDir}${path.sep}`)) throw new Error(`Base fixture path escapes fixture directory: ${fixture.baseFixture}`);
    const base = readFixture(basePath);
    const mutationRoot = {
      pack: structuredClone(base.pack), learnerProjection: structuredClone(base.learnerProjection),
      ...(base.evaluationManifest ? { evaluationManifest: structuredClone(base.evaluationManifest) } : {}),
    };
    for (const mutation of fixture.mutations ?? []) {
      const parts = mutation.path.slice(1).split('/').map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'));
      let parent = mutationRoot;
      for (const part of parts.slice(0, -1)) parent = parent[part];
      const key = parts.at(-1);
      if (mutation.op === 'replace') parent[key] = mutation.value;
      else if (mutation.op === 'remove') delete parent[key];
      else if (mutation.op === 'remove-index') parent.splice(Number(key), 1);
      else if (mutation.op === 'remove-last') parent[key].pop();
      else if (mutation.op === 'append') parent[key].push(mutation.value);
      else if (mutation.op === 'add') parent[key] = mutation.value;
      else throw new Error(`Unsupported fixture mutation ${mutation.op}`);
    }
    fixture.pack = mutationRoot.pack;
    fixture.learnerProjection = mutationRoot.learnerProjection;
    fixture.parseErrorIds.push(...(base.parseErrorIds ?? []));
    if (Object.hasOwn(mutationRoot, 'evaluationManifest')) fixture.evaluationManifest = mutationRoot.evaluationManifest;
    else delete fixture.evaluationManifest;
  }
  for (const [property, kind] of [['packFile', 'CONTENT'], ['learnerProjectionFile', 'PROJECTION']]) {
    if (!fixture[property]) continue;
    const artifactPath = path.resolve(path.dirname(fullPath), fixture[property]);
    if (!artifactPath.startsWith(`${fixtureDir}${path.sep}`)) throw new Error(`${property} escapes fixture directory: ${fixture[property]}`);
    const artifact = readExternalArtifact(artifactPath, kind, fixture.pack?.schemaVersion, fixture);
    if (artifact !== undefined) fixture[kind === 'CONTENT' ? 'pack' : 'learnerProjection'] = artifact;
  }
  if (fixture.evaluationManifestFile) {
    const manifestPath = path.resolve(path.dirname(fullPath), fixture.evaluationManifestFile);
    if (!manifestPath.startsWith(`${fixtureDir}${path.sep}`)) throw new Error(`Evaluator manifest path escapes fixture directory: ${fixture.evaluationManifestFile}`);
    const manifest = readExternalArtifact(manifestPath, 'EVALUATOR', fixture.pack?.schemaVersion, fixture);
    if (manifest !== undefined) fixture.evaluationManifest = manifest;
  }
  fixture.parseErrorIds.push(...fixtureNumberTokenErrorIds(scan, fixture.pack?.schemaVersion));
  fixture.parseErrorIds.push(...mutationNumberTokenErrorIds(scan, fixture.mutations, fixture.pack?.schemaVersion));
  fixture.parseErrorIds = [...new Set(fixture.parseErrorIds)];
  return fixture;
}

const args = process.argv.slice(2).filter((arg) => arg !== '--');
const names = args.length ? args : findFixtures(fixtureDir);
let failed = false;
for (const name of names) {
  const fullPath = path.resolve(fixtureDir, name);
  if (!fullPath.startsWith(`${fixtureDir}${path.sep}`)) throw new Error(`Fixture path escapes fixture directory: ${name}`);
  const fixture = readFixture(fullPath);
  const errors = [];
  for (const errorId of fixture.parseErrorIds ?? []) issue(errors, errorId, inputDiagnostic(errorId));
  const parseErrorIds = new Set(fixture.parseErrorIds ?? []);
  const hasAmbiguousContentJson = parseErrorIds.has('CONTENT-JSON-DUPLICATE-KEY-001');
  const hasAmbiguousProjectionJson = parseErrorIds.has('PROJECTION-JSON-DUPLICATE-KEY-001');
  const hasAmbiguousEvaluatorJson = parseErrorIds.has('EVALUATOR-JSON-DUPLICATE-KEY-001');
  let expectedProjection;
  const contract = contracts.get(fixture.pack?.schemaVersion);
  if (!contract) {
    const version = fixture.pack?.schemaVersion;
    const detail = typeof version === 'string'
      ? `Unsupported content schemaVersion "${version}".`
      : version === undefined || version === null
        ? 'Missing content schemaVersion.'
        : `Unsupported non-string content schemaVersion (type ${typeof version}).`;
    issue(errors, 'VERSION-UNSUPPORTED-001', detail);
  } else if (hasAmbiguousContentJson) {
    // A duplicate member name makes the source bytes ambiguous; do not hash the parsed last-value-wins object.
  } else if (!contract.validatePack(fixture.pack)) issue(errors, 'SCHEMA-001', `JSON Schema rejected pack: ${ajv.errorsText(contract.validatePack.errors)}`);
  else if (['1.1.0', '1.2.0', '1.3.0'].includes(fixture.pack.schemaVersion) && containsIllFormedUnicode(fixture.pack)) issue(errors, 'CONTENT-UNICODE-001', 'Content pack contains ill-formed Unicode; preserve valid Unicode scalar values without repair before validation.');
  else {
    const packErrors = [];
    checkUniqueIds(fixture.pack, packErrors);
    checkPack(fixture.pack, packErrors);
    errors.push(...packErrors);
    if (packErrors.length === 0) {
      expectedProjection = projectLearnerPack(fixture.pack);
      if (contract.validateEvaluation && !hasAmbiguousEvaluatorJson) checkEvaluationManifest(fixture.evaluationManifest, fixture.pack, errors, contract.validateEvaluation, fixture.learnerProjection);
    }
  }
  if (contract && !hasAmbiguousContentJson && !hasAmbiguousProjectionJson) checkProjection(fixture.learnerProjection, errors, contract.validateProjection, expectedProjection, fixture.pack.schemaVersion);
  const actualIds = [...new Set(errors.map((error) => error.id))].sort();
  const expectedIds = [...fixture.expected.errorIds].sort();
  const pass = errors.length === 0;
  const matches = pass === fixture.expected.pass && JSON.stringify(actualIds) === JSON.stringify(expectedIds);
  if (!matches) failed = true;
  const visibleErrors = errors.length ? errors.map(({ id, detail }) => `  ${id}: ${detail}`).join('\n') : '  none';
  console.log(`${matches ? 'PASS' : 'FAIL'} ${fixture.fixtureId} (expected ${fixture.expected.pass ? 'pass' : 'fail'}, got ${pass ? 'pass' : 'fail'})`);
  console.log(`  error IDs: ${actualIds.length ? actualIds.join(', ') : 'none'}`);
  if (pass) {
    const distribution = new Map();
    for (const puzzle of fixture.pack.puzzleInstances) distribution.set(puzzle.templateRef.id, (distribution.get(puzzle.templateRef.id) ?? 0) + 1);
    console.log(`  template assignments: ${[...distribution].sort(([a], [b]) => a.localeCompare(b)).map(([id, count]) => `${id}=${count}`).join(', ')}`);
  }
  if (!matches || errors.length) console.log(visibleErrors);
}
if (failed) process.exitCode = 1;
