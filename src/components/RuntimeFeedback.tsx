import type { ContentRef } from "../domain/response-evaluator-v13";
import { resolveLessonSupport } from "../learner/lesson-support";

type Message = { text: string; locale: string };

export function RuntimeFeedback({ message, accepted, guidance, example, binding }: {
  message?: Message;
  accepted: boolean;
  guidance: string;
  example?: { form: string; locale: string; meaning?: string; meaningLocale?: string };
  binding?: ContentRef;
}) {
  if (!message) return <p>We couldn’t check this answer. Try again.</p>;
  const generic = resolveLessonSupport(binding)?.feedback(message.text.trim());
  const english = /^en(?:-|$)/i.test(message.locale);
  return <>
    {generic ? (!accepted || !example?.meaning) && <p lang="en">{accepted ? "Correct." : guidance}</p>
      : english ? <p lang={message.locale}>{message.text}</p> : <>
        <p lang="en">{accepted ? "Correct." : guidance}</p>
        <p lang="en">Lesson text · <span lang={message.locale}>{message.text}</span></p>
      </>}
    {accepted && example && <p><strong lang={example.locale}>{example.form}</strong>
      {example.meaning && <> means <span lang={example.meaningLocale}>{example.meaning}</span>.</>}</p>}
  </>;
}
