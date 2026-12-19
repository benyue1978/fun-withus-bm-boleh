import { IndexedDBProgressRepository } from "./indexeddb-progress";
import { addLocalDays, localDateTimeAt, resolveWallTime, TIME_ZONE_RULES_VERSION } from "../domain/calendar";
import { approvedStudyPlan } from "../learner/research-study";
import type { ApprovedStudyPlan } from "../components/ResearchControls";
import { validateResearchEvent, type ResearchEvent, type ResearchFact } from "../domain/research-events";

type State = {
  epoch: string; status: "active" | "revoked"; pseudonym?: string; version?: string; consentedAt?: string;
  revokedAt?: string; events: ResearchEvent[]; sessionId?: string; lastInteraction?: string;
  studyBinding?: string; collectionEndsAt?: string; extendedConsentAt?: string;
  extensionMaxAt?: string; eligibleActivationAt?: string;
  observedAt?: string; timezone?: string; firstOpen?: string; firstEdition?: string; completed?: boolean; activated?: boolean;
};
export const CONSENT_VERSION = "pilot-v1";
export type ConsentPreview = { timezone: string; latestCutoff: string };
export class ConsentPreviewChanged extends Error {
  constructor() { super("Study timezone or cutoff changed. Review the updated consent details and try again."); }
}
export const STUDY_CODE_PATTERN = /^study-[a-z0-9-]{1,48}$/;
const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const defaultZone = "Asia/Kuala_Lumpur";

/** Effective event time cannot precede either local or profile observations. */
export function researchClock(deviceNow: string, observedAt?: string, lastInteraction?: string,
  profile?: { reviewTimezone: string; lastObservedNowUtc: string }, previousZone?: string) {
  const at = [deviceNow, observedAt, lastInteraction, profile?.lastObservedNowUtc]
    .filter((v): v is string => !!v && Number.isFinite(Date.parse(v)))
    .map(v => Date.parse(v)).reduce((latest, value) => Math.max(latest, value), -Infinity);
  return { at: new Date(at).toISOString(), timezone: profile?.reviewTimezone ?? previousZone ?? defaultZone };
}

/** Consent date is day 1. End is the first instant of the following local day. */
export function collectionEnd(at: string, timezone: string, extended: boolean, deadline: string) {
  const date = localDateTimeAt(at, timezone, TIME_ZONE_RULES_VERSION).localDate;
  const endDate = addLocalDays(date, extended ? 30 : 14);
  const end = resolveWallTime(endDate, "00:00", timezone, TIME_ZONE_RULES_VERSION).instantUtc;
  return new Date(Math.min(Date.parse(end), Date.parse(deadline))).toISOString();
}

/** End of the full activation date + 30 in the frozen consent timezone. */
export function activationCollectionEnd(at: string, timezone: string, deadline: string) {
  const date = localDateTimeAt(at, timezone, TIME_ZONE_RULES_VERSION).localDate;
  const end = resolveWallTime(addLocalDays(date, 31), "00:00", timezone, TIME_ZONE_RULES_VERSION).instantUtc;
  return new Date(Math.min(Date.parse(end), Date.parse(deadline))).toISOString();
}

function binding(plan: ApprovedStudyPlan | null) {
  if (!plan || !["pilot-v1", "pilot-v2"].includes(plan.consentVersion) ||
    !/^[a-f0-9]{64}$/.test(plan.candidateManifestSha256) ||
    ![plan.approvalReference, plan.protocolVersion, plan.purpose, plan.recipient,
      plan.supportContact, plan.withdrawalContact, plan.retentionDeadline].every(v => typeof v === "string" && v.trim()) ||
    !Number.isFinite(Date.parse(plan.retentionDeadline))) return undefined;
  return JSON.stringify([plan.approvalReference, plan.candidateManifestSha256, plan.protocolVersion,
    plan.consentVersion, plan.purpose, plan.recipient, plan.retentionDeadline, plan.supportContact, plan.withdrawalContact]);
}

export class LocalResearch {
  constructor(private readonly plan: () => ApprovedStudyPlan | null = () => approvedStudyPlan) {}
  private permitted(s: State, at: string, collection: boolean) {
    const plan = this.plan();
    const key = binding(plan);
    return !!key && !!plan && s.studyBinding === key && !!s.collectionEndsAt &&
      Date.parse(at) < Date.parse(plan.retentionDeadline) &&
      (!collection || Date.parse(at) < Date.parse(s.collectionEndsAt));
  }
  private db?: Promise<IDBDatabase>;
  private epoch?: string;
  private locked = false;
  private open() {
    if (!this.db) this.db = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-research", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("state");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Research storage blocked"));
    }).catch(error => { this.db = undefined; throw error; });
    return this.db;
  }
  private async transaction<T>(fn: (state: State | undefined, put: (s: State) => void) => T): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readwrite");
      const store = tx.objectStore("state");
      const req = store.get("current");
      let result: T;
      let failure: unknown;
      req.onsuccess = () => {
        try { result = fn(req.result as State | undefined, s => store.put(s, "current")); }
        catch (error) { failure = error; tx.abort(); }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error("Research transaction failed"));
      tx.onerror = () => reject(tx.error);
    });
  }
  status() {
    return this.transaction((s, put) => {
      if (!s) return "empty";
      if (s.status === "revoked") return "revoked";
      const plan = this.plan();
      if (!plan || !binding(plan) || s.studyBinding !== binding(plan)) return "changed";
      const at = this.effective(s);
      put(s);
      if (Date.parse(at) >= Date.parse(plan.retentionDeadline)) return "expired";
      return this.locked || this.epoch !== s.epoch ? "quarantined" : "active";
    });
  }
  async grantConsent(pseudonym: string, reauthorize = false, firstOpen = false, extended = false, preview?: ConsentPreview) {
    if (!STUDY_CODE_PATTERN.test(pseudonym)) throw new Error("Invalid study code");
    const profile = await this.profile();
    const epoch = await this.transaction((s, put) => {
      const plan = this.plan();
      const key = binding(plan);
      if (!plan || !key) throw new Error("Approved study required");
      if (this.locked) throw new Error("Cleanup required");
      if (s?.status === "revoked") {
        if (s.events.length) throw new Error("Cleanup required");
        s = undefined;
      }
      if (s) {
        if (!reauthorize || s.version !== plan.consentVersion || s.pseudonym !== pseudonym) throw new Error("Explicit reauthorization required");
        const at = this.effective(s, profile);
        if (!this.permitted(s, at, false)) throw new Error("Study expired or changed");
        put(s);
        return s.epoch;
      }
      const created: State = { epoch: uuid(), status: "active", pseudonym, version: plan.consentVersion, events: [] };
      created.consentedAt = this.effective(created, profile);
      if (plan.consentVersion === "pilot-v2") {
        const latestCutoff = activationCollectionEnd(
          new Date(Date.parse(created.consentedAt) + 86_400_000).toISOString(), created.timezone!, plan.retentionDeadline);
        if (!preview || preview.timezone !== created.timezone || !Number.isFinite(Date.parse(preview.latestCutoff)) ||
          Date.parse(latestCutoff) > Date.parse(preview.latestCutoff)) throw new ConsentPreviewChanged();
      }
      if (Date.parse(created.consentedAt) >= Date.parse(plan.retentionDeadline)) throw new Error("Study expired");
      created.studyBinding = key;
      created.collectionEndsAt = collectionEnd(created.consentedAt, created.timezone!, extended && plan.consentVersion === "pilot-v1", plan.retentionDeadline);
      if (extended) {
        created.extendedConsentAt = created.consentedAt;
        if (plan.consentVersion === "pilot-v2") {
          created.extensionMaxAt = activationCollectionEnd(
            new Date(Date.parse(created.consentedAt) + 86_400_000).toISOString(), created.timezone!, plan.retentionDeadline);
        }
      }
      if (firstOpen) {
        created.firstOpen = created.consentedAt;
        this.interact(created, created.consentedAt!);
      }
      put(created);
      return created.epoch;
    });
    this.epoch = epoch;
  }
  captureEpoch() { return this.locked ? undefined : this.epoch; }
  private active(s: State | undefined, epoch = this.epoch): s is State {
    return !!s && !this.locked && s.status === "active" && s.epoch === this.epoch && s.epoch === epoch;
  }
  private append(s: State, fact: ResearchFact, at: string) {
    const timezone = s.timezone ?? defaultZone;
    const event = { ...fact, eventId: uuid(), sessionId: s.sessionId!, occurredAt: at, timezone,
      localDate: localDateTimeAt(at, timezone, TIME_ZONE_RULES_VERSION).localDate } as ResearchEvent;
    if (!validateResearchEvent(event)) throw new Error("Invalid event");
    s.events.push(event);
  }
  private effective(s: State, profile?: { reviewTimezone: string; lastObservedNowUtc: string }) {
    const clock = researchClock(now(), s.observedAt, s.lastInteraction, profile, s.timezone);
    const { at } = clock;
    const timezone = s.timezone ?? clock.timezone;
    s.observedAt = at;
    s.timezone = timezone;
    return at;
  }
  private async profile() {
    const repo = new IndexedDBProgressRepository();
    try { return await repo.readProfile("local-profile"); }
    finally { await repo.close(); }
  }
  async consentPreview(): Promise<ConsentPreview> {
    const profile = await this.profile();
    const { at, timezone } = researchClock(now(), undefined, undefined, profile);
    const plan = this.plan();
    if (!plan || !binding(plan)) throw new Error("Study unavailable");
    return { timezone, latestCutoff: activationCollectionEnd(
      new Date(Date.parse(at) + 86_400_000).toISOString(), timezone, plan.retentionDeadline) };
  }
  private interact(s: State, at: string) {
    if (!s.sessionId || !s.lastInteraction || Date.parse(at) - Date.parse(s.lastInteraction) >= 1_800_000) {
      const initial = !s.sessionId;
      s.sessionId = uuid();
      this.append(s, { type: "session-start", startKind: initial ? "initial" : "subsequent" }, at);
    }
    if (!s.lastInteraction || Date.parse(at) >= Date.parse(s.lastInteraction)) s.lastInteraction = at;
  }
  async interaction() {
    const epoch = this.captureEpoch();
    if (!epoch) return;
    const profile = await this.profile();
    return this.transaction((s, put) => {
      if (!this.active(s, epoch)) return;
      const at = this.effective(s, profile);
      if (!this.permitted(s, at, true)) { put(s); return; }
      this.interact(s, at); put(s);
    });
  }
  async record(fact: Exclude<ResearchFact, { type: "session-start" | "activation" }>, epoch = this.captureEpoch()) {
    if (!epoch) return;
    const profile = await this.profile();
    return this.transaction((s, put) => {
      if (!this.active(s, epoch)) return;
      const at = this.effective(s, profile);
      if (!this.permitted(s, at, true)) { put(s); return; }
      this.interact(s, at);
      this.append(s, fact, at);
      if (fact.type === "edition-start" && !s.firstEdition) s.firstEdition = fact.editionId;
      if (fact.type === "edition-complete" && fact.editionId === s.firstEdition) s.completed = true;
      if (fact.type === "spark-open" && fact.editionId === s.firstEdition && s.completed && !s.activated
        && s.firstOpen && Date.parse(at) >= Date.parse(s.firstOpen) && Date.parse(at) - Date.parse(s.firstOpen) <= 86_400_000) {
        this.append(s, { type: "activation" }, at); s.activated = true;
        const plan = this.plan();
        if (s.version === "pilot-v2" && s.extendedConsentAt && plan && s.timezone) {
          const end = activationCollectionEnd(at, s.timezone, plan.retentionDeadline);
          if (s.extensionMaxAt) {
            s.eligibleActivationAt = at;
            s.collectionEndsAt = new Date(Math.min(Date.parse(end), Date.parse(s.extensionMaxAt))).toISOString();
          }
        }
      }
      put(s);
    });
  }
  async exportResearch() {
    const profile = await this.profile();
    const result = await this.transaction((s, put) => {
      if (!this.active(s)) return undefined;
      const at = this.effective(s, profile);
      put(s);
      if (!this.permitted(s, at, false)) return undefined;
      return { format: "bm-boleh-research-events", formatVersion: "1.0.0", studyPseudonym: s.pseudonym,
        consentVersion: s.version, consentedAt: s.consentedAt,
        ...(s.extendedConsentAt ? { extendedConsent: s.version === "pilot-v2"
          ? { consentedAt: s.extendedConsentAt, policy: "activation-plus-30-v1" }
          : { consentedAt: s.extendedConsentAt, throughDay: 30 } } : {}),
        exportedAt: at, events: s.events };
    });
    if (!result) throw new Error("Consent required or study expired");
    return result;
  }
  async deleteResearch() {
    this.locked = true;
    this.epoch = undefined;
    // Persist the withdrawal marker before cleanup. Other tabs check this
    // marker in every transaction, including after an interrupted cleanup.
    await this.transaction((s, put) => {
      put({ epoch: s?.epoch ?? uuid(), status: "revoked", revokedAt: now(), events: s?.events ?? [] });
    });
    await this.transaction((s, put) => {
      if (s?.status === "revoked") put({ epoch: s.epoch, status: "revoked", revokedAt: s.revokedAt, events: [] });
    });
    this.locked = false;
  }
  async resetRevoked() {
    if (this.locked) throw new Error("Retry deletion first");
    await this.transaction((s, put) => {
      if (s?.status !== "revoked") throw new Error("Cleanup required");
      // Empty revoked marker remains until a new explicit grant.
      put({ epoch: s.epoch, status: "revoked", revokedAt: s.revokedAt, events: [] });
    });
  }
}
export const localResearch = new LocalResearch();
