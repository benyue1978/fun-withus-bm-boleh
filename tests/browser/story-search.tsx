import { useState } from "react";
import { createRoot } from "react-dom/client";
import { StoryDiscovery } from "../../src/components/StoryDiscovery";
import "../../src/app.css";

function Fixture() {
  const [selected, setSelected] = useState("");
  return <main className="learner-main">
    <StoryDiscovery stories={[
      { editionId: "one", title: "Di pasar", topics: ["Markets"], searchText: "Mereka membeli sayur. vegetables", versionId: "v1", checksum: "a" },
      { editionId: "two", title: "Di rumah", topics: ["Home"], searchText: "Dia membaca buku. read", versionId: "v1", checksum: "a" },
    ]} onRead={story => setSelected(story.title)} onPocket={() => {}} offline={false} failed={false} onRetry={() => {}} />
    {selected && <p role="status">Selected {selected}</p>}
  </main>;
}
createRoot(document.getElementById("root")!).render(<Fixture />);
