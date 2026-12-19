import { useEffect, useState, type ReactNode } from "react";
import { DialoguePractice } from "../components/DialoguePractice";
import type { JourneyBundleLoader } from "./journey-overview";

/** Supplemental practice is available only for the verified active pack. */
export function DialogueRouteSupplement({ editionId, loadBundle, children }: {
  editionId: string; loadBundle: JourneyBundleLoader; children: ReactNode;
}) {
  const [binding, setBinding] = useState<{ editionId: string; loader: JourneyBundleLoader; checksum: string; locale: string } | null>(null);
  useEffect(() => {
    let active = true;
    void loadBundle().then(({ projection }) => {
      if (!active || !projection || typeof projection !== "object") return;
      const p = projection as { contentVersionRef?: { checksum?: unknown }; editions?: { id?: unknown; puzzleInstanceId?: unknown }[]; puzzles?: { id?: unknown; editionId?: unknown; learningLocale?: unknown }[] };
      const checksum = p.contentVersionRef?.checksum;
      if (typeof checksum !== "string" || !/^[a-f0-9]{64}$/.test(checksum)
        || !Array.isArray(p.editions) || !p.editions.some(e => e?.id === editionId)) return;
      const edition = p.editions.find(e => e?.id === editionId);
      const puzzles = Array.isArray(p.puzzles) ? p.puzzles.filter(x => x.id === edition?.puzzleInstanceId && x.editionId === editionId) : [];
      const locale = puzzles.length === 1 ? puzzles[0].learningLocale : null;
      if (typeof locale !== "string" || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale)) return;
      setBinding({ editionId, loader: loadBundle, checksum, locale });
    }).catch(() => { /* The player handles unavailable content. */ });
    return () => { active = false; };
  }, [editionId, loadBundle]);
  return <>{children}{binding?.editionId === editionId && binding.loader === loadBundle
    && <DialoguePractice key={editionId} editionId={editionId} checksum={binding.checksum} locale={binding.locale} />}</>;
}
