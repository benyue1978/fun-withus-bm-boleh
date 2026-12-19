/** Original English scaffolding for the pinned first lesson. Public use requires
 * separate editorial and rights decisions bound to this file. */
export const beginnerPackChecksum = "f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8";

type Scaffold = { clue: string; example: string; words: number };
const scaffolds: Record<string, Scaffold> = {
  "l01-step-1": { clue: "Think of a greeting when a friend joins a call.", example: "Helo means hello when you start speaking.", words: 1 },
  "l01-step-2": { clue: "Choose a farewell for when you leave.", example: "Jumpa lagi means see you again.", words: 2 },
  "l01-step-3": { clue: "The receptionist is greeting you in the morning.", example: "Selamat pagi means good morning.", words: 2 },
  "l01-step-4": { clue: "Choose an evening greeting, not a welcome.", example: "Selamat malam means good evening or good night.", words: 2 },
  "l01-step-5": { clue: "Welcome someone arriving at the door.", example: "Selamat datang means welcome.", words: 2 },
  "l01-step-6": { clue: "Show gratitude for the returned keys.", example: "Terima kasih means thank you.", words: 2 },
  "l01-step-7": { clue: "You accidentally brushed someone’s bag. Think of an apology.", example: "Maaf means sorry.", words: 1 },
  "l01-step-8": { clue: "Get the passenger’s attention before asking a question.", example: "Tumpang tanya introduces a question politely.", words: 2 },
};

export function resolveBeginnerScaffold(checksum: string, puzzleId: string, stepId: string): Scaffold | null {
  if (checksum !== beginnerPackChecksum || puzzleId !== "l01-puzzle") return null;
  return Object.hasOwn(scaffolds, stepId) ? scaffolds[stepId] : null;
}
