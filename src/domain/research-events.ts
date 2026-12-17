import { localDateTimeAt, TIME_ZONE_RULES_VERSION } from "./calendar";

type Facts =
  | { type: "session-start"; startKind: "initial" | "subsequent" }
  | { type: "activation" }
  | { type: "edition-start" | "edition-complete" | "spark-open"; editionId: string }
  | { type: "hint"; stepId: string; hintLevel: 1 | 2 }
  | { type: "save"; targetId: string }
  | { type: "delayed-transfer"; reviewPromptId: string; stage: number; action: "offered" | "answered" | "deferred" | "skipped"; outcome?: "acceptable" | "incorrect" };
export type ResearchFact = Facts;
export type ResearchEvent = Facts & { eventId: string; sessionId: string; occurredAt: string; timezone: string; localDate: string };

export function validateResearchEvent(input: ResearchEvent): boolean {
  try {
    const base = ["eventId", "sessionId", "type", "occurredAt", "timezone", "localDate"];
    const extra: Record<string, string[]> = {
      "session-start": ["startKind"], activation: [], "edition-start": ["editionId"],
      "edition-complete": ["editionId"], "spark-open": ["editionId"], hint: ["stepId", "hintLevel"],
      save: ["targetId"], "delayed-transfer": ["reviewPromptId", "stage", "action", ...(input.type === "delayed-transfer" && input.action === "answered" ? ["outcome"] : [])],
    };
    if (!Object.hasOwn(extra, input.type) || Object.keys(input).length !== base.length + extra[input.type].length
      || !Object.keys(input).every(k => [...base, ...extra[input.type]].includes(k))) return false;
    const id = (v: unknown) => typeof v === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(v);
    if (!id(input.eventId) || !id(input.sessionId)
      || localDateTimeAt(input.occurredAt, input.timezone, TIME_ZONE_RULES_VERSION).localDate !== input.localDate) return false;
    switch (input.type) {
      case "session-start": return ["initial", "subsequent"].includes(input.startKind);
      case "activation": return true;
      case "edition-start": case "edition-complete": case "spark-open": return id(input.editionId);
      case "hint": return id(input.stepId) && [1, 2].includes(input.hintLevel);
      case "save": return id(input.targetId);
      case "delayed-transfer": return id(input.reviewPromptId) && Number.isSafeInteger(input.stage) && input.stage > 0
        && ["offered", "answered", "deferred", "skipped"].includes(input.action)
        && (input.action === "answered" ? ["acceptable", "incorrect"].includes(input.outcome ?? "") : input.outcome === undefined);
    }
  } catch { return false; }
}
