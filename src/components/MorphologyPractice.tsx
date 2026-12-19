import { useEffect, useId, useRef, useState } from "react";
import type { MorphologyLesson as Lesson, MorphologyExample as ExampleData } from "../domain/morphology-practice";
import type { WordChallengeKind } from "../learner/word-challenge-binding";
import "./MorphologyPractice.css";
import { WordProductionPractice } from "./WordProductionPractice";
import { PracticeSources } from "./PracticeSources";

type Props = { kind: WordChallengeKind; editionId: string; checksum: string; locale: string };
const affixOptions = ["meN-…-i", "meN-", "ke-…-an", "ter-", "beR-", "-kan", "beR-…-an", "meN-…-kan"];

export default function MorphologyPractice({ kind, editionId, checksum, locale }: Props) {
  const data = __MORPHOLOGY_DATA__;
  const lesson = data?.packChecksum === checksum
    ? data.lessons.find(item => item.editionId === editionId && item.kind === kind) : undefined;
  if (!lesson) return null;
  return <details className="situation-puzzle__scene morphology-practice">
    <summary>Extra practice with {kind === "root-affix" ? "word roots and affixes" : "repeated words"}</summary>
    <p>{lesson.theme} · {lesson.examples.length} examples</p>
    {kind === "root-affix" && <p>The root is the base word. In affix patterns, N and R represent sounds that can change with the root.</p>}
    <PracticeSession key={editionId} lesson={lesson} locale={locale} />
    <WordProductionPractice key={"production-" + editionId} lesson={lesson} locale={locale} />
  </details>;
}

function PracticeSession({ lesson, locale }: { lesson: Lesson; locale: string }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const nextFocus = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (nextFocus.current) { heading.current?.focus(); nextFocus.current = false; }
  }, [index, done]);
  if (done) return <><h3 ref={heading} tabIndex={-1}>Practice complete</h3><button onClick={() => { nextFocus.current = true; setIndex(0); setDone(false); }}>Practice again</button></>;
  const example = lesson.examples[index];
  return <><h3 ref={heading} tabIndex={-1}>Example {index + 1} of {lesson.examples.length}</h3>
    <Example key={index} lesson={lesson} locale={locale} index={index} example={example}
      onNext={() => { nextFocus.current = true; if (index + 1 < lesson.examples.length) setIndex(index + 1); else setDone(true); }} /></>;
}

function Example({ lesson, locale, index, example, onNext }: {
  lesson: Lesson; locale: string; index: number; example: ExampleData; onNext: () => void;
}) {
  const id = useId();
  const [base, setBase] = useState("");
  const [detail, setDetail] = useState("");
  const [checked, setChecked] = useState(false);
  const root = lesson.kind === "root-affix";
  const detailAnswer = root ? example.affix : example.meaning;
  const detailOptions = root
    ? affixOptions.filter(value => value === example.affix
      || value === affixOptions[(affixOptions.indexOf(example.affix ?? "") + 1) % affixOptions.length])
    : [example.meaning, example.distractor ?? ""];
  const bases = [example.base, lesson.examples[(index + 1) % lesson.examples.length].base];
  // Vary the order while keeping it stable across retries.
  if (index % 2 === 0) bases.reverse();
  if (index % 2 === 0) detailOptions.reverse();
  const correct = base === example.base && detail === detailAnswer;
  const choose = (set: (value: string) => void, value: string) => { set(value); setChecked(false); };
  return <div>
    <p><strong lang={locale}>{example.form}</strong></p>
    {!root && <p lang={locale}>{example.context}</p>}
    <fieldset className="situation-puzzle__choices"><legend>{root ? "Choose the root word" : "Which base is repeated?"}</legend>
      {bases.map(value => <label key={value} className="situation-puzzle__choice">
        <input type="radio" name={id + "-base"} checked={base === value} onChange={() => choose(setBase, value)} />
        <span lang={locale}>{value}</span>
      </label>)}
    </fieldset>
    <fieldset className="situation-puzzle__choices"><legend>{root ? "Choose the affix pattern" : "Which meaning fits this example?"}</legend>
      {detailOptions.map(value => <label key={value} className="situation-puzzle__choice">
        <input type="radio" name={id + "-detail"} checked={detail === value} onChange={() => choose(setDetail, value)} />{value}
      </label>)}
    </fieldset>
    {checked && correct ? <button onClick={onNext}>{index + 1 < lesson.examples.length ? "Next example" : "Finish practice"}</button>
      : <button disabled={!base || !detail} onClick={() => setChecked(true)}>Check practice</button>}
    <p role="status">{checked ? correct ? "That fits. " + example.meaning + "." + (root ? " Root: " + example.base + " · Pattern: " + example.affix + "." : "") : root ? "Try the root and affix again." : "Try the repeated base and meaning again." : ""}</p>
    <PracticeSources references={example.references} />
  </div>;
}
