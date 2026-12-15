/** Synthetic first-stop UI fixture for the vertical slice. The date is a test boundary. */
export const firstStop = {
  packZone: "Asia/Kuala_Lumpur",
  releaseLocalDate: "2027-02-01",
  // Midnight in the pack zone under the pinned iana-2026f rules.
  releaseAtUtc: "2027-01-31T16:00:00.000Z",
  title: "A morning greeting",
  scenario: "You meet a neighbour in the morning.",
  question: "How would you greet them?",
  choices: [
    { id: "greeting-a", label: "Selamat pagi." },
    { id: "greeting-b", label: "Selamat malam." },
    { id: "greeting-c", label: "Terima kasih." },
  ],
} as const;

export type FirstStopChoice = typeof firstStop.choices[number]["id"];
export type FirstStopFeedback = { outcome: "accepted" | "rejected"; message: string };
export type SubmitFirstStop = (choice: FirstStopChoice) => Promise<FirstStopFeedback>;

export function firstStopAvailable(now: number): boolean {
  return Number.isFinite(now) && now >= Date.parse(firstStop.releaseAtUtc);
}

/** Replace this UI fixture adapter with the bound situation evaluator for VS-02. */
export const submitFirstStop: SubmitFirstStop = async (choice) => {
  switch (choice) {
    case "greeting-a": return { outcome: "accepted", message: "Selamat pagi is a greeting for the morning." };
    case "greeting-b": return { outcome: "rejected", message: "Selamat malam is an evening greeting. Try the morning greeting." };
    case "greeting-c": return { outcome: "rejected", message: "Terima kasih means thank you. Try a greeting for the morning." };
    default: throw new Error("Unknown choice");
  }
};
