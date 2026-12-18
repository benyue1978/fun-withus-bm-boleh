export type DialogueChoice = { text: string; feedback: string; next: string | null; accepted: boolean };
export type DialogueNode = { id: string; scene: string; choices: DialogueChoice[] };
export type DialogueLesson = { editionId: string; theme: string; nodes: DialogueNode[] };
export type DialoguePracticeData = { packChecksum: string; references: { url: string; label: string }[]; lessons: DialogueLesson[] };
