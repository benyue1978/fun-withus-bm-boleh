type Message = { text: string; locale: string };
const genericMessages = new Set([
  "Pilihan ini sepadan dengan maksud yang diminta.",
  "Cuba semak maksud dan susunan pilihan sekali lagi.",
  "Kedua-dua padanan sesuai dengan situasi.",
  "Semak semula maksud kedua-dua ungkapan.",
]);

export function RuntimeFeedback({ message, accepted, guidance, example }: {
  message?: Message;
  accepted: boolean;
  guidance: string;
  example?: { form: string; locale: string; meaning?: string; meaningLocale?: string };
}) {
  if (!message) return <p>We couldn’t check this answer. Try again.</p>;
  const generic = genericMessages.has(message.text.trim());
  return <>
    {generic ? (!accepted || !example?.meaning) && <p lang="en">{accepted ? "Correct." : guidance}</p>
      : <p lang={message.locale}>{message.text}</p>}
    {accepted && example && <p><strong lang={example.locale}>{example.form}</strong>
      {example.meaning && <> means <span lang={example.meaningLocale}>{example.meaning}</span>.</>}</p>}
  </>;
}
