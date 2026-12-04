"use client";
/**
 * D201 (PARTNER-06): evidence files of one ownership dispute (Flow 5), private bucket `partner-evidence`.
 * The claimant adds and removes files while the dispute is open or more evidence is asked (`editable`); the claimant
 * and K's Admin open them through 10-minute signed links. RLS decides who may do what; this only shows it.
 */
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Paperclip } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { EVIDENCE_MAX_FILES, disputeEvidenceUrl, listDisputeEvidence, removeDisputeEvidence, uploadDisputeEvidence } from "@/lib/partner/api";
import { errorText, usePartnerStrings } from "./partner-common";

export function EvidenceFiles({ disputeId, editable, strings }: { disputeId: string; editable: boolean; strings?: { title: string; empty: string; open: string } }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const key = ["partner-evidence", disputeId];
  const files = useQuery({ queryKey: key, queryFn: () => listDisputeEvidence(sb, disputeId) });
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setMsg("");
    try { await fn(); await qc.invalidateQueries({ queryKey: key }); } catch (e) { setMsg(errorText(s, e)); } finally { setBusy(false); }
  };
  const open = async (path: string) => {
    try { const url = await disputeEvidenceUrl(sb, path); if (url) window.open(url, "_blank", "noopener,noreferrer"); } catch (e) { setMsg(errorText(s, e)); }
  };
  const list = files.data ?? [];
  const t = strings ?? { title: s.evidenceFiles, empty: s.noFiles, open: s.openFile };
  return (
    <div className="mt-4 rounded-xl border border-line/70 p-3" data-testid="evidence-files" data-dispute={disputeId}>
      <p className="flex items-center gap-1.5 text-sm font-medium"><Paperclip className="size-4" aria-hidden />{t.title} <span className="text-xs font-normal text-muted">({list.length}/{EVIDENCE_MAX_FILES})</span></p>
      {editable && <p className="mt-1 text-xs text-muted">{s.evidenceFilesHint}</p>}
      <ul className="mt-2 space-y-1.5">
        {list.map((f) => (
          <li key={f.path} className="flex items-center gap-2 text-sm" data-testid="evidence-file">
            <FileText className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{f.name}{f.size ? <span className="text-xs text-muted"> · {Math.ceil(f.size / 1024)} KB</span> : null}</span>
            <Button size="sm" variant="ghost" onClick={() => open(f.path)} data-testid="evidence-open">{t.open}</Button>
            {editable && <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => removeDisputeEvidence(sb, f.path))} data-testid="evidence-remove">{s.removeFile}</Button>}
          </li>
        ))}
        {!files.isLoading && list.length === 0 && <li className="text-xs text-muted">{t.empty}</li>}
      </ul>
      {editable && list.length < EVIDENCE_MAX_FILES && (
        <>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" data-testid="evidence-input"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void run(() => uploadDisputeEvidence(sb, disputeId, f)); }} />
          <Button className="mt-2" size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()} data-testid="evidence-add">{s.addFile}</Button>
        </>
      )}
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </div>
  );
}
