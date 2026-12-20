import { validateLessonSupport } from "./validate-lesson-support.ts";

export const lessonSupportPaths = [
  "content/learner-copy/lesson-support.v1.json",
  "content/learner-copy/lesson-support.agent-edit-01.v1.json",
  "content/learner-copy/lesson-support.release-successor-01.v1.json",
] as const;

type Binding = { packId: string; packVersion: string; contentChecksum: string };
type Artifact = { bytes: Buffer } | null | undefined;

/** Select a unique, structurally valid support artifact for the exact candidate. */
export function findLessonSupport(binding: Binding, read: (path: string) => Artifact) {
  const matches = [];
  for (const path of lessonSupportPaths) {
    let artifact;
    try { artifact = read(path); } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw error;
    }
    if (!artifact) continue;
    const value = JSON.parse(artifact.bytes.toString("utf8"));
    if (value.packId !== binding.packId || value.packVersion !== binding.packVersion
      || value.contentChecksum !== binding.contentChecksum) continue;
    validateLessonSupport(value);
    matches.push({ path, bytes: artifact.bytes, value });
  }
  if (matches.length > 1) throw new Error("No unique lesson support for content binding");
  return matches[0] ?? null;
}

export function selectLessonSupport(binding: Binding, read: (path: string) => Artifact) {
  const selected = findLessonSupport(binding, read);
  if (!selected) throw new Error("No unique lesson support for content binding");
  return selected;
}
