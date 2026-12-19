type Props = { onClick: () => void; disabled?: boolean };

export function LessonBackButton({ onClick, disabled }: Props) {
  return <button type="button" className="lesson-back-button" disabled={disabled} onClick={onClick}>
    <span aria-hidden="true">←</span> Back to learning path
  </button>;
}
