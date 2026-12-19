import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TopicPractice } from "../src/components/TopicPractice";
import { samePracticeLesson, topicPracticeLessons } from "../src/domain/topic-practice";
import type { DailyJourney } from "../src/domain/daily-journey";

const projection = () => ({
  contentVersionRef: { id: "v1", checksum: "hash-1" },
  editions: [{ id: "e1", arcId: "food", puzzleInstanceId: "p1", sparkId: "s1" },
    { id: "e2", arcId: "food", puzzleInstanceId: "p2", sparkId: "s2" }],
  puzzles: [{ id: "p1", editionId: "e1", learningLocale: "ms", authoringLocale: "en", steps: [{ id: "s", sequence: 1, targetId: "t1" }] },
    { id: "p2", editionId: "e2", learningLocale: "ms", authoringLocale: "en", steps: [{ id: "s2", sequence: 1, targetId: "t2" }] }],
  sparks: [{ id: "s1", editionId: "e1", title: "At the stall" }, { id: "s2", editionId: "e2", title: "At the cafe" }],
  reviewPrompts: [
    { id: "r2", targetId: "t1", introducedByEditionId: "e1", transferContext: "Order tea", answerModel: "Teh, sila." },
    { id: "r1", targetId: "t1", introducedByEditionId: "e1", transferContext: "Order water", answerModel: "Air, sila." },
    { id: "r3", targetId: "t2", introducedByEditionId: "e2", transferContext: "Pay", answerModel: "Berapa?" },
    { id: "r4", targetId: "t2", introducedByEditionId: "e2", transferContext: "Ask price", answerModel: "Berapa harganya?" }
  ]
});
const journey = { localDate: "1970-01-01", stops: [{ id: "e1", status: "complete" }, { id: "e2", status: "not-started" }] } as unknown as DailyJourney;
const titles = { food: "Food and markets" };
afterEach(cleanup);
describe("topic practice", () => {
  it("labels fallback story topics with their authored title language", () => {
    const p = JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/projection.json", "utf8"));
    const edition = p.editions[0];
    const completed = { localDate: "1970-01-01", stops: [{ id: edition.id, status: "complete" }] } as unknown as DailyJourney;
    const lesson = topicPracticeLessons(p, completed)[0];
    expect(lesson.topicLocale).toBe("ms-MY");
    expect(topicPracticeLessons(p, completed, { [edition.arcId]: "English topic" })[0].topicLocale).toBe("en");
    render(<TopicPractice projection={p} journey={completed} loadBundle={async () => ({ projection: p, manifest: {} })}
      onReview={vi.fn()} onExit={vi.fn()} />);
    expect(screen.getByRole("option", { name: lesson.topic })).toHaveAttribute("lang", "ms-MY");
    fireEvent.click(screen.getByRole("button", { name: /^Start challenge:/ }));
    expect(screen.getByText(lesson.topic)).toHaveAttribute("lang", "ms-MY");
  });
  it("uses a distinct second context only for completed, unambiguous lessons", () => {
    const p = projection(), lessons = topicPracticeLessons(p, journey, titles);
    expect(lessons).toHaveLength(1);
    expect(lessons[0]).toMatchObject({ topic: "Food and markets", versionId: "v1", checksum: "hash-1",
      prompts: [{ id: "r2", context: "Order tea" }] });
    p.reviewPrompts.reverse();
    expect(topicPracticeLessons(p, journey, titles)).toEqual(lessons);
    p.reviewPrompts.push({ ...p.reviewPrompts.find(r => r.id === "r2")! });
    expect(topicPracticeLessons(p, journey, titles)).toEqual([]);
    expect(samePracticeLesson(lessons[0], { ...lessons[0], checksum: "other" })).toBe(false);
  });
  it("checks a new context, supports self-check and leaves correct practice unchanged", async () => {
    const onReview = vi.fn(), onExit = vi.fn(), recordPracticeError = vi.fn(), p = projection();
    render(<TopicPractice projection={p} journey={journey} titles={titles}
      loadBundle={async () => ({ projection: p, manifest: {} })} onReview={onReview} onExit={onExit} recordPracticeError={recordPracticeError} />);
    fireEvent.click(screen.getByRole("button", { name: /^Start challenge:/ }));
    expect(screen.getByText("Order tea")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "Teh please" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("heading", { name: "Compare your reply" });
    fireEvent.click(screen.getByRole("button", { name: "It fits" }));
    expect(screen.getByRole("status")).toHaveTextContent("You marked");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "Challenge complete" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Review due words" }));
    expect(onReview).toHaveBeenCalledOnce();
    expect(onExit).not.toHaveBeenCalled();
    expect(recordPracticeError).not.toHaveBeenCalled();
  });
  it("records only an error outcome and retries a failed review change", async () => {
    const p = projection(), recordPracticeError = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    render(<TopicPractice projection={p} journey={journey} titles={titles}
      loadBundle={async () => ({ projection: p, manifest: {} })} onReview={vi.fn()} onExit={vi.fn()}
      recordPracticeError={recordPracticeError} />);
    fireEvent.click(screen.getByRole("button", { name: /^Start challenge:/ }));
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "wrong reply" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("heading", { name: "Compare your reply" });
    fireEvent.click(screen.getByRole("button", { name: "Needs practice" }));
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Needs practice" }));
    await screen.findByRole("heading", { name: "Practice feedback" });
    expect(recordPracticeError).toHaveBeenLastCalledWith(p, "t1", "r2");
    expect(recordPracticeError).toHaveBeenCalledTimes(2);
  });
  it("rejects a changed pack and preserves the ability to retry after offline failure", async () => {
    const p = projection(), load = vi.fn().mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ projection: { ...p, contentVersionRef: { id: "v2", checksum: "hash-2" } }, manifest: {} });
    render(<TopicPractice projection={p} journey={journey} titles={titles} loadBundle={load} onReview={vi.fn()} onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /^Start challenge:/ }));
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "Teh, sila." } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Your reply")).toHaveValue("Teh, sila.");
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("content version changed"));
    expect(screen.queryByLabelText("Your reply")).toBeNull();
  });
});

describe("practice context rotation", () => {
  it("rotates across local dates and explicit replays independent of input ordering", () => {
    const p = projection();
    const select = (localDate: string, replay: number) =>
      topicPracticeLessons(p, journey, titles, { localDate, replay })[0];
    expect(select("1970-01-01", 0).prompts[0].id).toBe("r2");
    expect(select("1970-01-01", 1).prompts[0].id).toBe("r1");
    expect(select("1970-01-02", 0).prompts[0].id).toBe("r1");
    expect(select("1970-01-01", 2).prompts[0].id).toBe("r2");
    p.reviewPrompts.reverse();
    expect(select("1970-01-01", 1).prompts[0].id).toBe("r1");
    expect(() => select("invalid", 0)).toThrow();
  });
  it("replays with a new prompt and binds the error to that prompt", async () => {
    const p = projection(), recordPracticeError = vi.fn().mockResolvedValue(undefined);
    render(<TopicPractice projection={p} journey={journey} titles={titles}
      loadBundle={async () => ({ projection: p, manifest: {} })} onReview={vi.fn()} onExit={vi.fn()}
      recordPracticeError={recordPracticeError} />);
    fireEvent.click(screen.getByRole("button", { name: /^Start challenge:/ }));
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "Teh, sila." } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("button", { name: "Continue" });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(screen.getByRole("button", { name: "Replay challenge" }));
    expect(screen.getByText("Order water")).toBeVisible();
    expect(screen.getByLabelText("Your reply")).toHaveAttribute("lang", "ms");
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("button", { name: "Needs practice" });
    expect(screen.getByText("wrong")).toHaveAttribute("lang", "ms");
    fireEvent.click(screen.getByRole("button", { name: "Needs practice" }));
    await waitFor(() => expect(recordPracticeError).toHaveBeenCalledWith(p, "t1", "r1"));
  });
});
