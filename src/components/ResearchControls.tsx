import { useEffect, useState } from "react";
import { mayAnchorFirstOpen } from "../learner/research-study";
import { CONSENT_VERSION, localResearch, STUDY_CODE_PATTERN } from "../adapters/local-research";

/** Supplied only after the study owner approves the retention and withdrawal plan. */
export interface ApprovedStudyPlan {
  candidateManifestSha256: string;
  protocolVersion: string;
  consentVersion: "pilot-v1";
  purpose: string;
  recipient: string;
  retentionDeadline: string;
  withdrawalContact: string;
  supportContact: string;
  approvalReference: string;
}
export function ResearchControls({ plan, onContinue, beforeFirstOpen = false }: {
  plan: ApprovedStudyPlan; onContinue: () => void; beforeFirstOpen?: boolean;
}) {
  const [status, setStatus] = useState<string>("loading");
  const [code, setCode] = useState("");
  const [extended, setExtended] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const validPlan = Object.values(plan).every(v => typeof v === "string" && v.trim())
    && Number.isFinite(Date.parse(plan.retentionDeadline)) && Date.parse(plan.retentionDeadline) > Date.now();
  const refresh = () => localResearch.status().then(setStatus).catch(() => setStatus("unavailable"));
  useEffect(() => { void refresh(); }, []);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMessage("");
    try { await fn(); await refresh(); }
    catch { setMessage("The research operation could not be confirmed. Research data may remain on this device. Retry deletion if withdrawing."); await refresh(); }
    finally { setBusy(false); }
  };
  const grant = () => run(async () => {
    await localResearch.grantConsent(code, status === "quarantined", beforeFirstOpen && status !== "quarantined" && mayAnchorFirstOpen(), extended);
    await localResearch.interaction();
    setExtended(false);
    setMessage("Consent recorded locally.");
    onContinue();
  });
  const remove = () => run(async () => {
    await localResearch.deleteResearch(); setCode(""); setConfirm(false); setMessage("Local research data deleted. Previously shared copies require contacting the study owner.");
  });
  const download = () => run(async () => {
    const data = await localResearch.exportResearch();
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "research-events-v1.json"; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); setConfirm(false);
  });
  return <section aria-label="Optional research">
    <h2>Optional learning study</h2>
    <p>Purpose: {plan.purpose}. Recipient: {plan.recipient}. Retention deadline: {plan.retentionDeadline}.</p>
    <p>Support: {plan.supportContact}. Request withdrawal or deletion of shared copies: {plan.withdrawalContact}.</p>
    <p>Participation is optional. A separate local log records activity types, content IDs and times. It excludes answers and notes. Nothing is sent automatically. Local deletion cannot recall shared copies. You can continue learning without participating.</p>
    {status === "quarantined" && <p role="alert">A previous log is locked. It may include data from an interrupted withdrawal. Discard is recommended. Reauthorize only if you explicitly agree to retain and use that existing log under {CONSENT_VERSION}.</p>}
    {(status === "expired" || status === "changed") && <p role="alert">This study has expired or its approved plan has changed. Research export is unavailable. You can delete local research data and continue learning.</p>}
    {(status === "empty" || status === "revoked" || status === "quarantined") && validPlan && <>
      <label>Study code <input value={code} onChange={e => setCode(e.target.value)} autoComplete="off" /></label>
      {status !== "quarantined" && <label><input type="checkbox" checked={extended} onChange={e => setExtended(e.target.checked)} /> I also agree to optional activity collection through day 30.</label>}
      <p>Primary collection lasts 14 calendar days starting on the consent date. The optional extension continues through the end of day 30 in the consent timezone. Collection stops at the retention deadline if earlier.</p>
      <button disabled={busy || !STUDY_CODE_PATTERN.test(code)} onClick={() => void grant()}>
        {status === "quarantined" ? "Reauthorize existing log" : "I agree to participate"}</button>
    </>}
    {status === "active" && validPlan && <button disabled={busy} onClick={() => setConfirm(true)}>Export research file</button>}
    {confirm && <div><p>Download the study code, consent details and activity events only. Share only through the approved study channel.</p>
      <button disabled={busy} onClick={() => void download()}>Confirm research download</button>
      <button onClick={() => setConfirm(false)}>Cancel</button></div>}
    {status !== "empty" && <button disabled={busy} onClick={() => void remove()}>Withdraw and delete local research</button>}
    <button disabled={busy} onClick={onContinue}>Continue learning</button>
    <p role="status">{message || (status === "unavailable" ? "Research storage unavailable. Learning remains available." : "")}</p>
  </section>;
}
