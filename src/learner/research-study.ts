import type { ApprovedStudyPlan } from "../components/ResearchControls";
// Set only after the study owner approves the protocol and retention plan.
export const approvedStudyPlan: ApprovedStudyPlan | null = null;

/** A conservative device-local flag. Storage failure makes timing unavailable. */
export function mayAnchorFirstOpen() {
  try { return localStorage.getItem("bm-boleh-learning-opened") === null; }
  catch { return false; }
}
export function markLearningOpened() {
  try { localStorage.setItem("bm-boleh-learning-opened", "1"); } catch { /* Timing remains unavailable. */ }
}
export function studyPlanCurrent() {
  return !!approvedStudyPlan && Number.isFinite(Date.parse(approvedStudyPlan.retentionDeadline))
    && Date.parse(approvedStudyPlan.retentionDeadline) > Date.now();
}
