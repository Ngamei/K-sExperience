"use client";
/**
 * Partner page editor (D99) — Flow 2 steps 3–9 and Flow 4 steps 1–14 (boards P12, P5, P7, F1, C1, P6) plus the
 * ownership transfer account action (P8). Owners edit a private draft, preview what changed and publish directly.
 * The page-complete check mirrors partner_page_missing(); the database re-checks everything on publish.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  cancelTransfer, getDraft, getListing, getPublication, listingTransfers, myListings, publicPageHref, publish, requestTransfer, saveDraft, type Publication,
} from "@/lib/partner/api";
import { changedFields, cleanContent, DAYS, nameOrAddressChanged, OFFER_KINDS, pageMissing, PartnerContentSchema, type Day, type PartnerContent, type PartnerOffer } from "@/lib/partner/content";
import { card, errorText, field, label, PartnerGate, PartnerShell, usePartnerStrings } from "./partner-common";

const DAY_LABEL: Record<Day, string> = { mon: "T2", tue: "T3", wed: "T4", thu: "T5", fri: "T6", sat: "T7", sun: "CN" };
type HoursText = Record<Day, string>;
const hoursToText = (h?: PartnerContent["hours"]): HoursText =>
  Object.fromEntries(DAYS.map((d) => [d, (h?.[d] ?? []).map((r) => r.join("–")).join(", ")])) as HoursText;
function textToHours(t: HoursText): PartnerContent["hours"] | "invalid" | undefined {
  if (DAYS.every((d) => !t[d].trim())) return undefined;
  const out = {} as NonNullable<PartnerContent["hours"]>;
  for (const d of DAYS) {
    const parts = t[d].split(",").map((x) => x.trim()).filter(Boolean);
    const ranges: [string, string][] = [];
    for (const p of parts) {
      const m = p.match(/^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})$/);
      if (!m) return "invalid";
      ranges.push([`${m[1].padStart(2, "0")}:${m[2]}`, `${m[3].padStart(2, "0")}:${m[4]}`]);
    }
    out[d] = ranges;
  }
  return out;
}

export function PartnerEditor() {
  const s = usePartnerStrings();
  const id = useSearchParams().get("id") ?? "";
  return (
    <PartnerShell title={s.editTitle} back={{ href: "/partner/", label: s.dashboard }}>
      <PartnerGate next={`/partner/edit/?id=${encodeURIComponent(id)}`}>{(user) => <Editor id={id} userId={user.id} />}</PartnerGate>
    </PartnerShell>
  );
}

function Editor({ id, userId }: { id: string; userId: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb) });
  const listing = useQuery({ queryKey: ["partner-listing", id], queryFn: () => getListing(sb, id), enabled: Boolean(id) });
  const draft = useQuery({ queryKey: ["partner-draft", id], queryFn: () => getDraft(sb, id), enabled: Boolean(id) });
  const pub = useQuery({ queryKey: ["partner-pub", id], queryFn: () => getPublication(sb, id), enabled: Boolean(id) });
  const mine = listings.data?.find((l) => l.establishment_id === id);
  if (!id) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  if (listings.isLoading || listing.isLoading || draft.isLoading || pub.isLoading) return <p className="text-sm text-muted">…</p>;
  if (!mine || !listing.data) return <p className={card} role="alert" data-testid="partner-editor-denied">{s.errors.not_partner}</p>;
  const start: PartnerContent = draft.data ?? pub.data?.content ?? {
    ...(listing.data.contact?.phone ? { phone: listing.data.contact.phone } : {}),
    ...(listing.data.contact?.website ? { website: listing.data.contact.website } : {}),
  };
  return <EditorForm key={id} id={id} role={mine.role} listing={listing.data} published={pub.data ?? null} initial={start} />;
}

type ListingData = NonNullable<Awaited<ReturnType<typeof getListing>>>;
function EditorForm({ id, role, listing: base, published, initial }: { id: string; role: "owner" | "manager"; listing: ListingData; published: Publication | null; initial: PartnerContent }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [c, setC] = useState<PartnerContent>(initial);
  const [hours, setHours] = useState<HoursText>(() => hoursToText(initial.hours ?? (base.opening_hours as PartnerContent["hours"]) ?? undefined));
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const parsedHours = textToHours(hours);
  const candidate: PartnerContent = useMemo(() => cleanContent({ ...c, hours: parsedHours === "invalid" ? c.hours : parsedHours }), [c, parsedHours]);
  const missing = pageMissing(candidate, { address: base.address, hasHours: Boolean(base.opening_hours), sport: base.sport });
  const changed = changedFields(published?.content ?? null, candidate);
  const valid = PartnerContentSchema.safeParse(candidate);

  const set = <K extends keyof PartnerContent>(k: K, v: PartnerContent[K]) => setC((x) => ({ ...x, [k]: v }));
  const setOffer = (i: number, patch: Partial<PartnerOffer>) => set("offers", (c.offers ?? []).map((o, j) => (j === i ? { ...o, ...patch } : o)));
  const run = async (fn: () => Promise<string>) => {
    setBusy(true); setMsg(null);
    try { const ok = await fn(); setMsg({ tone: "ok", text: ok }); await qc.invalidateQueries(); } catch (e) { setMsg({ tone: "err", text: errorText(s, e) }); } finally { setBusy(false); }
  };
  const save = () => run(async () => { await saveDraft(sb, id, candidate); return s.saved; });
  const doPublish = () => run(async () => { await saveDraft(sb, id, candidate); await publish(sb, id); return s.published; });
  const text = (k: "name" | "address" | "phone" | "website" | "booking_url" | "description", lbl: string, placeholder?: string) => (
    <div><label className={label} htmlFor={`pe-${k}`}>{lbl}</label>
      {k === "description"
        ? <textarea id={`pe-${k}`} className={field + " h-24 py-2"} value={c[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
        : <input id={`pe-${k}`} className={field} value={c[k] ?? ""} placeholder={placeholder} onChange={(e) => set(k, e.target.value)} data-testid={`pe-${k}`} />}
    </div>
  );

  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{base.name}</p>
          {published ? (published.hidden ? <Badge tone="warn">{s.hidden}</Badge> : <Badge tone="forest">{s.live}</Badge>) : <Badge tone="ochre">{s.draft}</Badge>}
          <Button asChild size="sm" variant="outline" className="ml-auto"><Link href={publicPageHref(id, base.experiences)}><ExternalLink /> {s.viewPage}</Link></Button>
        </div>
        <p className="mt-1 text-sm text-muted">{s.editBody}</p>
      </section>

      <section className={card + " grid gap-4 md:grid-cols-2"} data-testid="partner-editor">
        {text("name", s.name, base.name)}
        {text("address", s.address, base.address)}
        <div><label className={label} htmlFor="pe-lat">{s.lat}</label><input id="pe-lat" className={field} inputMode="decimal" value={c.lat ?? ""} onChange={(e) => set("lat", e.target.value === "" ? undefined : Number(e.target.value))} /></div>
        <div><label className={label} htmlFor="pe-lon">{s.lon}</label><input id="pe-lon" className={field} inputMode="decimal" value={c.lon ?? ""} onChange={(e) => set("lon", e.target.value === "" ? undefined : Number(e.target.value))} />
          <p className="mt-1 text-xs text-muted">{s.pinHint}</p></div>
        {text("phone", s.phone)}
        {text("website", s.website, "https://")}
        {text("booking_url", s.booking, "https://")}
        <div className="md:col-span-2">{text("description", s.description)}</div>
        <fieldset className="md:col-span-2">
          <legend className={label}>{s.hours}</legend>
          <p className="mb-2 text-xs text-muted">{s.hoursHint}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {DAYS.map((d) => <label key={d} className="flex items-center gap-2 text-sm"><span className="w-8 text-muted">{DAY_LABEL[d]}</span>
              <input className={field} value={hours[d]} placeholder={s.closed} onChange={(e) => setHours((h) => ({ ...h, [d]: e.target.value }))} data-testid={`pe-hours-${d}`} /></label>)}
          </div>
          {parsedHours === "invalid" && <p className="mt-1 text-xs text-[#8a3f26]" role="alert">{s.errors.invalid_content}</p>}
        </fieldset>
        <fieldset className="md:col-span-2" data-testid="partner-offers">
          <legend className={label}>{s.offers}</legend>
          <ul className="space-y-3">
            {(c.offers ?? []).map((o, i) => (
              <li key={i} className="grid gap-2 rounded-2xl border border-line/70 p-3 sm:grid-cols-6" data-testid="partner-offer">
                <select aria-label={s.kind} className={field + " sm:col-span-1"} value={o.kind} onChange={(e) => setOffer(i, { kind: e.target.value as PartnerOffer["kind"] })}>
                  {OFFER_KINDS.map((k) => <option key={k} value={k}>{s.kinds[k]}</option>)}
                </select>
                <input aria-label={s.title} placeholder={s.title} className={field + " sm:col-span-3"} value={o.title} onChange={(e) => setOffer(i, { title: e.target.value })} />
                <input aria-label={s.price} placeholder={s.price} inputMode="numeric" className={field + " sm:col-span-2"} value={o.price_vnd ?? ""} onChange={(e) => setOffer(i, { price_vnd: e.target.value === "" ? undefined : Math.round(Number(e.target.value.replace(/\D/g, ""))) })} />
                <input aria-label={s.schedule} placeholder={s.schedule} className={field + " sm:col-span-3"} value={o.schedule ?? ""} onChange={(e) => setOffer(i, { schedule: e.target.value || undefined })} />
                <input aria-label={s.booking} placeholder="https://" className={field + " sm:col-span-2"} value={o.booking_url ?? ""} onChange={(e) => setOffer(i, { booking_url: e.target.value || undefined })} />
                <Button variant="ghost" size="sm" onClick={() => set("offers", (c.offers ?? []).filter((_, j) => j !== i))} aria-label={s.removeOffer}><Trash2 /></Button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => set("offers", [...(c.offers ?? []), { kind: base.sport ? "trial" : "dish", title: "" }])} data-testid="partner-add-offer"><Plus /> {s.addOffer}</Button>
        </fieldset>
      </section>

      <section className={card} data-testid="partner-preview">
        <h2 className="font-display text-xl">{s.preview}</h2>
        {changed.length ? <p className="mt-1 text-sm">{s.changed}: <span data-testid="partner-changed">{changed.map((k) => s[k as keyof typeof s] && typeof s[k as keyof typeof s] === "string" ? (s[k as keyof typeof s] as string) : k).join(", ")}</span></p> : <p className="mt-1 text-sm text-muted">{s.nothingChanged}</p>}
        {published && nameOrAddressChanged(published.content, candidate) && <p className="mt-2 text-xs text-[#8a6420]" data-testid="partner-name-change-note">{s.nameChangedNote}</p>}
        {missing.length > 0 && (
          <div className="mt-3 rounded-2xl bg-[#fde8e4] p-3 text-sm text-[#7a2e1f]" data-testid="partner-missing">
            <p className="font-medium">{s.missingTitle}</p>
            <ul className="mt-1 list-disc pl-5">{missing.map((m) => <li key={m} data-missing={m}>{s.missing[m]}</li>)}</ul>
          </div>
        )}
        {!valid.success && <p className="mt-2 text-sm text-[#8a3f26]" role="alert" data-testid="partner-invalid">{s.errors.invalid_content}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={save} disabled={busy || !valid.success || parsedHours === "invalid"} data-testid="partner-save">{s.saveDraft}</Button>
          <Button onClick={doPublish} disabled={busy || !valid.success || parsedHours === "invalid" || missing.length > 0} data-testid="partner-publish">{s.publish}</Button>
        </div>
        {msg && <p className={"mt-2 text-sm " + (msg.tone === "ok" ? "text-forest" : "text-[#8a3f26]")} role={msg.tone === "err" ? "alert" : "status"} data-testid="partner-editor-msg">{msg.text}</p>}
      </section>

      {role === "owner" && <TransferSection id={id} />}
    </div>
  );
}

function TransferSection({ id }: { id: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const transfers = useQuery({ queryKey: ["partner-transfers", id], queryFn: () => listingTransfers(sb, id) });
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const open = transfers.data?.find((t) => t.status === "pending" || t.status === "invited");
  const last = transfers.data?.[0];
  const run = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["partner-transfers", id] }); } catch (e) { setMsg(errorText(s, e)); } };
  return (
    <section className={card} data-testid="partner-transfer">
      <h2 className="font-display text-xl">{s.transferTitle}</h2>
      <p className="mt-1 text-sm text-muted">{s.transferBody}</p>
      {open ? (
        <div className="mt-3 text-sm" data-testid="partner-transfer-open" data-status={open.status}>
          <Badge tone="ochre">{open.status === "pending" ? s.transferPending : s.transferInvited}</Badge> <span className="ml-1">{open.new_owner_email}</span>
          {open.status === "pending" && <Button size="sm" variant="ghost" className="ml-2" onClick={() => run(() => cancelTransfer(sb, open.id))}>{s.cancel}</Button>}
        </div>
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {last?.status === "declined" && <p className="md:col-span-2 rounded-2xl bg-[#fde8e4] p-3 text-sm text-[#7a2e1f]" data-testid="partner-transfer-declined">{s.transferDeclined}: {last.decision_reason}</p>}
          <div><label className={label} htmlFor="pt-email">{s.newOwnerEmail}</label><input id="pt-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className={label} htmlFor="pt-reason">{s.reason}</label><input id="pt-reason" className={field} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <div className="md:col-span-2"><Button variant="outline" disabled={!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)} onClick={() => run(() => requestTransfer(sb, id, email, reason))} data-testid="partner-send-transfer">{s.sendTransfer}</Button></div>
        </div>
      )}
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}
