"use client";
/**
 * Partner Portal pages (D99): dashboard (P11), find/claim a business (P2), request an invitation (Flow 1 step 11),
 * ownership dispute (P14, Flow 5) and accepting an invitation (P1). Static-export friendly: ids come from ?id= / ?token=.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCircle2, ExternalLink, Pencil, Search } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/i18n/partner-dict";
import {
  acceptInvitation, addDisputeEvidence, getListing, listingHasOwner, markNotificationRead, myDisputes, myListings, myNotifications,
  myRequests, openDispute, peekInvitation, publicPageHref, requestInvitation, searchListings, type InvitationRequest, type RequestDetails,
} from "@/lib/partner/api";
import { card, errorText, field, label, PartnerGate, PartnerShell, Terms, usePartnerStrings } from "./partner-common";

const date = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("vi-VN") : "—");

// ------------------------------------------------------------------ dashboard (P11)
export function PartnerDashboard() {
  const s = usePartnerStrings();
  return (
    <PartnerShell title={s.welcome}>
      <PartnerGate next="/partner/">{(user) => <Dashboard userId={user.id} />}</PartnerGate>
    </PartnerShell>
  );
}

function Dashboard({ userId }: { userId: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb) });
  const notes = useQuery({ queryKey: ["partner-notes", userId], queryFn: () => myNotifications(sb) });
  const requests = useQuery({ queryKey: ["partner-requests", userId], queryFn: () => myRequests(sb, userId) });
  const disputes = useQuery({ queryKey: ["partner-disputes", userId], queryFn: () => myDisputes(sb, userId) });
  const read = async (id: string) => { await markNotificationRead(sb, id); qc.invalidateQueries({ queryKey: ["partner-notes"] }); };
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
      <section className={card} data-testid="partner-listings">
        <h2 className="font-display text-2xl text-forest">{s.myBusinesses}</h2>
        {listings.data?.length === 0 && <p className="mt-2 text-sm text-muted">{s.noBusinesses}</p>}
        <ul className="mt-3 space-y-3">
          {listings.data?.map((l) => (
            <li key={l.establishment_id} className="rounded-2xl border border-line/70 p-4" data-testid="partner-listing" data-id={l.establishment_id}>
              <p className="font-medium">{l.name}</p>
              <p className="text-xs text-muted">{l.address}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {l.hidden ? <Badge tone="warn">{s.hidden}</Badge> : l.published_at ? <Badge tone="forest" data-testid="listing-live">{s.live}</Badge> : <Badge tone="ochre">{s.draft}</Badge>}
                {l.published_at && <span className="text-xs text-muted">{fill(s.lastPublished, { date: date(l.published_at) })}</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button asChild size="sm"><Link href={`/partner/edit/?id=${l.establishment_id}`} data-testid="partner-edit-link"><Pencil /> {s.editPage}</Link></Button>
                <Button asChild size="sm" variant="outline"><Link href={publicPageHref(l.establishment_id, l.experiences)}><ExternalLink /> {s.viewPage}</Link></Button>
              </div>
            </li>
          ))}
        </ul>
        <Button asChild variant="outline" className="mt-4"><Link href="/partner/join/" data-testid="partner-find-business"><Search /> {s.findBusiness}</Link></Button>
      </section>
      <aside className="space-y-4">
        <section className={card} data-testid="partner-notifications">
          <h2 className="flex items-center gap-2 font-display text-lg"><Bell className="size-4" /> {s.notifications}</h2>
          {notes.data?.length === 0 && <p className="mt-1 text-sm text-muted">{s.noNotifications}</p>}
          <ul className="mt-2 space-y-2 text-sm">
            {notes.data?.map((n) => (
              <li key={n.id} className={n.read_at ? "text-muted" : ""} data-testid="partner-notification" data-kind={n.kind}>
                <p className="font-medium">{s.note_kinds[n.kind] ?? n.kind}</p>
                {typeof n.payload?.reason === "string" && n.payload.reason && <p className="text-xs">{s.reasonLabel}: {n.payload.reason}</p>}
                <p className="text-[11px] text-muted">{date(n.created_at)} {!n.read_at && <button className="ml-2 underline" onClick={() => read(n.id)}>✓</button>}</p>
              </li>
            ))}
          </ul>
        </section>
        {(requests.data?.length ?? 0) > 0 && (
          <section className={card} data-testid="partner-requests">
            <h2 className="font-display text-lg">{s.requests}</h2>
            <ul className="mt-2 space-y-1.5 text-sm">{requests.data!.map((r) => <li key={r.id}>{r.establishment_id} · <Badge tone={r.status === "declined" ? "warn" : "outline"}>{r.status}</Badge>{r.decline_reason && <span className="block text-xs text-muted">{r.decline_reason}</span>}</li>)}</ul>
          </section>
        )}
        {(disputes.data?.length ?? 0) > 0 && (
          <section className={card} data-testid="partner-disputes">
            <h2 className="font-display text-lg">{s.disputes}</h2>
            <ul className="mt-2 space-y-2 text-sm">{disputes.data!.map((d) => <li key={d.id}>{d.establishment_id} · <Badge tone="outline">{d.status}</Badge>{d.decision_reason && <span className="block text-xs text-muted">{d.decision_reason}</span>}
              {d.status === "more-evidence" && <Link className="block text-xs underline" href={`/partner/join/?id=${d.establishment_id}`}>{s.addEvidence}</Link>}</li>)}</ul>
          </section>
        )}
        <section className={card + " border-dashed bg-transparent"} data-testid="partner-ks-card">
          <h2 className="font-display text-lg">{s.ksPartnerTitle}</h2>
          <p className="mt-1 text-sm text-muted">{s.ksPartnerBody}</p>
        </section>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ find / claim (P2, P14)
export function PartnerJoin() {
  const s = usePartnerStrings();
  const id = useSearchParams().get("id");
  return (
    <PartnerShell title={id ? s.findBusiness : s.joinTitle} back={{ href: "/partner/", label: s.dashboard }}>
      <PartnerGate next={id ? `/partner/join/?id=${encodeURIComponent(id)}` : "/partner/join/"}>{(user) => id ? <Claim id={id} userId={user.id} email={user.email ?? ""} /> : <Find />}</PartnerGate>
    </PartnerShell>
  );
}

function Find() {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const [q, setQ] = useState("");
  const results = useQuery({ queryKey: ["partner-search", q], queryFn: () => searchListings(sb, q), enabled: q.trim().length >= 2 });
  const [notListed, setNotListed] = useState(false);
  return (
    <section className={card} data-testid="partner-find">
      <label className={label} htmlFor="pq">{s.searchLabel}</label>
      <input id="pq" className={field} value={q} onChange={(e) => setQ(e.target.value)} placeholder="UFiTU, Phở Hòa…" data-testid="partner-search" />
      <p className="mt-1 text-xs text-muted">{s.searchHint}</p>
      <ul className="mt-3 space-y-2">
        {results.data?.map((r) => (
          <li key={r.id}><Link href={`/partner/join/?id=${r.id}`} className="block rounded-2xl border border-line/70 p-3 hover:border-forest" data-testid="partner-search-result">
            <span className="font-medium">{r.name}</span><span className="block text-xs text-muted">{r.address} · {r.neighbourhood}</span></Link></li>
        ))}
        {results.data?.length === 0 && <li className="text-sm text-muted">{s.noResults}</li>}
      </ul>
      <button className="mt-4 text-sm underline" onClick={() => setNotListed(true)} data-testid="partner-not-listed">{s.notListed}</button>
      {notListed && <p className="mt-2 rounded-2xl bg-ivory-deep p-3 text-sm" data-testid="partner-not-listed-note">{s.notListedBody}</p>}
    </section>
  );
}

function Claim({ id, userId, email }: { id: string; userId: string; email: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const listing = useQuery({ queryKey: ["partner-listing", id], queryFn: () => getListing(sb, id) });
  const owned = useQuery({ queryKey: ["partner-has-owner", id], queryFn: () => listingHasOwner(sb, id) });
  const disputes = useQuery({ queryKey: ["partner-disputes", userId], queryFn: () => myDisputes(sb, userId) });
  const requests = useQuery({ queryKey: ["partner-requests", userId], queryFn: () => myRequests(sb, userId) });
  const [role, setRole] = useState<"owner" | "manager">("owner");
  const [editing, setEditing] = useState(false);
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const open = useMemo(() => disputes.data?.find((d) => d.establishment_id === id && (d.status === "open" || d.status === "more-evidence")), [disputes.data, id]);
  const pending = requests.data?.find((r) => r.establishment_id === id && r.status === "new");
  if (listing.isLoading || owned.isLoading) return <p className="text-sm text-muted">…</p>;
  if (!listing.data || listing.data.is_sample) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setMsg("");
    try { await fn(); await qc.invalidateQueries(); } catch (e) { setMsg(errorText(s, e)); } finally { setBusy(false); }
  };
  const head = (
    <div className="mb-3"><p className="font-medium">{listing.data.name}</p><p className="text-xs text-muted">{listing.data.address} · {listing.data.neighbourhood}</p></div>
  );
  if (owned.data) {
    if (open?.status === "open") return <section className={card} data-testid="partner-dispute-sent">{head}<h2 className="font-display text-xl text-forest">{s.disputeSent}</h2><p className="mt-1 text-sm text-muted">{s.disputeSentBody}</p></section>;
    return (
      <section className={card} data-testid="partner-dispute">
        {head}
        <h2 className="font-display text-xl text-forest">{open ? s.moreEvidenceTitle : s.hasOwnerTitle}</h2>
        <p className="mt-1 text-sm text-muted">{open?.decision_reason ?? s.hasOwnerBody}</p>
        {!open && <div className="mt-4"><label className={label} htmlFor="pd-role">{s.role}</label>
          <select id="pd-role" className={field + " max-w-xs"} value={role} onChange={(e) => setRole(e.target.value as "owner" | "manager")}><option value="owner">{s.owner}</option><option value="manager">{s.manager}</option></select></div>}
        <div className="mt-3"><label className={label} htmlFor="pd-ev">{s.evidence}</label>
          <textarea id="pd-ev" className={field + " h-28 py-2"} value={evidence} onChange={(e) => setEvidence(e.target.value)} data-testid="partner-evidence" />
          <p className="mt-1 text-xs text-muted">{s.evidenceHint}</p></div>
        <Button className="mt-4" disabled={busy || evidence.trim().length < 10} data-testid="partner-send-dispute"
          onClick={() => run(() => open ? addDisputeEvidence(sb, open.id, evidence) : openDispute(sb, id, role, evidence))}>{open ? s.addEvidence : s.sendForReview}</Button>
        {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
      </section>
    );
  }
  const sent = () => { setEditing(false); };
  if (pending && pending.contact_phone && !editing) return (
    <section className={card} data-testid="partner-request-sent">{head}<h2 className="font-display text-xl text-forest"><CheckCircle2 className="mr-1 inline size-5" />{s.requestSent}</h2><p className="mt-1 text-sm text-muted">{s.requestSentBody}</p>
      <p className="mt-2 text-sm" data-testid="partner-request-contact">{pending.full_name} · {pending.contact_phone}{pending.contact_email ? ` · ${pending.contact_email}` : ""}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setEditing(true)} data-testid="partner-request-edit">{s.editDetails}</Button></section>
  );
  return (
    <section className={card} data-testid="partner-claim">
      {head}
      <h2 className="font-display text-xl text-forest">{pending ? s.addDetailsTitle : fill(s.claimTitle, { name: listing.data.name })}</h2>
      <RequestForm key={pending?.id ?? "new"} initial={pending ?? null} email={email} onSubmit={(r, d) => run(async () => { await requestInvitation(sb, id, r, d); sent(); })} busy={busy} />
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

const PHONE_RE = /^\+?[0-9][0-9 .()-]{7,19}$/;
const MST_RE = /^[0-9]{10}(-[0-9]{3})?$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** D100 request form: name + phone required, everything else optional. K's calls or emails back to verify. */
function RequestForm({ initial, email, onSubmit, busy }: { initial: InvitationRequest | null; email: string; busy: boolean; onSubmit: (role: "owner" | "manager", d: RequestDetails) => void }) {
  const s = usePartnerStrings();
  const [role, setRole] = useState<"owner" | "manager">(initial?.role === "manager" ? "manager" : "owner");
  const [d, setD] = useState<RequestDetails>({
    full_name: initial?.full_name ?? "", contact_phone: initial?.contact_phone ?? "", contact_email: initial?.contact_email ?? email,
    call_time: initial?.call_time ?? "", mst: initial?.mst ?? "", licence_name: initial?.licence_name ?? "", shop_link: initial?.shop_link ?? "", note: initial?.note ?? "",
  });
  const [terms, setTerms] = useState(Boolean(initial));
  const set = (k: keyof RequestDetails) => (e: { target: { value: string } }) => setD((x) => ({ ...x, [k]: e.target.value }));
  const ce = (d.contact_email ?? "").trim().toLowerCase();
  const mst = (d.mst ?? "").replace(/\s/g, "");
  const link = (d.shop_link ?? "").trim();
  const ok = d.full_name.trim().length >= 2 && PHONE_RE.test(d.contact_phone.trim()) && (!ce || EMAIL_RE.test(ce)) && (!mst || MST_RE.test(mst)) && (!link || /^https?:\/\//.test(link));
  const input = (k: keyof RequestDetails, labelText: string, opts: { type?: string; hint?: string; required?: boolean; inputMode?: "tel" | "numeric" | "email" | "url"; placeholder?: string } = {}) => (
    <div><label className={label} htmlFor={`pr-${k}`}>{labelText}{opts.required ? " *" : ""}</label>
      <input id={`pr-${k}`} className={field} type={opts.type ?? "text"} inputMode={opts.inputMode} value={d[k] ?? ""} onChange={set(k)} placeholder={opts.placeholder} required={opts.required} data-testid={`pr-${k}`} />
      {opts.hint && <p className="mt-1 text-xs text-muted">{opts.hint}</p>}</div>
  );
  return (
    <form className="mt-3 space-y-4" data-testid="partner-request-form" onSubmit={(e) => { e.preventDefault(); if (ok && terms) onSubmit(role, { ...d, mst, contact_email: ce, shop_link: link }); }}>
      <p className="text-sm text-muted">{initial && !initial.contact_phone ? s.addDetailsBody : s.requestForm}</p>
      <fieldset className="space-y-3"><legend className="mb-1 font-medium">{s.aboutYou}</legend>
        {input("full_name", s.fullName, { required: true })}
        <div><label className={label} htmlFor="pc-role">{s.role} *</label>
          <select id="pc-role" className={field + " max-w-xs"} value={role} onChange={(e) => setRole(e.target.value as "owner" | "manager")}><option value="owner">{s.owner}</option><option value="manager">{s.manager}</option></select></div>
        {input("contact_phone", s.contactPhone, { required: true, type: "tel", inputMode: "tel", placeholder: "0901 234 567" })}
        {input("contact_email", s.contactEmail, { type: "email", inputMode: "email" })}
        <p className="text-xs text-muted" data-testid="partner-request-email-note">{ce && ce !== email.toLowerCase() ? fill(s.otherEmailWarn, { email }) : fill(s.accountEmailNote, { email })}</p>
        {input("call_time", s.callTime, { hint: s.callTimeHint })}
      </fieldset>
      <fieldset className="space-y-3"><legend className="mb-1 font-medium">{s.aboutBusiness}</legend>
        {input("mst", s.mst, { inputMode: "numeric", hint: s.mstHint })}
        {input("licence_name", s.licenceName)}
        {input("shop_link", s.shopLink, { type: "url", inputMode: "url", hint: s.shopLinkHint, placeholder: "https://" })}
        <div><label className={label} htmlFor="pr-note">{s.requestNote}</label>
          <textarea id="pr-note" className={field + " h-20 py-2"} value={d.note ?? ""} onChange={set("note")} maxLength={1000} data-testid="pr-note" /></div>
      </fieldset>
      {!initial && <Terms checked={terms} onChange={setTerms} />}
      <Button type="submit" disabled={busy || !terms || !ok} data-testid="partner-request-invite">{initial ? s.saveDetails : s.requestInvite}</Button>
    </form>
  );
}
// ------------------------------------------------------------------ invitation (P1)
export function PartnerInvite() {
  const s = usePartnerStrings();
  const token = useSearchParams().get("token") ?? "";
  return (
    <PartnerShell title={s.inviteTitle}>
      <PartnerGate next={`/partner/invite/?token=${encodeURIComponent(token)}`}>{() => <Invite token={token} />}</PartnerGate>
    </PartnerShell>
  );
}

function Invite({ token }: { token: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const inv = useQuery({ queryKey: ["partner-invite", token], queryFn: () => peekInvitation(sb, token), enabled: Boolean(token) });
  const [terms, setTerms] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  if (!token) return <p className={card} role="alert" data-testid="partner-invite-invalid">{s.inviteInvalid}</p>;
  if (done) return (
    <section className={card} data-testid="partner-invite-accepted">
      <h2 className="font-display text-2xl text-forest"><CheckCircle2 className="mr-1 inline size-5" /> {inv.data?.establishment_name}</h2>
      <div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link href={`/partner/edit/?id=${done}`}>{s.editPage}</Link></Button><Button asChild variant="outline"><Link href="/partner/">{s.dashboard}</Link></Button></div>
    </section>
  );
  if (inv.isLoading) return <p className="text-sm text-muted">…</p>;
  const i = inv.data;
  if (!i || i.status !== "valid") {
    const text = !i || i.status === "invalid" ? s.inviteInvalid : i.status === "revoked" ? s.inviteRevoked : i.status === "used" ? s.inviteUsed : s.inviteExpired;
    return <p className={card} role="alert" data-testid="partner-invite-invalid" data-status={i?.status}>{text}</p>;
  }
  const accept = async () => {
    setMsg("");
    try { const est = await acceptInvitation(sb, token); setDone(est); await qc.invalidateQueries(); } catch (e) { setMsg(errorText(s, e)); }
  };
  return (
    <section className={card} data-testid="partner-invite">
      <h2 className="font-display text-2xl text-forest">{i.establishment_name}</h2>
      <p className="mt-1 text-sm text-muted">{fill(s.inviteFor, { email: i.email_hint ?? "", date: date(i.expires_at) })}</p>
      {!i.email_matches && <p className="mt-3 rounded-2xl bg-[#fde8e4] p-3 text-sm text-[#7a2e1f]" data-testid="partner-invite-wrong-email">{s.inviteWrongEmail}</p>}
      <div className="mt-4"><Terms checked={terms} onChange={setTerms} /></div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={accept} disabled={!terms || !i.email_matches} data-testid="partner-accept">{s.accept}</Button>
        <Button asChild variant="ghost"><Link href="/">{s.notMe}</Link></Button>
      </div>
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}
