import { createRoot } from "react-dom/client";
import { App } from "../../../src/App";
import { rootAffixDescriptor, reduplicationDescriptor } from "./word-challenge-descriptors";

const params = new URLSearchParams(location.search);
const kind = params.get("kind");
const descriptor = kind === "root" ? rootAffixDescriptor : reduplicationDescriptor;
const loadBundle = async () => {
  const response = await fetch("/challenge-route-data");
  if (!response.ok) throw new Error("Unavailable");
  return await response.json() as { projection: unknown; manifest: unknown };
};
history.replaceState({}, "", params.get("synthesis") ? "/learn/puzzle?edition=edition-29" : "/learn/puzzle?edition=edition-02");
createRoot(document.getElementById("root")!).render(<App buildId="test" pack={{ id: "test", version: "test", displayName: "Test" }}
  journeySource={{ loadBundle, wordChallenges: [params.get("bad") ? { ...descriptor, pack: { ...descriptor.pack, checksum: "0".repeat(64) } } : descriptor] }} />);
