import { useEffect, useRef, useState } from "react";
import { lessonProductivePractice } from "../domain/lesson-productive-practice";

interface Props {
  projection: unknown;
  editionId: string;
  versionId: string;
  checksum: string;
  preferredTargetId: string;
}

/** Optional, session-only practice. No reply or assessment leaves this component. */
export function LessonProductivePractice(props: Props) {
  const practice = lessonProductivePractice(props.projection, props.editionId,
    { versionId: props.versionId, checksum: props.checksum });
  if (!practice) return <section className="lesson-use" aria-label="Optional productive practice">
    <p>Optional writing practice is unavailable for this content version.</p>
  </section>;
  const initial = practice.prompts.find(p => p.targetId === props.preferredTargetId)?.id ?? practice.prompts[0].id;
  return <PracticeSession key={JSON.stringify([practice.editionId, practice.versionId, practice.checksum])}
    practice={practice} initial={initial} />;
}

function PracticeSession({ practice, initial }: {
  practice: NonNullable<ReturnType<typeof lessonProductivePractice>>; initial: string;
}) {
  const [open, setOpen] = useState(false);
  const [promptId, setPromptId] = useState(initial);
  const [reply, setReply] = useState("");
  const [phase, setPhase] = useState<"write" | "compare" | "fits" | "practice">("write");
  const prompt = practice.prompts.find(p => p.id === promptId)!;
  const phaseFocus = useRef<HTMLElement | null>(null);
  const previousPhase = useRef(phase);
  useEffect(() => {
    if (previousPhase.current !== phase) phaseFocus.current?.focus();
    previousPhase.current = phase;
  }, [phase]);
  const clear = () => { setReply(""); setPhase("write"); };
  return <section className="lesson-use" aria-label="Optional productive practice">
    <div className="lesson-use__panel">
      <button type="button" className="lesson-use__toggle" aria-expanded={open} aria-controls="lesson-use-body"
        onClick={() => { if (open) clear(); setOpen(!open); }}>Optional writing practice</button>
      {open && <div id="lesson-use-body" className="lesson-use__body">
        <p>Write a reply in the language you’re learning, compare it with a model and assess your own answer. Your text stays in this session and is cleared when you close practice.</p>
        <label>Choose a lesson prompt
          <select value={promptId} onChange={event => { setPromptId(event.target.value); clear(); }}>
            {practice.prompts.map((p, i) => <option key={p.id} value={p.id}>Prompt {i + 1}</option>)}
          </select>
        </label>
        <p id="lesson-use-context">{prompt.context}</p>
        {phase === "write" ? <form autoComplete="off" onSubmit={event => { event.preventDefault(); if (reply.trim()) setPhase("compare"); }}>
          <label>Your reply
            <textarea ref={element => { phaseFocus.current = element; }} lang={practice.locale} spellCheck={false} autoComplete="off" aria-describedby="lesson-use-context" value={reply} onChange={event => setReply(event.target.value)} />
          </label>
          <button type="submit" disabled={!reply.trim()}>Compare with model</button>
        </form> : <>
          <h2 ref={element => { phaseFocus.current = element; }} tabIndex={-1}>Compare replies</h2><p>Your reply</p><p lang={practice.locale}>{reply}</p>
          <p>Model reply</p><p lang={practice.locale}>{prompt.model}</p>
          {phase === "compare" ? <>
            <p>Does your reply fit the situation?</p>
            <button type="button" onClick={() => setPhase("fits")}>It fits</button>
            <button type="button" onClick={() => setPhase("practice")}>Needs practice</button>
            <button type="button" onClick={() => setPhase("write")}>Edit reply</button>
          </> : <>
            <p ref={element => { phaseFocus.current = element; }} tabIndex={-1} role="status">{phase === "fits" ? "Self-assessment complete." : "Marked for your own practice in this session."}</p>
            <button type="button" onClick={clear}>Write another reply</button>
          </>}
        </>}
      </div>}
    </div>
  </section>;
}
