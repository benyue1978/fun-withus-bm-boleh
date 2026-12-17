import { useState } from "react";
import type { WordChallengeKind } from "../learner/word-challenge-binding";

// Surface boundaries only. Forms with spelling changes or uncertain analyses
// deliberately use the whole-form observation activity.
const prefixBoundaries: Record<string, [string, string]> = {
  mengulang: ["meng", "ulang"],
  membasuh: ["mem", "basuh"],
  terawal: ["ter", "awal"],
  berpakaian: ["ber", "pakaian"],
};

export function wordPractice(kind: WordChallengeKind, form: string) {
  const prefix = kind === "root-affix" ? prefixBoundaries[form] : undefined;
  if (prefix && prefix.join("") === form) return { type: "prefix" as const, parts: prefix };
  const repeated = kind === "reduplication" ? /^([^-\s]+)-\1$/u.exec(form) : null;
  if (repeated) return { type: "repeat" as const, parts: [repeated[1], repeated[1]] };
  return { type: "whole" as const, count: form.trim().split(/\s+/u).length };
}

/** Optional observation practice. Answers here never determine lesson progress. */
export function WordFormPractice({ kind, form }: { kind: WordChallengeKind; form: string }) {
  return <Practice key={kind + ":" + form} kind={kind} form={form} />;
}

function Practice({ kind, form }: { kind: WordChallengeKind; form: string }) {
  const [choice, setChoice] = useState("");
  const [checked, setChecked] = useState(false);
  const exercise = wordPractice(kind, form);
  const options = exercise.type === "prefix"
    ? [exercise.parts.join(" + "), form]
    : exercise.type === "repeat"
      ? [exercise.parts[0], form]
      : ["One word", "More than one word"];
  const answer = exercise.type === "whole" ? options[exercise.count === 1 ? 0 : 1] : options[0];
  // Alternate the position of the observation across forms.
  if (form.length % 2 === 0) options.reverse();
  return <details className="situation-puzzle__scene">
    <summary>Optional {kind === "root-affix" ? "root and affix" : "reduplication"} practice</summary>
    <p lang="ms"><strong>{form}</strong></p>
    <fieldset className="situation-puzzle__choices">
      <legend>{exercise.type === "prefix" ? "Which split shows the prefix and the remaining word?"
        : exercise.type === "repeat" ? "Which part appears twice?" : "How many words do you see, counting spaces?"}</legend>
      {options.map(option => <label className="situation-puzzle__choice" key={option}>
        <input type="radio" name={"observe-" + form} checked={choice === option}
          onChange={() => { setChoice(option); setChecked(false); }} />{option}
      </label>)}
    </fieldset>
    <button disabled={!choice} onClick={() => setChecked(true)}>Check observation</button>
    <p role="status">{checked ? choice === answer
      ? exercise.type === "prefix" ? "The prefix comes before the remaining word."
        : exercise.type === "repeat" ? "The same part appears on both sides of the hyphen."
          : "Notice the spacing in the whole expression."
      : "Look at the form again and try another choice." : ""}</p>
  </details>;
}
