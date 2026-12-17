import { describe, expect, it } from "vitest";
import { validateResearchEvent, type ResearchEvent } from "../src/domain/research-events";

const event = { eventId: "event-1", sessionId: "session-1", type: "activation",
  occurredAt: "2027-02-08T18:00:00.000Z", timezone: "Asia/Kuala_Lumpur", localDate: "2027-02-09" } as ResearchEvent;
describe("research event allowlist", () => {
  it("validates local calendar dates and rejects arbitrary data", () => {
    expect(validateResearchEvent(event)).toBe(true);
    expect(validateResearchEvent({ ...event, localDate: "2027-02-08" })).toBe(false);
    expect(validateResearchEvent({ ...event, answer: "private" } as ResearchEvent)).toBe(false);
  });
  it("requires outcomes only for answered transfer", () => {
    const transfer = { ...event, type: "delayed-transfer", reviewPromptId: "prompt-1", stage: 2, action: "answered" } as ResearchEvent;
    expect(validateResearchEvent(transfer)).toBe(false);
    expect(validateResearchEvent({ ...transfer, outcome: "acceptable" } as ResearchEvent)).toBe(true);
    expect(validateResearchEvent({ ...transfer, action: "deferred", outcome: "acceptable" } as ResearchEvent)).toBe(false);
  });
});
