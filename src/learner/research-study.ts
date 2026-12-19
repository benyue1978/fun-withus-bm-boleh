import type { ApprovedStudyPlan } from "../components/ResearchControls";
// Only the separate local validation build supplies this define.
declare const __LOCAL_VALIDATION_STUDY_PLAN__: ApprovedStudyPlan | null;
export const approvedStudyPlan: ApprovedStudyPlan | null =
  typeof __LOCAL_VALIDATION_STUDY_PLAN__ === "undefined" ? null : __LOCAL_VALIDATION_STUDY_PLAN__;

let anchorUnavailable = false;
/** A conservative device-local flag. Storage failure makes timing unavailable. */
export function mayAnchorFirstOpen() {
  try {
    if (anchorUnavailable || sessionStorage.getItem("bm-boleh-anchor-unavailable") !== null || localStorage.getItem("bm-boleh-learning-opened") !== null) return false;
    const probe = "bm-boleh-storage-probe";
    localStorage.setItem(probe, "1"); localStorage.removeItem(probe);
    return true;
  }
  catch { return false; }
}
export function markLearningOpened() {
  try { localStorage.setItem("bm-boleh-learning-opened", "1"); } catch {
    anchorUnavailable = true;
    try { sessionStorage.setItem("bm-boleh-anchor-unavailable", "1"); } catch { /* Both stores may be unavailable. */ }
  }
}
export function studyPlanCurrent() {
  return !!approvedStudyPlan && ["pilot-v1", "pilot-v2"].includes(approvedStudyPlan.consentVersion)
    && Number.isFinite(Date.parse(approvedStudyPlan.retentionDeadline))
    && Date.parse(approvedStudyPlan.retentionDeadline) > Date.now();
}
