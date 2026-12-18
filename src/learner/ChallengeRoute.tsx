import { DialogueRouteSupplement } from "./DialogueRouteSupplement";
import type { ComponentProps } from "react";
import { JourneyEditionPlayer } from "../components/JourneyEditionPlayer";
import { RootAffixChallenge } from "./RootAffixChallenge";
import { ReduplicationChallenge } from "./ReduplicationChallenge";
import type { WordChallengeDescriptor } from "./word-challenge-binding";

/** Dispatch only from the trusted source's authored descriptors. */
export function ChallengeRoute({ descriptors = [], ...props }: ComponentProps<typeof JourneyEditionPlayer> & {
  descriptors?: readonly WordChallengeDescriptor[];
}) {
  const matches = descriptors.filter(d => d.editionId === props.editionId);
  if (matches.length > 1 || (matches.length === 1 && !["root-affix", "reduplication"].includes(matches[0].kind)))
    return <section><h1>Content unavailable</h1><p role="alert">This challenge cannot be opened.</p>
      <button onClick={props.onExit}>Return to route</button></section>;
  const descriptor = matches[0];
  if (descriptor?.kind === "root-affix") return <DialogueRouteSupplement editionId={props.editionId} loadBundle={props.loadBundle}><RootAffixChallenge {...props} descriptor={descriptor} /></DialogueRouteSupplement>;
  if (descriptor?.kind === "reduplication") return <DialogueRouteSupplement editionId={props.editionId} loadBundle={props.loadBundle}><ReduplicationChallenge {...props} descriptor={descriptor} /></DialogueRouteSupplement>;
  return <DialogueRouteSupplement editionId={props.editionId} loadBundle={props.loadBundle}><JourneyEditionPlayer {...props} /></DialogueRouteSupplement>;
}
