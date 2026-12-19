import { useEffect, useState, type ReactNode } from "react";
import { DialoguePractice } from "../components/DialoguePractice";
import type { JourneyBundleLoader } from "./journey-overview";

/** Supplemental practice is available only for the verified active pack. */
export function DialogueRouteSupplement({ editionId, loadBundle, children }: {
  editionId: string; loadBundle: JourneyBundleLoader; children: ReactNode;
}) {
  const [binding, setBinding] = useState<{ editionId: string; loader: JourneyBundleLoader; checksum: string } | null>(null);
  useEffect(() => {
    let active = true;
    void loadBundle().then(({ projection }) => {
      if (!active || !projection || typeof projection !== "object") return;
      const p = projection as { contentVersionRef?: { checksum?: unknown }; editions?: { id?: unknown }[] };
      const checksum = p.contentVersionRef?.checksum;
      if (typeof checksum !== "string" || !/^[a-f0-9]{64}$/.test(checksum)
        || !Array.isArray(p.editions) || !p.editions.some(e => e?.id === editionId)) return;
      setBinding({ editionId, loader: loadBundle, checksum });
    }).catch(() => { /* The player handles unavailable content. */ });
    return () => { active = false; };
  }, [editionId, loadBundle]);
  return <>{children}{binding?.editionId === editionId && binding.loader === loadBundle
    && <DialoguePractice key={editionId} editionId={editionId} checksum={binding.checksum} />}</>;
}
