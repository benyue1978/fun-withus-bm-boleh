import type { ContentRef } from "../domain/response-evaluator-v13";
import { resolveLessonSupport } from "../learner/lesson-support";

/** Instructions are in the authoring language. Examples retain their content locale. */
export function LessonHint({ message, binding }: {
  message: { text: string; locale: string }; binding: ContentRef;
}) {
  const hint = resolveLessonSupport(binding)?.hint(message.text);
  if (!hint) return /^en(?:-|$)/i.test(message.locale)
    ? <span lang={message.locale}>{message.text}</span>
    : <span lang="en">Use the lesson text to help you answer. <span lang={message.locale}>{message.text}</span></span>;
  return <span lang="en">{hint.instruction}{hint.example && <>
    {" "}<span lang={hint.example.locale}>{hint.example.text}</span>
  </>}</span>;
}
