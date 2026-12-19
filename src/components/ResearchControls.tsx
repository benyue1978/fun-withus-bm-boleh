import { useEffect, useRef, useState } from "react";
import { mayAnchorFirstOpen } from "../learner/research-study";
import { ConsentPreviewChanged, localResearch, STUDY_CODE_PATTERN, type ConsentPreview } from "../adapters/local-research";
import "./ResearchControls.css";

/** Supplied only after the study owner approves the retention and withdrawal plan. */
export interface ApprovedStudyPlan {
  candidateManifestSha256: string;
  protocolVersion: string;
  consentVersion: "pilot-v1" | "pilot-v2";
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
  const [codeTouched, setCodeTouched] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [extended, setExtended] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<ConsentPreview>();
  const validPlan = Object.values(plan).every(v => typeof v === "string" && v.trim())
    && Number.isFinite(Date.parse(plan.retentionDeadline)) && Date.parse(plan.retentionDeadline) > Date.now();
  const refresh = () => localResearch.status().then(setStatus).catch(() => setStatus("unavailable"));
  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => heading.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (plan.consentVersion !== "pilot-v2") return;
    let mounted = true;
    const update = () => { void localResearch.consentPreview().then(p => { if (mounted) setPreview(p); }).catch(() => undefined); };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [plan.consentVersion]);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMessage("");
    try { await fn(); await refresh(); }
    catch (error) {
      if (error instanceof ConsentPreviewChanged) {
        setPreview(undefined); setExtended(false);
        try { setPreview(await localResearch.consentPreview()); } catch { /* Keep consent disabled until details are available. */ }
        setMessage("Study timezone or cutoff changed. Review the updated details and choose consent again.");
      } else setMessage("The research operation could not be confirmed. Research data may remain on this device. Retry deletion if withdrawing.");
      await refresh();
    }
    finally { setBusy(false); }
  };
  const grant = () => run(async () => {
    await localResearch.grantConsent(code, status === "quarantined", beforeFirstOpen && status !== "quarantined" && mayAnchorFirstOpen(), extended, preview);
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
    const a = document.createElement("a"); a.href = url; a.download = "research-events-" + plan.consentVersion + ".json"; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); setConfirm(false);
  });
  return <section className="research-controls" aria-label="Optional research">
    <h1 ref={heading} tabIndex={-1}>Optional learning study</h1>
    <p>Purpose: {plan.purpose}. Recipient: {plan.recipient}. Retention deadline: {plan.retentionDeadline}.</p>
    <p>Support: {plan.supportContact}. Request withdrawal or deletion of shared copies: {plan.withdrawalContact}.</p>
    <p>Participation is optional. A separate local log records activity types, content IDs and times. It excludes answers and notes. Nothing is sent automatically. Local deletion cannot recall shared copies. You can continue learning without participating.</p>
    {status === "quarantined" && <p role="alert">A previous log is locked. It may include data from an interrupted withdrawal. Discard is recommended. Reauthorize only if you explicitly agree to retain and use that existing log under {plan.consentVersion}.</p>}
    {(status === "expired" || status === "changed") && <p role="alert">This study has expired or its approved plan has changed. Research export is unavailable. You can delete local research data and continue learning.</p>}
    {(status === "empty" || status === "revoked" || status === "quarantined") && validPlan && <>
      <label className="research-code">Study code <input value={code} onChange={e => setCode(e.target.value)} onBlur={() => setCodeTouched(true)}
        autoComplete="off" aria-describedby="research-code-help" aria-invalid={codeTouched && !!code && !STUDY_CODE_PATTERN.test(code)} /></label>
      <p id="research-code-help" className="research-help">{codeTouched && code && !STUDY_CODE_PATTERN.test(code)
        ? "Enter study- followed by 1–48 lowercase letters, digits or hyphens."
        : "Use the operator's random code, starting with study- followed by 1–48 lowercase letters, digits or hyphens."}</p>
      {status !== "quarantined" && <label className="research-opt-in"><input type="checkbox" checked={extended} onChange={e => setExtended(e.target.checked)} /> <span>{plan.consentVersion === "pilot-v2" ? "I also agree to optional collection through the end of activation day + 30." : "I also agree to optional activity collection through day 30."}</span></label>}
      {plan.consentVersion === "pilot-v2" ? <p>Primary collection lasts 14 calendar days from consent. If you opt in and complete the first lesson and open its story within 24 hours of a confirmed first open, collection may continue until midnight after activation day + 30. Consent must be given before the first learning visit to confirm that start. Otherwise it ends with the primary window. Dates use your saved study timezone, fixed at consent. The retention deadline can end collection sooner.</p>
      : <p>Primary collection lasts 14 calendar days starting on the consent date. The optional extension continues through the end of day 30 in the consent timezone. Collection stops at the retention deadline if earlier.</p>}
      {plan.consentVersion === "pilot-v2" && preview && <p>Study timezone: {preview.timezone}. If you consent now, the latest possible cutoff is {preview.latestCutoff} (UTC), subject to confirmed activation.</p>}
      <button className="research-primary" disabled={busy || (plan.consentVersion === "pilot-v2" && !preview) || !STUDY_CODE_PATTERN.test(code)} onClick={() => void grant()}>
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
