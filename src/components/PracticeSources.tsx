/** Keep provenance available without interrupting the exercise. */
export function PracticeSources({ references }: { references: { url: string; label: string }[] }) {
  if (!references.length) return null;
  return <details className="practice-sources">
    <summary>Sources and credits</summary>
    <p>External links open in a new tab and require internet access.</p>
    <ul>{references.map(reference => <li key={reference.url}>
      <a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.label}</a>
    </li>)}</ul>
  </details>;
}
