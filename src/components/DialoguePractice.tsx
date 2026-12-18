import { useEffect, useRef, useState } from "react";
import type { DialogueLesson } from "../domain/dialogue-practice";
import "./DialoguePractice.css";

export function DialoguePractice({ editionId, checksum }: { editionId: string; checksum: string }) {
  const data = typeof __DIALOGUE_DATA__ !== "undefined" ? __DIALOGUE_DATA__ : null;
  const lesson = data?.packChecksum === checksum ? data.lessons.find(l => l.editionId === editionId) : undefined;
  if (!lesson || !data) return null;
  return <details className="dialogue-practice">
    <summary>Optional dialogue practice</summary>
    <p>{lesson.theme} · Unscored practice</p>
    <DialogueSession key={editionId} lesson={lesson} />
    <p>References: {data.references.map((ref, i) => <span key={ref.url}>
      {i > 0 && " · "}<a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.label}</a>
    </span>)}</p>
  </details>;
}

function DialogueSession({ lesson }: { lesson: DialogueLesson }) {
  const [nodeId, setNodeId] = useState<string | null>("start");
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (moveFocus.current) { heading.current?.focus(); moveFocus.current = false; }
  }, [nodeId]);
  useEffect(() => {
    if (checked) continueButton.current?.focus();
  }, [checked]);
  const node = lesson.nodes.find(n => n.id === nodeId);
  const advance = (next: string | null) => {
    moveFocus.current = true;
    setNodeId(next);
    setSelected(null);
    setChecked(false);
  };
  if (!node) return <><h3 ref={heading} tabIndex={-1}>Dialogue complete</h3>
    <button type="button" onClick={() => advance("start")}>Practice again</button></>;
  const choice = selected === null ? null : node.choices[selected];
  return <div>
    <h3 ref={heading} tabIndex={-1}>Conversation</h3>
    <p>{node.scene}</p>
    <p>Choose a direct response for this exercise. Asking for clarification can also be useful in conversation.</p>
    <fieldset><legend>Choose a response</legend>
      {node.choices.map((option, index) => <label className="situation-puzzle__choice" key={option.text}>
        <input type="radio" name="dialogue-response" checked={selected === index}
          onChange={() => { setSelected(index); setChecked(false); }} />
        <span lang="ms">{option.text}</span>
      </label>)}
    </fieldset>
    {checked && choice?.accepted
      ? <button ref={continueButton} className="situation-puzzle__primary" type="button" onClick={() => advance(choice.next)}>Continue dialogue</button>
      : <button className="situation-puzzle__primary" type="button" disabled={!choice} onClick={() => setChecked(true)}>Check response</button>}
    <p role="status">{checked && choice ? choice.feedback : ""}</p>
  </div>;
}
