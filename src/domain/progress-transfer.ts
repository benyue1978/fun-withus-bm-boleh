import schema from "./progress-export.v1.schema.json";
import schema16 from "./progress-export.v1.6.schema.json";
import schema15 from "./progress-export.v1.5.schema.json";
import schema14 from "./progress-export.v1.4.schema.json";
import { canonicalProgressValue } from "./progress";
import type { Attempt, LocalAction, SavedTarget } from "./progress";
import { attemptVariantId, validatePuzzleSession, type PuzzleSession } from "./puzzle-progress";
import { validateEditionOpen, type EditionOpen } from "./edition-progress";
import { replayReviewRecords, type ReviewRecord } from "./review-progress";

export interface ProgressProfile {
  id: string;
  reviewTimezone: string;
  createdAt: string;
  lastObservedNowUtc: string;
}
export interface PortableProgressFile {
  format: "bm-boleh-progress-export";
  formatVersion: "1.0.0" | "1.1.0" | "1.2.0" | "1.3.0" | "1.4.0" | "1.5.0" | "1.6.0";
  exportedAt: string;
  profile: ProgressProfile;
  attempts: Attempt[];
  savedTargets: SavedTarget[];
  reviewRecords?: ReviewRecord[];
  puzzleSessions?: PuzzleSession[];
  editionOpens?: EditionOpen[];
}
export interface TransferEntry {
  collection: "profile" | "attempts" | "savedTargets" | "reviewRecords" | "puzzleSessions" | "editionOpens";
  id: string;
  disposition: "addition" | "duplicate" | "update" | "conflict";
  reason?: string;
}
export interface ImportPreview { file: PortableProgressFile; fileFingerprint: string; entries: TransferEntry[] }
export interface ImportReport { entries: TransferEntry[] }
export interface ProgressExport {
  file: PortableProgressFile;
  pending: { journaled: number; memoryOnly: number };
}
export interface ProgressTransferRepository {
  initializeProfile(profile: ProgressProfile): Promise<void>;
  exportProgress(profileId: string, exportedAt: string): Promise<ProgressExport>;
  previewImport(input: unknown): Promise<ImportPreview>;
  applyImport(preview: ImportPreview): Promise<ImportReport>;
}

export class ProgressFileError extends Error {
  constructor(readonly issues: string[]) {
    super("Invalid progress file");
    this.name = "ProgressFileError";
  }
}

// Validate the subset of JSON Schema used by the portable file. Reject unknown
// properties so private workflow metadata cannot enter the progress contract.
interface Rule {
  type?: string;
  properties?: Record<string, Rule>;
  required?: string[];
  additionalProperties?: boolean;
  items?: Rule;
  minLength?: number;
  format?: string;
  const?: string;
  enum?: string[];
  pattern?: string;
}
function check(rule: Rule, value: unknown, path: string, issues: string[]): void {
  if (rule.type === "string") {
    if (typeof value !== "string" || value.length < (rule.minLength ?? 0)) { issues.push(path); return; }
    if (rule.const !== undefined && value !== rule.const) issues.push(path);
    if (rule.enum && !rule.enum.includes(value)) issues.push(path);
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) issues.push(path);
    if (rule.format === "date-time" && (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)
      || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().replace(".000Z", "Z") !== value.replace(".000Z", "Z"))) issues.push(path);
  } else if (rule.type === "array") {
    if (!Array.isArray(value)) { issues.push(path); return; }
    value.forEach((item, index) => check(rule.items!, item, `${path}/${index}`, issues));
  } else if (rule.type === "object") {
    if (value === null || typeof value !== "object" || Array.isArray(value)) { issues.push(path); return; }
    const record = value as Record<string, unknown>;
    for (const key of rule.required ?? []) if (!Object.hasOwn(record, key)) issues.push(`${path}/${key}`);
    for (const [key, item] of Object.entries(record)) {
      const child = rule.properties && Object.hasOwn(rule.properties, key) ? rule.properties[key] : undefined;
      if (!child) { if (rule.additionalProperties === false) issues.push(`${path}/${key}`); }
      else check(child, item, `${path}/${key}`, issues);
    }
  }
}

/** Structural subset used by the published v1.4 schema. Semantic identity and
 * transition checks still run after structural validation. */
interface PortableSchemaRule {
  type?: string; const?: unknown; enum?: unknown[]; pattern?: string; format?: string;
  minLength?: number; minimum?: number; maxItems?: number;
  properties?: Record<string, PortableSchemaRule>; required?: string[]; additionalProperties?: boolean;
  items?: PortableSchemaRule; oneOf?: PortableSchemaRule[]; anyOf?: PortableSchemaRule[]; $ref?: string;
}
const schema14Rule = schema14 as unknown as PortableSchemaRule & { $defs: Record<string, PortableSchemaRule> };
function checkSchema14(rule: PortableSchemaRule, value: unknown, path: string, issues: string[], root = schema14Rule): void {
  if (rule.$ref) {
    const prefix = "#/$defs/";
    const ref = rule.$ref.startsWith(prefix) ? root.$defs[rule.$ref.slice(prefix.length)] : undefined;
    if (!ref) throw new Error("Unsupported progress schema reference");
    checkSchema14(ref, value, path, issues, root);
  }
  for (const [choices, exact] of [[rule.oneOf, true], [rule.anyOf, false]] as const) {
    if (!choices) continue;
    const matches = choices.filter(choice => { const errors: string[] = []; checkSchema14(choice, value, path, errors, root); return !errors.length; }).length;
    if (exact ? matches !== 1 : matches === 0) issues.push(path);
  }
  if (Object.hasOwn(rule, "const") && value !== rule.const) issues.push(path);
  if (rule.enum && !rule.enum.includes(value)) issues.push(path);
  if (!rule.type) return;
  if (rule.type === "string") {
    check(rule as Rule, value, path, issues);
  } else if (rule.type === "null") {
    if (value !== null) issues.push(path);
  } else if (rule.type === "boolean") {
    if (typeof value !== "boolean") issues.push(path);
  } else if (rule.type === "integer" || rule.type === "number") {
    if (typeof value !== "number" || !Number.isFinite(value) || (rule.type === "integer" && !Number.isSafeInteger(value))
      || (rule.minimum !== undefined && value < rule.minimum)) issues.push(path);
  } else if (rule.type === "array") {
    if (!Array.isArray(value)) { issues.push(path); return; }
    if (rule.maxItems !== undefined && value.length > rule.maxItems) issues.push(path);
    if (rule.items) value.forEach((item, index) => checkSchema14(rule.items!, item, `${path}/${index}`, issues, root));
  } else if (rule.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) { issues.push(path); return; }
    const object = value as Record<string, unknown>;
    for (const key of rule.required ?? []) if (!Object.hasOwn(object, key)) issues.push(`${path}/${key}`);
    for (const [key, child] of Object.entries(object)) {
      const property = rule.properties && Object.hasOwn(rule.properties, key) ? rule.properties[key] : undefined;
      if (property) checkSchema14(property, child, `${path}/${key}`, issues, root);
      else if (rule.additionalProperties === false) issues.push(`${path}/${key}`);
    }
  } else throw new Error("Unsupported progress schema type");
}

/** Apply the portable allowlist before any attempt is written to local storage. */
export function validatePortableAttempt(value: unknown): Attempt {
  const issues: string[] = [];
  check((schema as Rule).properties!.attempts.items!, value, "/attempt", issues);
  if (issues.length) throw new ProgressFileError(issues);
  return JSON.parse(canonicalProgressValue(value)) as Attempt;
}
export function validateProgressFile(input: unknown): PortableProgressFile {
  let value = input;
  if (typeof value === "string") {
    try { value = JSON.parse(value) as unknown; } catch { throw new ProgressFileError(["/ JSON"]); }
  }
  const issues: string[] = [];
  const candidate = value as Partial<PortableProgressFile> | null;
  if (candidate?.formatVersion === "1.6.0") checkSchema14(schema16 as unknown as typeof schema14Rule, value, "", issues, schema16 as unknown as typeof schema14Rule);
  if (candidate?.formatVersion === "1.5.0") checkSchema14(schema15 as unknown as typeof schema14Rule, value, "", issues, schema15 as unknown as typeof schema14Rule);
  if (candidate?.formatVersion === "1.4.0") checkSchema14(schema14Rule, value, "", issues);
  if (candidate && (candidate.formatVersion === "1.1.0" || candidate.formatVersion === "1.2.0" || candidate.formatVersion === "1.3.0" || candidate.formatVersion === "1.4.0" || candidate.formatVersion === "1.5.0" || candidate.formatVersion === "1.6.0")) {
    const { reviewRecords, puzzleSessions, editionOpens, ...base } = candidate;
    if (candidate.formatVersion === "1.2.0" || candidate.formatVersion === "1.3.0" || candidate.formatVersion === "1.4.0" || candidate.formatVersion === "1.5.0" || candidate.formatVersion === "1.6.0") {
      if (!Array.isArray(puzzleSessions)) issues.push("/puzzleSessions");
      else try { puzzleSessions.forEach(validatePuzzleSession); } catch { issues.push("/puzzleSessions"); }
    } else if (puzzleSessions !== undefined) issues.push("/puzzleSessions");
    if (candidate.formatVersion === "1.3.0" || candidate.formatVersion === "1.4.0" || candidate.formatVersion === "1.5.0" || candidate.formatVersion === "1.6.0") {
      if (!Array.isArray(editionOpens)) issues.push("/editionOpens");
      else try { editionOpens.forEach(validateEditionOpen); } catch { issues.push("/editionOpens"); }
    } else if (editionOpens !== undefined) issues.push("/editionOpens");
    if (!Array.isArray(reviewRecords)) issues.push("/reviewRecords");
    else {
      if (candidate.formatVersion !== "1.6.0" && reviewRecords.some(r => r.event?.kind === "practice-error")) issues.push("/reviewRecords/version");
      try { replayReviewRecords(reviewRecords, candidate.profile?.id ?? ""); }
      catch { issues.push("/reviewRecords"); }
    }
    if (candidate.formatVersion !== "1.4.0" && candidate.formatVersion !== "1.5.0" && candidate.formatVersion !== "1.6.0") check(schema as Rule, { ...base, formatVersion: "1.0.0" }, "", issues);
  } else check(schema as Rule, value, "", issues);
  if (issues.length) throw new ProgressFileError(issues);
  const file = value as PortableProgressFile;
  try { new Intl.DateTimeFormat("en", { timeZone: file.profile.reviewTimezone }); }
  catch { issues.push("/profile/reviewTimezone"); }
  for (const [name, records] of [["attempts", file.attempts], ["savedTargets", file.savedTargets]] as const) {
    const ids = new Set<string>();
    for (const item of records) {
      if (ids.has(item.id)) issues.push(`/${name}/duplicate-id/${item.id}`);
      if (item.profileId !== file.profile.id) issues.push(`/${name}/profileId`);
      ids.add(item.id);
    }
  }
  if (new Set(file.savedTargets.map(x => x.targetId)).size !== file.savedTargets.length)
    issues.push("/savedTargets/duplicate-target");
  for (const record of file.reviewRecords ?? []) {
    if (record.event.kind !== "practice-error") continue;
    const matching = (file.puzzleSessions ?? []).filter(s => s.profileId === record.profileId
      && s.state.ref.pack.contentVersionId === record.schedule.promptContentVersionId);
    const checksum = record.event.contentChecksum;
    if (!matching.length || matching.some(s => s.state.ref.pack.checksum !== checksum))
      issues.push("/reviewRecords/practice-content");
  }
  if (file.reviewRecords?.some(record => Date.parse(record.event.effectiveNowUtc) > Date.parse(file.profile.lastObservedNowUtc)))
    issues.push("/profile/lastObservedNowUtc");
  if (file.reviewRecords?.some(record => record.clock.profileTimezone !== file.profile.reviewTimezone))
    issues.push("/profile/reviewTimezone");
  if (file.puzzleSessions && (new Set(file.puzzleSessions.map(x => x.id)).size !== file.puzzleSessions.length
    || file.puzzleSessions.some(x => x.profileId !== file.profile.id))) issues.push("/puzzleSessions/identity");
  if (file.editionOpens && (new Set(file.editionOpens.map(x => x.id)).size !== file.editionOpens.length
    || file.editionOpens.some(x => x.profileId !== file.profile.id))) issues.push("/editionOpens/identity");
  for (const session of file.puzzleSessions ?? []) {
    if (file.formatVersion !== "1.5.0" && file.formatVersion !== "1.6.0" && session.state.ref.pack.schemaVersion !== "1.2.0") issues.push("/puzzleSessions/version");
    if (session.scheduleAnchorUtc && Date.parse(session.scheduleAnchorUtc) > Date.parse(file.profile.lastObservedNowUtc))
      issues.push("/profile/lastObservedNowUtc");
    const last = session.state.lastSubmission;
    if (!last) continue;
    const attempt = file.attempts.find(x => x.id === last.id);
    const phase = session.state.phase === "exited" ? session.state.exitedFrom : session.state.phase;
    const variant = attemptVariantId(last.response);
    if (!attempt || attempt.stepId !== session.state.ref.stepId || attempt.contentVersionId !== session.state.ref.pack.contentVersionId
      || attempt.answeredAt !== last.submittedAtUtc || !variant || attempt.answerVariantId !== variant
      || ((phase === "accepted" || phase === "debrief-or-exit") && attempt.outcome !== "correct")
      || (phase === "rejected" && attempt.outcome !== "incorrect")) issues.push("/puzzleSessions/submission");
  }
  if (issues.length) throw new ProgressFileError(issues);
  return JSON.parse(canonicalProgressValue(file)) as PortableProgressFile;
}

export function serializeProgressFile(file: PortableProgressFile): string {
  return JSON.stringify(validateProgressFile(file), null, 2) + "\n";
}

export function planProgressImport(
  file: PortableProgressFile, profile: ProgressProfile | undefined, attempts: Attempt[], saved: SavedTarget[],
  pendingActions: LocalAction[], existingReviews: ReviewRecord[] = [], existingSessions: PuzzleSession[] = [],
  existingOpens: EditionOpen[] = [],
): TransferEntry[] {
  const equal = (a: unknown, b: unknown) => canonicalProgressValue(a) === canonicalProgressValue(b);
  // Profile IDs are stable across devices. A fresh installation may have
  // initialized the same local profile at a different instant before a backup
  // is imported, so creation-time differences alone are not an identity clash.
  const profileConflict = profile && (profile.id !== file.profile.id || profile.reviewTimezone !== file.profile.reviewTimezone);
  const newerClock = profile && Date.parse(file.profile.lastObservedNowUtc) > Date.parse(profile.lastObservedNowUtc);
  const entries: TransferEntry[] = [{
    collection: "profile", id: file.profile.id,
    disposition: !profile ? "addition" : profileConflict ? "conflict" : newerClock ? "update" : "duplicate",
    ...(profileConflict ? { reason: "Profile identity or timezone differs" }
      : newerClock ? { reason: "Advance the observed clock high-water mark" } : {}),
  }];
  for (const [collection, kind, incoming, existing] of [
    ["attempts", "record-attempt", file.attempts, attempts],
    ["savedTargets", "save-target", file.savedTargets, saved],
  ] as const) {
    for (const item of incoming) {
      const prior = existing.find(x => x.id === item.id);
      const target = collection === "savedTargets" ? saved.find(x => x.profileId === item.profileId && x.targetId === (item as SavedTarget).targetId) : undefined;
      const reserved = pendingActions.some(action =>
        ((action.kind === kind || (kind === "save-target" && action.kind === "unsave-target")) &&
          (action.kind === "record-attempt" ? action.attempt.id : action.kind === "save-target" || action.kind === "unsave-target" ? action.savedTarget.id : "") === item.id)
        || (collection === "attempts" && action.kind === "save-puzzle-session" && action.attempt?.id === item.id));
      const pendingTarget = collection === "savedTargets" && pendingActions.some(action =>
        (action.kind === "save-target" || action.kind === "unsave-target") && action.savedTarget.profileId === item.profileId
        && action.savedTarget.targetId === (item as SavedTarget).targetId);
      const reason = reserved ? "Pending local action owns this record ID"
        : pendingTarget ? "Pending local action owns this target"
        : prior && !equal(prior, item) ? "Record ID has different content"
        : target && target.id !== item.id ? "Target already saved under another record ID" : undefined;
      entries.push({ collection, id: item.id, disposition: reason ? "conflict" : prior ? "duplicate" : "addition",
        ...(reason ? { reason } : {}) });
    }
  }
  for (const session of file.puzzleSessions ?? []) {
    const prior = existingSessions.find(x => x.id === session.id);
    const pending = pendingActions.some(action => action.kind === "save-puzzle-session" && action.session.id === session.id);
    const submissionId = session.state.lastSubmission?.id;
    const incomingAttempt = file.attempts.find(x => x.id === submissionId);
    const existingAttempt = attempts.find(x => x.id === submissionId);
    const reservedAttempt = pendingActions.some(action => (action.kind === "record-attempt" && action.attempt.id === submissionId)
      || (action.kind === "save-puzzle-session" && action.attempt?.id === submissionId));
    const reason = pending ? "Pending local action owns this session"
      : reservedAttempt ? "Pending local action owns the session submission"
      : incomingAttempt && existingAttempt && !equal(incomingAttempt, existingAttempt) ? "Session submission conflicts with local history"
      : prior && !equal(prior, session) ? "Session differs from the local checkpoint" : undefined;
    entries.push({ collection: "puzzleSessions", id: session.id,
      disposition: reason ? "conflict" : prior ? "duplicate" : "addition", ...(reason ? { reason } : {}) });
  }
  for (const open of file.editionOpens ?? []) {
    const prior = existingOpens.find(x => x.id === open.id);
    const pending = pendingActions.some(action => action.kind === "record-edition-open" && action.editionOpen.id === open.id);
    const reason = pending ? "Pending local action owns this story open"
      : prior && !equal(prior, open) ? "Story open differs from the local record" : undefined;
    entries.push({ collection: "editionOpens", id: open.id, disposition: reason ? "conflict" : prior ? "duplicate" : "addition",
      ...(reason ? { reason } : {}) });
  }
  const incomingReviews = file.reviewRecords ?? [];
  if (incomingReviews.length) {
    const combined = new Map(existingReviews.map(record => [record.id, record]));
    let conflict = false;
    const reviewEntries: TransferEntry[] = [];
    for (const record of incomingReviews) {
      const prior = combined.get(record.id);
      const pending = pendingActions.some(action => action.kind === "record-review" &&
        (action.review.id === record.id || action.review.schedule.scheduleId === record.schedule.scheduleId ||
          (action.profileId === record.profileId && action.review.schedule.targetId === record.schedule.targetId)));
      const reason = pending ? "Pending local action owns this review"
        : prior && !equal(prior, record) ? "Review ID has different content" : undefined;
      if (reason) conflict = true;
      else combined.set(record.id, record);
      reviewEntries.push({ collection: "reviewRecords", id: record.id,
        disposition: reason ? "conflict" : prior ? "duplicate" : "addition", ...(reason ? { reason } : {}) });
    }
    try {
      const all = [...combined.values()];
      const own = all.filter(record => record.profileId === file.profile.id);
      const otherSchedules = new Set(all.filter(record => record.profileId !== file.profile.id).map(record => record.schedule.scheduleId));
      if (own.some(record => otherSchedules.has(record.schedule.scheduleId))) conflict = true;
      replayReviewRecords(own, file.profile.id);
    } catch { conflict = true; }
    // A review chain is applied as a unit. A fork must never partially import.
    entries.push(...reviewEntries.map(entry => conflict && entry.disposition !== "duplicate"
      ? { ...entry, disposition: "conflict" as const, reason: entry.reason ?? "Review history conflicts" } : entry));
  }
  if (entries[0].disposition === "conflict") {
    return entries.map(entry => ({ ...entry, disposition: "conflict", reason: "Profile metadata differs" }));
  }
  return entries;
}
