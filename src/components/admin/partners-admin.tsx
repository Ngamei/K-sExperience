"use client";
/**
 * Admin → Partners (D99): invitation requests (A8), new businesses (S6-04), invitations (A2/A3), owners, published updates (A6: remove an
 * update / hide the page), ownership transfers (A5) and ownership disputes (A4). Staff only — RLS + the 0020
 * functions refuse everyone else; this screen only explains. Every decision needs a reason and is audited.
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import {
  adminAccess, adminDisputes, adminInvitations, adminPublications, adminRequests, adminSubmissions, adminTransfers, createInvitation, decideDispute,
  decideTransfer, declineRequest, declineSubmission, linkSubmission, listingNames, REQUEST_CHECKS, setRequestChecks, setSubmissionChecks,
  type BusinessSubmission, type InvitationRequest, type RequestCheck, partnerPhotoUrl, removePartnerPhoto, removeUpdate, revokeInvitation, setHidden, staffEmails,
} from "@/lib/partner/api";
import { EvidenceFiles } from "@/components/partner/evidence-files";
import { partnerErrorCode } from "@/lib/partner/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { field, label } from "./admin-forms";

export type PartnersTab = "requests" | "new-business" | "invitations" | "owners" | "updates" | "transfers" | "disputes";
const box = "rounded-2xl border border-line/80 bg-paper p-4";
const when = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—");
const errMsg = (e: unknown) => { const m = e instanceof Error ? e.message : String(e); const { code, detail } = partnerErrorCode(m); return code === "unknown" ? m : detail ? `${code}: ${detail}` : code; };
const inviteUrl = (token: string) => `${typeof window === "undefined" ? "" : window.location.origin}/partner/invite/?token=${token}`;

function useLookups(userIds: string[], listingIds: string[]) {
  const sb = getSupabase()!;
  const emails = useQuery({ queryKey: ["staff-emails", [...userIds].sort().join(",")], queryFn: () => staffEmails(sb, userIds), enabled: userIds.length > 0 });
  const names = useQuery({ queryKey: ["listing-names", [...listingIds].sort().join(",")], queryFn: () => listingNames(sb, listingIds), enabled: listingIds.length > 0 });
  return { email: (id: string) => emails.data?.get(id) ?? id.slice(0, 8), name: (id: string) => names.data?.get(id) ?? id };
}

/** Shows the one-time invite link (A3). The token is never stored in plain text, so it cannot be shown again. */
function InviteLink({ token, onDone }: { token: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = inviteUrl(token);
  return (
    <div className="space-y-2 rounded-2xl bg-ivory-deep p-3 text-sm" data-testid="admin-invite-link">
      <p className="font-medium">Invite created — copy the link now; it is shown only once (single use, expires in 7 days).</p>
      <input readOnly className={field + " font-mono text-xs"} value={url} data-testid="admin-invite-url" onFocus={(e) => e.target.select()} />
      <div className="flex gap-2">
        <Button size="sm" onClick={async () => { await navigator.clipboard?.writeText(url).catch(() => {}); setCopied(true); }}>{copied ? "Copied" : "Copy invite link"}</Button>
        <Button size="sm" variant="outline" onClick={onDone}>Done</Button>
      </div>
      <p className="text-xs text-muted">Send it to the owner yourself (email or Zalo). Only an account signed in with the invited email can accept.</p>
    </div>
  );
}

const CHECK_LABEL: Record<RequestCheck, string> = {
  contacted: "Called or emailed the requester back",
  own_channel: "Confirmed through the shop's own channel (number on Google Maps / sign, registered phone or email, official page)",
  mst_match: "MST looked up: business name and address match the listing",
  name_match: "Requester's name matches the legal representative / licence",
};

/** What the requester filled in (D100). Tap to call or email; the shop link opens in a new tab. */
function RequestContact({ r }: { r: Pick<InvitationRequest, "full_name" | "contact_phone" | "contact_email" | "call_time" | "mst" | "licence_name" | "shop_link" | "note"> }) {
  const rows: [string, React.ReactNode][] = [];
  if (r.full_name) rows.push(["Name", r.full_name]);
  if (r.contact_phone) rows.push(["Phone", <a key="p" className="underline" href={`tel:${r.contact_phone.replace(/[^0-9+]/g, "")}`} data-testid="admin-request-call">{r.contact_phone}</a>]);
  if (r.contact_email) rows.push(["Contact email", <a key="e" className="underline" href={`mailto:${r.contact_email}`}>{r.contact_email}</a>]);
  if (r.call_time) rows.push(["Best time", r.call_time]);
  if (r.mst) rows.push(["MST", r.mst]);
  if (r.licence_name) rows.push(["Licence name", r.licence_name]);
  if (r.shop_link) rows.push(["Shop page", <a key="l" className="inline-flex items-center gap-1 underline" href={r.shop_link} target="_blank" rel="noopener noreferrer nofollow">{r.shop_link} <ExternalLink className="size-3" /></a>]);
  if (r.note) rows.push(["Note", r.note]);
  if (rows.length === 0) return <p className="text-sm text-muted" data-testid="admin-request-contact">No contact details yet (request sent before the form existed). The owner is asked to add them on their next visit.</p>;
  return (
    <dl className="grid grid-cols-[120px_1fr] gap-y-1 rounded-2xl bg-ivory-deep p-3 text-sm" data-testid="admin-request-contact">
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words">{v}</dd></div>)}
    </dl>
  );
}

/** The same checks for every admin, in order. Ticks are saved on the request and audited. */
function RequestChecklist({ r, kind = "request" }: { r: Pick<InvitationRequest, "id" | "checks">; kind?: "request" | "submission" }) {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [done, setDone] = useState<RequestCheck[]>(r.checks ?? []);
  const [msg, setMsg] = useState("");
  const toggle = async (c: RequestCheck) => {
    const next = done.includes(c) ? done.filter((x) => x !== c) : [...done, c];
    setDone(next); setMsg("");
    try {
      if (kind === "submission") await setSubmissionChecks(sb, r.id, next); else await setRequestChecks(sb, r.id, next);
      await qc.invalidateQueries({ queryKey: [kind === "submission" ? "admin-partner-submissions" : "admin-partner-requests"] });
    } catch (e) { setDone(done); setMsg(errMsg(e)); }
  };
  return (
    <fieldset className="space-y-1.5 text-sm" data-testid="admin-request-checks">
      <legend className="mb-1 font-medium">Checks (contact the requester within 2 working days)</legend>
      {REQUEST_CHECKS.map((c) => (
        <label key={c} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={done.includes(c)} onChange={() => toggle(c)} data-testid={`admin-check-${c}`} /> {CHECK_LABEL[c]}</label>
      ))}
      <p className="text-xs text-muted">A name or MST match alone is not proof: both are public. Send the invite once you have confirmed through a channel only the owner controls.</p>
      {msg && <p className="text-[#8a3f26]" role="alert">{msg}</p>}
    </fieldset>
  );
}

function Requests() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-requests"], queryFn: () => adminRequests(sb) });
  const rows = q.data ?? [];
  const look = useLookups(rows.map((r) => r.requester_id), rows.map((r) => r.establishment_id));
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const sel = rows.find((r) => r.id === open);
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); setNote(""); await qc.invalidateQueries({ queryKey: ["admin-partner-requests"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <section className={box} data-testid="admin-partner-requests">
        <h3 className="mb-2 font-display text-lg">Invitation requests</h3>
        <p className="mb-3 text-xs text-muted">An owner chose a K’s-managed listing with no owner (Flow 1 step 7) and has no invitation. Verify the person, then send the invite.</p>
        {q.isLoading && <p className="text-sm text-muted">Loading…</p>}
        {rows.length === 0 && !q.isLoading && <p className="text-sm text-muted">No requests.</p>}
        <ul className="divide-y divide-line/70">
          {rows.map((r) => (
            <li key={r.id}><button type="button" className={"w-full py-2.5 text-left text-sm " + (open === r.id ? "font-medium" : "")} onClick={() => { setOpen(r.id); setToken(null); setMsg(""); }} data-testid="admin-request-row">
              {look.name(r.establishment_id)} <span className="text-xs text-muted">· {r.full_name ?? look.email(r.requester_id)}{r.contact_phone ? ` · ${r.contact_phone}` : ""} · {r.role} · {when(r.created_at)}</span> <Badge tone={r.status === "new" ? "warn" : "outline"}>{r.status}</Badge>
            </button></li>
          ))}
        </ul>
      </section>
      {sel && (
        <section className={box + " space-y-3"} data-testid="admin-request-detail">
          <h3 className="font-display text-lg">Invitation request · {look.name(sel.establishment_id)}</h3>
          <dl className="grid grid-cols-[120px_1fr] gap-y-1 text-sm"><dt className="text-muted">Account</dt><dd>{look.email(sel.requester_id)} (email{` `}verified · the invite goes here)</dd><dt className="text-muted">Role</dt><dd>{sel.role}</dd><dt className="text-muted">Status</dt><dd>{sel.status}</dd></dl>
          <RequestContact r={sel} />
          {sel.status === "new" && <RequestChecklist key={sel.id + (sel.checks ?? []).join()} r={sel} />}
          {token ? <InviteLink token={token} onDone={() => setToken(null)} /> : sel.status === "new" && (
            <>
              <div><label className={label} htmlFor="ar-note">How you verified the owner (Admin only; required — also the decline reason shown to them)</label>
                <textarea id="ar-note" className={field + " h-20 py-2"} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Called the studio’s published number on 4 Dec; the person confirmed this email." /></div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={note.trim().length < 5} onClick={() => act(() => declineRequest(sb, sel.id, note))} data-testid="admin-request-decline">Decline with reason</Button>
                <Button className="ml-auto" disabled={note.trim().length < 5} data-testid="admin-request-invite"
                  onClick={() => act(async () => { const emails = await staffEmails(sb, [sel.requester_id]); const email = emails.get(sel.requester_id); if (!email) throw new Error("no email for this account");
                    setToken(await createInvitation(sb, { establishmentId: sel.establishment_id, email, note, role: sel.role as "owner" | "manager", requestId: sel.id })); })}>Verify and send invite</Button>
              </div>
            </>
          )}
          {msg && <p className="text-sm text-[#8a3f26]" role="alert">{msg}</p>}
        </section>
      )}
    </div>
  );
}

/**
 * S6-04 — "My business isn't listed" submissions. Admin calls the person back (same checks as D100), checks the
 * possible duplicates, and either links the submission to a listing — an existing one, or one added first in
 * Business Directory → Establishments with its own evidence (a submission is not evidence) — which creates the
 * owner's one-time invite link, or declines with a reason the person sees.
 */
function NewBusinesses() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-submissions"], queryFn: () => adminSubmissions(sb) });
  const rows = q.data ?? [];
  const look = useLookups(rows.map((r) => r.requester_id), rows.flatMap((r) => [...r.possible_duplicates, ...(r.establishment_id ? [r.establishment_id] : [])]));
  const [open, setOpen] = useState<string | null>(null);
  const [est, setEst] = useState("");
  const [note, setNote] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const sel = rows.find((r) => r.id === open);
  const pick = (r: BusinessSubmission) => { setOpen(r.id); setEst(r.possible_duplicates[0] ?? ""); setNote(""); setToken(null); setMsg(""); };
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); setNote(""); await qc.invalidateQueries({ queryKey: ["admin-partner-submissions"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <section className={box} data-testid="admin-partner-submissions">
        <h3 className="mb-2 font-display text-lg">New businesses</h3>
        <p className="mb-3 text-xs text-muted">Someone could not find their business and asked K’s to add it. Call them back, check it is not already listed, add the listing with its own evidence, then link it to send the owner’s invite.</p>
        {q.isLoading && <p className="text-sm text-muted">Loading…</p>}
        {rows.length === 0 && !q.isLoading && <p className="text-sm text-muted">No submissions.</p>}
        <ul className="divide-y divide-line/70">
          {rows.map((r) => (
            <li key={r.id}><button type="button" className={"w-full py-2.5 text-left text-sm " + (open === r.id ? "font-medium" : "")} onClick={() => pick(r)} data-testid="admin-submission-row">
              {r.business_name} <span className="text-xs text-muted">· {r.full_name} · {r.contact_phone} · {when(r.created_at)}</span>{" "}
              {r.possible_duplicates.length > 0 && <Badge tone="warn" data-testid="admin-submission-dup-badge">possible duplicate</Badge>} <Badge tone={r.status === "new" ? "warn" : "outline"}>{r.status}</Badge>
            </button></li>
          ))}
        </ul>
      </section>
      {sel && (
        <section className={box + " space-y-3"} data-testid="admin-submission-detail">
          <h3 className="font-display text-lg">New business · {sel.business_name}</h3>
          <dl className="grid grid-cols-[120px_1fr] gap-y-1 text-sm">
            <dt className="text-muted">Address</dt><dd>{sel.address}{sel.area ? ` · ${sel.area}` : ""}</dd>
            <dt className="text-muted">Experience</dt><dd>{sel.experience_id}</dd>
            {sel.maps_link && <><dt className="text-muted">Google Maps</dt><dd><a className="inline-flex items-center gap-1 underline" href={sel.maps_link} target="_blank" rel="noopener noreferrer nofollow">open <ExternalLink className="size-3" /></a></dd></>}
            {sel.business_phone && <><dt className="text-muted">Business phone</dt><dd>{sel.business_phone}</dd></>}
            <dt className="text-muted">Account</dt><dd>{look.email(sel.requester_id)} (email verified · the invite goes here)</dd>
            <dt className="text-muted">Role</dt><dd>{sel.role}</dd><dt className="text-muted">Status</dt><dd>{sel.status}{sel.establishment_id ? ` → ${look.name(sel.establishment_id)}` : ""}</dd>
          </dl>
          <div className="rounded-2xl bg-ivory-deep p-3 text-sm" data-testid="admin-submission-duplicates">
            <p className="font-medium">Possible duplicates (same name or address)</p>
            {sel.possible_duplicates.length === 0 ? <p className="text-muted">None found. Still search Establishments before adding.</p> : (
              <ul className="mt-1 space-y-1">{sel.possible_duplicates.map((id) => (
                <li key={id}><a className="underline" href={`/places/${id}/`} target="_blank" rel="noopener noreferrer">{look.name(id)}</a> <span className="text-xs text-muted">{id}</span></li>))}</ul>
            )}
          </div>
          <RequestContact r={sel} />
          {sel.status === "new" && <RequestChecklist key={sel.id + (sel.checks ?? []).join()} r={sel} kind="submission" />}
          {token ? <InviteLink token={token} onDone={() => setToken(null)} /> : sel.status === "new" && (
            <>
              <div><label className={label} htmlFor="ns-est">Listing id to link (a duplicate above, or the one you added in Business Directory → Establishments)</label>
                <input id="ns-est" className={field + " font-mono text-xs"} value={est} onChange={(e) => setEst(e.target.value.trim())} placeholder="e.g. com-tam-ba-ghien" data-testid="admin-submission-listing" /></div>
              <div><label className={label} htmlFor="ns-note">How you verified the owner (Admin only; required — also the decline reason shown to them)</label>
                <textarea id="ns-note" className={field + " h-20 py-2"} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Called the shop’s number on its sign on 2 Dec; the owner confirmed this email." data-testid="admin-submission-note" /></div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={note.trim().length < 5} onClick={() => act(() => declineSubmission(sb, sel.id, note))} data-testid="admin-submission-decline">Decline with reason</Button>
                <Button className="ml-auto" disabled={note.trim().length < 5 || !est} data-testid="admin-submission-link"
                  onClick={() => act(async () => setToken(await linkSubmission(sb, sel.id, est, note)))}>Link listing and send invite</Button>
              </div>
            </>
          )}
          {msg && <p className="text-sm text-[#8a3f26]" role="alert">{msg}</p>}
        </section>
      )}
    </div>
  );
}

function Invitations() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-invitations"], queryFn: () => adminInvitations(sb) });
  const rows = q.data ?? [];
  const look = useLookups([], rows.map((r) => r.establishment_id));
  const [est, setEst] = useState("");
  const [role, setRole] = useState<"owner" | "manager">("owner");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["admin-partner-invitations"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={box + " space-y-3"} data-testid="admin-invite-form">
        <h3 className="font-display text-lg">Invite partner</h3>
        <p className="text-xs text-muted">Access to this one listing only. It never includes Admin. Owners can also invite their own managers from the editor (D102).</p>
        {token ? <InviteLink token={token} onDone={() => { setToken(null); setEst(""); setEmail(""); setNote(""); }} /> : (
          <>
            <div><label className={label} htmlFor="ai-est">Listing id</label><input id="ai-est" className={field} value={est} onChange={(e) => setEst(e.target.value.trim())} placeholder="e.g. pho-hoa-pasteur" /></div>
            <div><label className={label} htmlFor="ai-role">Role</label>
              <select id="ai-role" className={field} value={role} onChange={(e) => setRole(e.target.value as "owner" | "manager")}><option value="owner">Owner (listing must have no owner)</option><option value="manager">Manager (edits and publishes; no transfer, no team)</option></select></div>
            <div><label className={label} htmlFor="ai-email">Email</label><input id="ai-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label className={label} htmlFor="ai-note">How you verified ownership (Admin only)</label><textarea id="ai-note" className={field + " h-20 py-2"} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <Button disabled={!est || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || note.trim().length < 5} onClick={() => act(async () => setToken(await createInvitation(sb, { establishmentId: est, email, note, role })))} data-testid="admin-create-invite">Create invite</Button>
          </>
        )}
        {msg && <p className="text-sm text-[#8a3f26]" role="alert">{msg}</p>}
      </section>
      <section className={box} data-testid="admin-invitations">
        <h3 className="mb-2 font-display text-lg">Invitations</h3>
        <ul className="divide-y divide-line/70 text-sm">
          {rows.map((r) => {
            const state = r.revoked_at ? "revoked" : r.accepted_at ? "accepted" : new Date(r.expires_at) < new Date() ? "expired" : "open";
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-2 py-2">
                <span className="min-w-0 flex-1">{look.name(r.establishment_id)} <span className="block text-xs text-muted">{r.email} · {r.transfer_id ? "transfer" : r.request_id ? "from request" : "direct"} · expires {when(r.expires_at)}</span></span>
                <Badge tone={state === "open" ? "warn" : state === "accepted" ? "forest" : "outline"}>{state}</Badge>
                {state === "open" && <Button size="sm" variant="ghost" onClick={() => act(() => revokeInvitation(sb, r.id))}>Revoke</Button>}
              </li>
            );
          })}
          {rows.length === 0 && <li className="py-2 text-muted">No invitations yet.</li>}
        </ul>
      </section>
    </div>
  );
}

function Owners() {
  const sb = getSupabase()!;
  const q = useQuery({ queryKey: ["admin-partner-access"], queryFn: () => adminAccess(sb) });
  const rows = q.data ?? [];
  const look = useLookups(rows.map((r) => r.user_id), rows.map((r) => r.establishment_id));
  return (
    <section className={box} data-testid="admin-partner-owners">
      <h3 className="mb-2 font-display text-lg">Branches with a partner</h3>
      <table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase tracking-wider text-muted"><th className="py-2">Business</th><th>Partner</th><th>Role</th><th>Since</th><th>How</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-line/70"><td className="py-2">{look.name(r.establishment_id)}</td><td>{look.email(r.user_id)}</td><td>{r.role}</td><td>{when(r.created_at)}</td><td>{r.source}</td></tr>)}</tbody></table>
      {rows.length === 0 && <p className="mt-2 text-sm text-muted">No partners yet.</p>}
    </section>
  );
}

function Updates() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-pubs"], queryFn: () => adminPublications(sb) });
  const rows = q.data ?? [];
  const look = useLookups([], rows.map((r) => r.establishment_id));
  const [reason, setReason] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["admin-partner-pubs"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <section className={box} data-testid="admin-partner-updates">
      <h3 className="font-display text-lg">Studio updates</h3>
      <p className="mb-3 text-xs text-muted">Owner updates publish directly. Spot-check them; remove one photo, remove one update (the previous version comes back) or hide the business page. Type the reason first — the owner is told why.</p>
      <ul className="space-y-3">
        {rows.map((p) => (
          <li key={p.establishment_id} className="rounded-xl border border-line/70 p-3 text-sm" data-testid="admin-update-row">
            <div className="flex flex-wrap items-center gap-2"><strong className="font-medium">{look.name(p.establishment_id)}</strong> <span className="text-xs text-muted">published {when(p.published_at)}</span>{p.hidden && <Badge tone="warn">hidden</Badge>}
              <a href={`/places/${p.establishment_id}/`} target="_blank" rel="noreferrer" className="ml-auto text-xs underline">View published page <ExternalLink className="inline size-3" /></a></div>
            <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-ivory-deep p-2 text-[11px]">{JSON.stringify(p.content, null, 2)}</pre>
            {/* D201 (PARTNER-15): take one photo off the page (and the draft) instead of the whole update; the owner is told why. */}
            {(p.content.photos ?? []).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2" data-testid="admin-update-photos">
                {(p.content.photos ?? []).map((ph, i) => (
                  <figure key={ph} className="w-28 text-[11px]" data-testid="admin-update-photo" data-photo={ph}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a partner upload in the public partner-media bucket */}
                    <img src={partnerPhotoUrl(sb, ph)} alt="" className="h-20 w-28 rounded-lg object-cover" loading="lazy" />
                    <figcaption className="mt-1 flex items-center justify-between gap-1">{i === 0 ? "Cover" : `Photo ${i + 1}`}
                      <button type="button" className="text-[#8a3f26] underline disabled:opacity-40" disabled={(reason[p.establishment_id] ?? "").trim().length < 5}
                        onClick={() => act(() => removePartnerPhoto(sb, p.establishment_id, ph, reason[p.establishment_id]))} data-testid="admin-remove-photo">Remove</button>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input className={field + " h-9 max-w-md flex-1"} placeholder="Reason (shown to the owner)" value={reason[p.establishment_id] ?? ""} onChange={(e) => setReason({ ...reason, [p.establishment_id]: e.target.value })} />
              <Button size="sm" variant="outline" disabled={(reason[p.establishment_id] ?? "").trim().length < 5} onClick={() => act(() => removeUpdate(sb, p.establishment_id, reason[p.establishment_id]))} data-testid="admin-remove-update">Remove this update</Button>
              {p.hidden ? <Button size="sm" variant="outline" onClick={() => act(() => setHidden(sb, p.establishment_id, false, reason[p.establishment_id] ?? ""))}>Unhide</Button>
                : <Button size="sm" variant="outline" disabled={(reason[p.establishment_id] ?? "").trim().length < 5} onClick={() => act(() => setHidden(sb, p.establishment_id, true, reason[p.establishment_id]))} data-testid="admin-hide-page">Hide business page</Button>}
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted">No partner updates yet.</li>}
      </ul>
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

function Transfers() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-transfers"], queryFn: () => adminTransfers(sb) });
  const rows = q.data ?? [];
  const look = useLookups(rows.map((r) => r.from_user), rows.map((r) => r.establishment_id));
  const [note, setNote] = useState<Record<string, string>>({});
  const [token, setToken] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["admin-partner-transfers"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <section className={box} data-testid="admin-partner-transfers">
      <h3 className="font-display text-lg">Ownership transfers</h3>
      <p className="mb-3 text-xs text-muted">The only account change that needs Admin. Verify the new owner, then send them an invitation; the current owner keeps access until it is accepted.</p>
      {token && <InviteLink token={token} onDone={() => setToken(null)} />}
      <ul className="space-y-3">
        {rows.map((t) => (
          <li key={t.id} className="rounded-xl border border-line/70 p-3 text-sm" data-testid="admin-transfer-row">
            <p><strong className="font-medium">{look.name(t.establishment_id)}</strong> · {look.email(t.from_user)} → {t.new_owner_email} <Badge tone={t.status === "pending" ? "warn" : "outline"}>{t.status}</Badge></p>
            {t.reason && <p className="text-xs text-muted">Reason: {t.reason}</p>}
            {t.status === "pending" && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input className={field + " h-9 max-w-md flex-1"} placeholder="How you verified (decline: reason shown to both owners)" value={note[t.id] ?? ""} onChange={(e) => setNote({ ...note, [t.id]: e.target.value })} />
                <Button size="sm" variant="outline" disabled={(note[t.id] ?? "").trim().length < 5} onClick={() => act(() => decideTransfer(sb, t.id, false, note[t.id]))}>Decline with reason</Button>
                <Button size="sm" disabled={(note[t.id] ?? "").trim().length < 5} onClick={() => act(async () => setToken(await decideTransfer(sb, t.id, true, note[t.id])))} data-testid="admin-transfer-approve">Verify new owner and send invite</Button>
              </div>
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted">No transfers.</li>}
      </ul>
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

function Disputes() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-partner-disputes"], queryFn: () => adminDisputes(sb) });
  const rows = q.data ?? [];
  const look = useLookups(rows.map((r) => r.claimant_id), rows.map((r) => r.establishment_id));
  const [reason, setReason] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const act = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["admin-partner-disputes"] }); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <section className={box} data-testid="admin-partner-disputes">
      <h3 className="font-display text-lg">Ownership disputes</h3>
      <p className="mb-3 text-xs text-muted">Someone says they own a listing that already has an owner (Flow 5). The current owner keeps access until you decide.</p>
      <ul className="space-y-3">
        {rows.map((d) => (
          <li key={d.id} className="rounded-xl border border-line/70 p-3 text-sm" data-testid="admin-dispute-row">
            <p><strong className="font-medium">{look.name(d.establishment_id)}</strong> · claimant {look.email(d.claimant_id)} ({d.role}) <Badge tone={d.status === "open" ? "warn" : "outline"}>{d.status}</Badge></p>
            <p className="mt-1 whitespace-pre-wrap rounded-lg bg-ivory-deep p-2 text-xs">{d.evidence}</p>
            {/* D201 (PARTNER-06): the claimant's files (private bucket; 10-minute links) */}
            <EvidenceFiles disputeId={d.id} editable={false} strings={{ title: "Evidence files", empty: "No files.", open: "Open" }} />
            {d.decision_reason && <p className="mt-1 text-xs text-muted">Decision: {d.decision_reason}</p>}
            {d.status === "open" && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input className={field + " h-9 max-w-md flex-1"} placeholder="Reason (shown to the claimant)" value={reason[d.id] ?? ""} onChange={(e) => setReason({ ...reason, [d.id]: e.target.value })} />
                {(["current-owner", "more-evidence", "claimant"] as const).map((o) => (
                  <Button key={o} size="sm" variant={o === "claimant" ? "primary" : "outline"} disabled={(reason[d.id] ?? "").trim().length < 5} onClick={() => act(() => decideDispute(sb, d.id, o, reason[d.id]))} data-testid={`admin-dispute-${o}`}>
                    {o === "claimant" ? "Give access to claimant" : o === "more-evidence" ? "Ask for more evidence" : "Current owner keeps it"}
                  </Button>
                ))}
              </div>
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted">No disputes.</li>}
      </ul>
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

export function PartnersAdmin({ enabled, tab }: { enabled: boolean; tab: PartnersTab }) {
  if (!enabled) return (
    <p className="rounded-2xl border border-line bg-paper p-3 text-sm text-muted" data-testid="admin-partners-local">
      Partners (invitations, owner access, studio updates, transfers, disputes) live in Supabase (migration 0020) and are shown here to signed-in staff.
    </p>
  );
  return (
    <div data-testid={`admin-partners-${tab}`}>
      {tab === "requests" && <Requests />}
      {tab === "new-business" && <NewBusinesses />}
      {tab === "invitations" && <Invitations />}
      {tab === "owners" && <Owners />}
      {tab === "updates" && <Updates />}
      {tab === "transfers" && <Transfers />}
      {tab === "disputes" && <Disputes />}
    </div>
  );
}
