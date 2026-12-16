import { useEffect, useRef, useState } from "react";
import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { ProgressFileError, type ImportPreview, type TransferEntry } from "../domain/progress-transfer";

const profileId = "local-profile";
const counts = (entries: TransferEntry[]) => ({
  addition: entries.filter(e => e.disposition === "addition").length,
  duplicate: entries.filter(e => e.disposition === "duplicate").length,
  conflict: entries.filter(e => e.disposition === "conflict").length,
});
const displayName = (name: string) => Array.from(name).filter(char => {
  const code = char.codePointAt(0)!;
  return code >= 32 && code !== 127;
}).join("").slice(0, 120);

export function LearnerProgressTransfer({ onPendingChange, onExit }: {
  onPendingChange: (pending: boolean) => void; onExit: () => void;
}) {
  const [repository] = useState(() => new IndexedDBProgressRepository());
  const [ready, setReady] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  const [pendingCounts, setPendingCounts] = useState({ journaled: 0, memoryOnly: 0 });
  const [busy, setBusy] = useState(false);
  const [exportNotice, setExportNotice] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileText, setFileText] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; void repository.close(); };
  }, [repository]);
  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      try {
        const current = await repository.readProfile(profileId);
        if (cancelled) return;
        if (current) {
          const exported = await repository.exportProgress(profileId, new Date().toISOString());
          if (cancelled) return;
          setPendingCounts(exported.pending);
        } else setPendingCounts({ journaled: 0, memoryOnly: 0 });
        setReady(true);
        setLoadingError(false);
      } catch {
        if (!cancelled) setLoadingError(true);
      }
    };
    void prepare();
    return () => { cancelled = true; };
  }, [repository, retry]);
  useEffect(() => {
    onPendingChange(busy);
    return () => onPendingChange(false);
  }, [busy, onPendingChange]);

  const exportFile = async () => {
    if (busy || !ready) return;
    setBusy(true); setError(""); setExportNotice("");
    try {
      if (!await repository.readProfile(profileId)) {
        const now = new Date().toISOString();
        await repository.initializeProfile({
          id: profileId, reviewTimezone: "Asia/Kuala_Lumpur", createdAt: now, lastObservedNowUtc: now,
        });
      }
      const result = await repository.exportProgress(profileId, new Date().toISOString());
      const json = JSON.stringify(result.file, null, 2) + "\n";
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bm-boleh-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setPendingCounts(result.pending);
      setExportNotice(`Download requested. ${result.file.attempts.length} attempts, ${result.file.savedTargets.length} saved phrases, ${(result.file.reviewRecords ?? []).length} review events, ${(result.file.puzzleSessions ?? []).length} puzzle sessions and ${(result.file.editionOpens ?? []).length} story opens are included. ${result.pending.journaled + result.pending.memoryOnly} pending local changes are excluded.`);
      requestAnimationFrame(() => heading.current?.focus());
    } catch {
      setError("Progress could not be exported. Your local records are unchanged. Try again.");
    } finally { if (mounted.current) setBusy(false); }
  };
  const clearImport = () => {
    setFileName(""); setFileText(""); setPreview(null); setConfirmed(false); setNotice(""); setError("");
    if (fileInput.current) fileInput.current.value = "";
  };
  const selectedFile = async (file?: File) => {
    clearImport();
    if (!file) return;
    setBusy(true); setFileName(displayName(file.name));
    try {
      const text = await file.text();
      const next = await repository.previewImport(text);
      if (!mounted.current) return;
      setFileText(text); setPreview(next); setError("");
    } catch (cause) {
      if (!mounted.current) return;
      setError(cause instanceof ProgressFileError
        ? "This file is not a supported progress export. Nothing was imported."
        : "This file could not be read. Nothing was imported.");
    } finally { if (mounted.current) setBusy(false); }
  };
  const refreshPreview = async () => {
    if (!fileText) return;
    setBusy(true); setError(""); setConfirmed(false);
    try {
      const next = await repository.previewImport(fileText);
      if (mounted.current) { setPreview(next); setNotice("Local progress changed. Review the updated preview before applying."); }
    } catch {
      if (mounted.current) { setPreview(null); setError("The preview changed and could not be refreshed. Select the file again."); }
    } finally { if (mounted.current) setBusy(false); }
  };
  const apply = async () => {
    if (!preview || !confirmed || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await repository.applyImport(preview);
      const summary = counts(result.entries);
      if (summary.conflict) {
        const next = await repository.previewImport(fileText);
        if (mounted.current) { setPreview(next); setConfirmed(false); setError("Local progress changed. Nothing was overwritten. Review the refreshed preview."); }
        return;
      }
      if (mounted.current) {
        setNotice(`Import complete. ${summary.addition} additions, ${summary.duplicate} duplicates. No local records were overwritten.`);
        setConfirmed(false);
        setRetry(n => n + 1);
      }
    } catch {
      if (mounted.current) {
        try {
          const next = await repository.previewImport(fileText);
          setPreview(next);
          setError("Import was not applied because local progress changed or the file preview is stale. Review the updated preview and confirm again.");
        } catch { setPreview(null); setError("Import was not applied. Select the file again to review a new preview."); }
        setConfirmed(false);
      }
    } finally { if (mounted.current) setBusy(false); }
  };
  const summary = preview ? counts(preview.entries) : null;
  const cancel = () => { clearImport(); setNotice("Import cancelled. Local progress was not changed."); };
  return <section className="progress-transfer" aria-label="Progress file transfer">
    <p className="eyebrow">Your data · This device</p>
    <h1 ref={heading} tabIndex={-1}>Progress and transfer</h1>
    <p>Your progress stays in this browser unless you choose to download a file. Import files are read locally and are never uploaded.</p>
    <p>Export includes your profile, attempts, saved phrases, review history, puzzle sessions and story openings. Pending journal changes and session-only changes are excluded until confirmed.</p>
    {(pendingCounts.journaled + pendingCounts.memoryOnly) > 0 && <p role="status">{pendingCounts.journaled} journaled and {pendingCounts.memoryOnly} session-only changes will not be included in this export.</p>}
    {loadingError ? <div><p role="alert">Local progress could not be read. No changes were made.</p>
      <button disabled={busy} onClick={() => { setReady(false); setLoadingError(false); setRetry(n => n + 1); }}>Try again</button></div>
      : <button type="button" disabled={!ready || busy} onClick={() => void exportFile()}>Download progress JSON</button>}
    {exportNotice && <p role="status" aria-live="polite">{exportNotice}</p>}
    <hr />
    <h2>Import progress</h2>
    <p>Supported file versions are 1.0 through 1.4. Version 1.4 can pin saved phrases to a content checksum. Older files remain valid, but saves without a checksum are treated as unpinned and will be shown as unavailable rather than matched to a different pack.</p>
    <label htmlFor="progress-file">Choose a progress JSON file</label>
    <input ref={fileInput} id="progress-file" type="file" accept=".json,application/json" disabled={busy}
      onChange={event => void selectedFile(event.currentTarget.files?.[0])} />
    {fileName && <p>Selected file: {fileName}</p>}
    {error && <p role="alert">{error}</p>}
    {preview && summary && <>
      <p role="status" aria-live="polite">Preview for version {preview.file.formatVersion}: {summary.addition} additions, {summary.duplicate} duplicates, {summary.conflict} conflicts. No changes have been applied.</p>
      <dl className="transfer-summary">
        <dt>Profile</dt><dd>{preview.file.profile.id}</dd>
        <dt>Attempts</dt><dd>{preview.file.attempts.length}</dd>
        <dt>Saved phrases</dt><dd>{preview.file.savedTargets.length}</dd>
        <dt>Review events</dt><dd>{(preview.file.reviewRecords ?? []).length}</dd>
        <dt>Puzzle sessions</dt><dd>{(preview.file.puzzleSessions ?? []).length}</dd>
        <dt>Story openings</dt><dd>{(preview.file.editionOpens ?? []).length}</dd>
        <dt>Legacy saves without content checksum</dt><dd>{preview.file.savedTargets.filter(s => !s.packChecksum).length}</dd>
      </dl>
      {summary.conflict > 0 && <p role="alert">Conflicts must be resolved on this device before import. This file will not overwrite local progress.</p>}
      {summary.conflict === 0 && <label className="transfer-confirm">
        <input type="checkbox" checked={confirmed} disabled={busy} onChange={e => setConfirmed(e.currentTarget.checked)} />
        I reviewed this preview and want to add the listed progress.
      </label>}
      <div className="transfer-actions">
        <button type="button" disabled={busy || !fileText} onClick={() => void refreshPreview()}>Refresh preview</button>
        <button type="button" disabled={busy} onClick={cancel}>Cancel import</button>
        {summary.conflict === 0 && <button type="button" disabled={busy || !confirmed} onClick={() => void apply()}>Apply import</button>}
      </div>
    </>}
    {notice && <p role="status" aria-live="polite">{notice}</p>}
    <button type="button" disabled={busy} onClick={onExit}>Back to today</button>
  </section>;
}
