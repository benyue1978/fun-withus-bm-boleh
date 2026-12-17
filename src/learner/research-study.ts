import type { ApprovedStudyPlan } from "../components/ResearchControls";
// Set only after the study owner approves the protocol and retention plan.
export const approvedStudyPlan: ApprovedStudyPlan | null = null;

let anchorUnavailable = false;
/** A conservative device-local flag. Storage failure makes timing unavailable. */
export function mayAnchorFirstOpen() {
  try {
    if (anchorUnavailable || localStorage.getItem("bm-boleh-learning-opened") !== null) return false;
    const probe = "bm-boleh-storage-probe";
    localStorage.setItem(probe, "1"); localStorage.removeItem(probe);
    return true;
  }
  catch { return false; }
}
export function markLearningOpened() {
  try { localStorage.setItem("bm-boleh-learning-opened", "1"); } catch { anchorUnavailable = true; }
}
export function studyPlanCurrent() {
  return !!approvedStudyPlan && Number.isFinite(Date.parse(approvedStudyPlan.retentionDeadline))
    && Date.parse(approvedStudyPlan.retentionDeadline) > Date.now();
}
