// Presentation-only synthetic scenarios for the bound ARC-03 evaluator routes.
export type ContextScenario = "kopitiam" | "office";
type Item = { id: string; text: string };
type Message = Item & { locale: string };
type Step = { prompt: string; interaction: { leftItems: Item[]; rightItems: Item[] }; hints: Message[]; feedbackMessages: Message[] };
type Projection = { puzzles: { id: string; prompt: string; steps: Step[] }[] };
const scenarios = {
  kopitiam: { edition: "04", scene: "At a kopitiam, match each request to the situation.", question: "Which expression fits each situation?",
    left: ["Anda mahu memesan teh.", "Anda mahu membayar."], right: ["Saya mahu pesan teh.", "Boleh saya bayar?"],
    hints: ["Perhatikan tujuan setiap permintaan.", "Satu permintaan untuk pesan, satu lagi untuk bayar."],
    feedback: ["Kedua-dua ungkapan sesuai dengan situasi.", "Semak tujuan setiap permintaan semula."] },
  office: { edition: "08", scene: "At an office, match each request to the situation.", question: "Which expression fits each office situation?",
    left: ["Anda mahu masuk ke bilik mesyuarat.", "Anda mahu meminjam pen."], right: ["Boleh saya masuk?", "Boleh saya pinjam pen?"] ,
    hints: ["Fikirkan perkara yang diminta.", "Cari ungkapan untuk masuk dan untuk meminjam."],
    feedback: ["Kedua-dua permintaan sesuai.", "Padankan permintaan dengan tujuannya."] },
};
export function contextScenario(source: unknown, scenario: ContextScenario) {
  const projection = structuredClone(source) as Projection;
  const spec = scenarios[scenario];
  const puzzle = projection.puzzles.find(p => p.id === `edition-${spec.edition}-puzzle`)!;
  const step = puzzle.steps[0];
  puzzle.prompt = spec.scene;
  step.prompt = spec.question;
  step.interaction.leftItems.forEach((item, i) => { item.text = spec.left[i]; });
  step.interaction.rightItems.forEach((item, i) => { item.text = spec.right[i]; });
  step.hints.forEach((item, i) => { item.text = spec.hints[i]; });
  step.feedbackMessages.forEach((item, i) => { item.text = spec.feedback[i]; });
  return { projection, puzzleId: puzzle.id, stepId: `edition-${spec.edition}-step-1`, edition: spec.edition };
}
