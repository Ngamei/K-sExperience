"use client";
/**
 * Partner page editor (D99, layout D101) — reached from Settings → Your business. One private draft per branch, shown
 * in the public page's layout; Preview as customer, then Publish directly. Ownership transfer (owners) at the end.
 * The page-complete check mirrors partner_page_missing(); the database re-checks everything on publish.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Trash2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  cancelTransfer, dishNames, getDraft, getListing, searchDishes, getTeam, inviteManager, removeManager, revokeManagerInvite, getPublication, hasPublicPage, listingTransfers, myListings, publicPageHref, publish, requestTransfer, saveDraft, type Draft, type Publication,
} from "@/lib/partner/api";
import { changedFields, cleanContent, DAYS, NAIL_GROUPS, nameOrAddressChanged, OFFER_KINDS, pageMissing, PartnerContentSchema, PRICE_TYPES, type Day, type PartnerContent, type PartnerOffer } from "@/lib/partner/content";
import { fill } from "@/lib/i18n/partner-dict";
import { useT } from "@/lib/i18n/use-t";
import { BUSINESS_TYPE_DEFS } from "@/lib/business/profile";
import { DEFAULT_OFFER, editorBusinessType } from "@/lib/partner/business-type";
import { card, errorText, field, label, PartnerGate, PartnerShell, usePartnerStrings } from "./partner-common";
import { PilatesOffers, PilatesStudioSection } from "./pilates-editor";
import { QaSection } from "./qa-editor";
import { HeroPhotoEditor, PhotoGallery } from "./photo-gallery";
import { BranchTabs } from "./partner-bookings";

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
    <PartnerShell title={s.editTitle} back={{ href: "/settings/#your-business", label: s.settings }}>
      <PartnerGate next={`/partner/edit/?id=${encodeURIComponent(id)}`}>{(user) => <Editor id={id} userId={user.id} />}</PartnerGate>
    </PartnerShell>
  );
}

function Editor({ id, userId }: { id: string; userId: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [gen, setGen] = useState(0);
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb) });
  const listing = useQuery({ queryKey: ["partner-listing", id], queryFn: () => getListing(sb, id), enabled: Boolean(id) });
  const draft = useQuery({ queryKey: ["partner-draft", id], queryFn: () => getDraft(sb, id), enabled: Boolean(id) });
  const pub = useQuery({ queryKey: ["partner-pub", id], queryFn: () => getPublication(sb, id), enabled: Boolean(id) });
  const mine = listings.data?.find((l) => l.establishment_id === id);
  if (!id) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  if (listings.isLoading || listing.isLoading || draft.isLoading || pub.isLoading) return <p className="text-sm text-muted">…</p>;
  if (!mine || !listing.data) return <p className={card} role="alert" data-testid="partner-editor-denied">{s.errors.not_partner}</p>;
  const start: PartnerContent = draft.data?.content ?? pub.data?.content ?? {
    ...(listing.data.contact?.phone ? { phone: listing.data.contact.phone } : {}),
    ...(listing.data.contact?.website ? { website: listing.data.contact.website } : {}),
  };
  // Remount when a newer draft is loaded (e.g. "Load theirs"), so the form starts from it.
  // Remount only on an explicit reload ("Load theirs"), never on our own saves, so messages and focus survive.
  return <EditorForm key={`${id}:${gen}`} id={id} userId={userId} role={mine.role} listing={listing.data} published={pub.data ?? null}
    initial={start} draftAt={draft.data?.updated_at ?? null} onReload={async () => { await qc.refetchQueries({ queryKey: ["partner-draft", id] }); setGen((g) => g + 1); }} />;
}

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
const withFlag = (href: string, flag: string) => href + (href.includes("?") ? "&" : "?") + flag;
const small = "text-[11px] uppercase tracking-[0.08em] text-muted";


type ListingData = NonNullable<Awaited<ReturnType<typeof getListing>>>;
/**
 * D101: the editor uses the public page's own layout (header, facts, "From the business", hours) with every field
 * editable in place; business info and page content are one page and one draft per branch. Ownership sits at the end.
 */
function EditorForm({ id, userId, role, listing: base, published, initial, draftAt, onReload }: {
  id: string; userId: string; role: "owner" | "manager"; listing: ListingData; published: Publication | null; initial: PartnerContent; draftAt: string | null; onReload: () => void;
}) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const router = useRouter();
  const [c, setC] = useState<PartnerContent>(initial);
  const [hours, setHours] = useState<HoursText>(() => hoursToText(initial.hours ?? (base.opening_hours as PartnerContent["hours"]) ?? undefined));
  const [savedAt, setSavedAt] = useState<string | null>(draftAt);
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState<Draft | null>(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const parsedHours = textToHours(hours);
  const candidate: PartnerContent = useMemo(() => cleanContent({ ...c, hours: parsedHours === "invalid" ? c.hours : parsedHours }), [c, parsedHours]);
  const { locale } = useT();
  const btype = editorBusinessType(base.experiences, base.venue_type);
  const bdef = BUSINESS_TYPE_DEFS[btype];
  const serviceBiz = DEFAULT_OFFER[btype] === "service";
  const pilates = btype === "pilates";
  const baseListing = { address: base.address, hasHours: Boolean(base.opening_hours), sport: base.sport, nail: btype === "nail-salon", pilates: pilates && base.sport, phone: base.contact?.phone };
  const missing = pageMissing(candidate, baseListing);
  const changed = changedFields(published?.content ?? null, candidate);
  const valid = PartnerContentSchema.safeParse(candidate);
  const href = publicPageHref(id, base.experiences);
  const publicPage = hasPublicPage(base.experiences, id);

  const ok = !busy && valid.success && parsedHours !== "invalid";

  const set = <K extends keyof PartnerContent>(k: K, v: PartnerContent[K]) => { setDirty(true); setC((x) => ({ ...x, [k]: v })); };
  const setPhotos = (p: string[]) => set("photos", p.length ? p : undefined);
  const setOffer = (i: number, patch: Partial<PartnerOffer>) => set("offers", (c.offers ?? []).map((o, j) => (j === i ? { ...o, ...patch } : o)));
  /** One draft per branch: if another manager saved after we loaded, ask before overwriting (unless forced). */
  const store = async (force = false): Promise<boolean> => {
    if (!force) {
      const remote = await getDraft(sb, id);
      if (remote && remote.updated_at !== savedAt && remote.updated_by !== userId) { setConflict(remote); return false; }
    }
    await saveDraft(sb, id, candidate);
    const fresh = await getDraft(sb, id);
    setSavedAt(fresh?.updated_at ?? new Date().toISOString()); setDirty(false); setConflict(null);
    return true;
  };
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMsg(null);
    try { await fn(); } catch (e) { setMsg({ tone: "err", text: errorText(s, e) }); } finally { setBusy(false); }
  };
  const save = (force = false) => run(async () => { if (await store(force)) { setMsg({ tone: "ok", text: s.saved }); await qc.invalidateQueries({ queryKey: ["partner-listings"] }); } });
  const preview = () => run(async () => { if (await store()) router.push(withFlag(href, "preview=draft")); });
  const doPublish = () => run(async () => {
    if (!(await store())) return;
    await publish(sb, id);
    await qc.invalidateQueries();
    if (publicPage) router.push(withFlag(href, "published=1"));
    else setMsg({ tone: "ok", text: s.publishedNoPage });
  });
  const input = (k: "name" | "address" | "phone" | "website" | "booking_url", lbl: string, placeholder?: string, cls = "") => (
    <div className={cls}><label className={small} htmlFor={`pe-${k}`}>{lbl}</label>
      <input id={`pe-${k}`} className={field + " mt-1"} value={c[k] ?? ""} placeholder={placeholder} onChange={(e) => set(k, e.target.value)} data-testid={`pe-${k}`} /></div>
  );

  return (
    <div className="space-y-5 pb-48 lg:pb-28" data-testid="partner-editor-page">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-forest px-4 py-2.5 text-sm text-paper" data-testid="partner-edit-bar">
        <span>{fill(s.editing, { name: base.name })} · <span className="rounded-full bg-paper/20 px-2 py-0.5 text-xs" data-testid="partner-business-type" data-type={btype}>{bdef.label[locale]}</span> · {savedAt ? fill(s.draftLoaded, { time: hhmm(savedAt) }) : s.noDraftYet}</span>
        <span className="flex items-center gap-2">
          {published ? (published.hidden ? <Badge tone="warn">{s.hidden}</Badge> : <Badge tone="forest">{s.live}</Badge>) : <Badge tone="ochre">{s.notPublishedYet}</Badge>}
          <Button asChild size="sm" variant="outline" className="bg-paper text-forest"><Link href="/settings/#your-business">{s.close}</Link></Button>
        </span>
      </div>

      <BranchTabs id={id} active="page" bookings={pilates} />

      {conflict && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#fff1c2] p-3 text-sm text-[#5f4a0f]" role="alert" data-testid="partner-conflict">
          <span className="flex-1">{fill(s.conflict, { time: hhmm(conflict.updated_at) })}</span>
          <Button size="sm" variant="outline" onClick={onReload} data-testid="partner-load-theirs">{s.loadTheirs}</Button>
          <Button size="sm" onClick={() => save(true)} data-testid="partner-overwrite">{s.overwrite}</Button>
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="partner-editor">
        {/* D195: every business type — tap the banner to change the cover; the gallery below (Pilates: in Studio). */}
        <HeroPhotoEditor id={id} photos={c.photos ?? []} onChange={setPhotos} name={c.name || base.name} />
        <div>
          <label className={small} htmlFor="pe-name">{s.name}</label>
          <input id="pe-name" className={field + " mt-1 h-auto py-1.5 font-display text-2xl text-forest md:text-3xl"} value={c.name ?? ""} placeholder={base.name} onChange={(e) => set("name", e.target.value)} data-testid="pe-name" />
          <p className="mt-1 text-sm text-muted">{base.neighbourhood}</p>
        </div>
        <div className="grid gap-3 border-t border-line/70 pt-4 sm:grid-cols-2">
          {input("address", s.address, base.address)}
          {input("phone", s.phone)}
          {input("website", s.website, "https://")}
          {input("booking_url", s.booking, "https://")}
        </div>
        <details className="text-sm">
          <summary className="cursor-pointer text-forest">{s.adjustPin}</summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div><label className={small} htmlFor="pe-lat">{s.lat}</label><input id="pe-lat" className={field + " mt-1"} inputMode="decimal" value={c.lat ?? ""} onChange={(e) => set("lat", e.target.value === "" ? undefined : Number(e.target.value))} /></div>
            <div><label className={small} htmlFor="pe-lon">{s.lon}</label><input id="pe-lon" className={field + " mt-1"} inputMode="decimal" value={c.lon ?? ""} onChange={(e) => set("lon", e.target.value === "" ? undefined : Number(e.target.value))} /></div>
          </div>
          <p className="mt-1 text-xs text-muted">{s.pinHint}</p>
        </details>
        {!pilates && (
          <div className="border-t border-line/70 pt-4" data-testid="partner-photos-section">
            <PhotoGallery id={id} photos={c.photos ?? []} onChange={setPhotos}
              labels={{ title: s.photos.title, hint: s.photos.hint, add: s.photos.add, remove: s.photos.remove, uploading: s.photos.uploading }} />
          </div>
        )}
      </section>

      {pilates && <PilatesStudioSection id={id} c={c} set={set} />}

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_300px]">
        <section className="space-y-3 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="partner-offers">
          <p className={small}>{s.fromBusiness}</p>
          <div><label className={small} htmlFor="pe-description">{s.description}</label>
            <textarea id="pe-description" className={field + " mt-1 h-24 py-2"} value={c.description ?? ""} onChange={(e) => set("description", e.target.value)} data-testid="pe-description" /></div>
          <p className={small} data-testid="partner-offers-title">{bdef.offeringsTitle[locale]}</p>
          {pilates ? <PilatesOffers id={id} c={c} set={set} base={baseListing} /> : <>
          <ul className="space-y-3">
            {(c.offers ?? []).map((o, i) => (
              <OfferRow key={i} o={o} offers={c.offers ?? []} dishes={btype === "restaurant"} service={serviceBiz} nail={btype === "nail-salon"} sport={base.sport}
                onChange={(patch) => setOffer(i, patch)} onRemove={() => set("offers", (c.offers ?? []).filter((_, j) => j !== i))} />
            ))}
          </ul>
          <Button variant="outline" size="sm" onClick={() => set("offers", [...(c.offers ?? []), { kind: base.sport ? "trial" : DEFAULT_OFFER[btype], title: "" }])} data-testid="partner-add-offer"><Plus /> {s.addOffer}</Button>
          </>}
        </section>
        <aside className="space-y-4">
          <fieldset className="rounded-3xl border border-line/80 bg-paper p-4">
            <legend className="px-1 font-display text-lg text-forest">{s.hours}</legend>
            <p className="mb-2 text-xs text-muted">{s.hoursHint}</p>
            <div className="grid gap-1.5">
              {DAYS.map((d) => <label key={d} className="flex items-center gap-2 text-sm"><span className="w-8 text-muted">{DAY_LABEL[d]}</span>
                <input className={field + " h-9"} value={hours[d]} placeholder={s.closed} onChange={(e) => { setDirty(true); setHours((h) => ({ ...h, [d]: e.target.value })); }} data-testid={`pe-hours-${d}`} /></label>)}
            </div>
            {parsedHours === "invalid" && <p className="mt-1 text-xs text-[#8a3f26]" role="alert">{s.errors.invalid_content}</p>}
          </fieldset>
          {(serviceBiz || pilates) && (
            <fieldset className="rounded-3xl border border-line/80 bg-paper p-4" data-testid="partner-how-to-book">
              <legend className="px-1 font-display text-lg text-forest">{s.howToBook}</legend>
              <p className="mb-2 text-xs text-muted">{s.howToBookHint}</p>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(c.walk_in)} onChange={(e) => set("walk_in", e.target.checked || undefined)} data-testid="pe-walk-in" /> {s.walkIn}</label>
              <label className={small + " mt-3 block"} htmlFor="pe-zalo">{s.zalo}</label>
              <input id="pe-zalo" className={field + " mt-1"} value={c.zalo ?? ""} onChange={(e) => set("zalo", e.target.value)} placeholder="0901 234 567" data-testid="pe-zalo" />
              <p className="mt-2 text-xs text-muted">{s.phone} · {s.booking}: ↑</p>
            </fieldset>
          )}
          {missing.length > 0 && (
            <div className="rounded-2xl bg-[#fde8e4] p-3 text-sm text-[#7a2e1f]" data-testid="partner-missing">
              <p className="font-medium">{s.missingTitle}</p>
              <ul className="mt-1 list-disc pl-5">{missing.map((m) => <li key={m} data-missing={m}>{s.missing[m]}</li>)}</ul>
            </div>
          )}
        </aside>
      </div>

      {/* D191: Q&A — suggested questions for this business type + the owner's own; only answered ones go public. */}
      <QaSection btype={btype} c={c} set={set} />

      <section className={card} data-testid="partner-ownership">
        <h2 className="font-display text-xl text-forest">{s.ownership}</h2>
        <p className="mt-1 text-sm">{fill(s.youAre, { role: role === "owner" ? s.owner : s.manager })}</p>
        <TeamSection id={id} isOwner={role === "owner"} />
        {role === "owner" && <TransferSection id={id} />}
      </section>

      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-paper/95 px-4 pb-3 pt-3 backdrop-blur md:px-6 lg:bottom-0 lg:pb-[max(12px,env(safe-area-inset-bottom))]" data-testid="partner-preview">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1 text-xs">
            <p className={dirty ? "text-[#8a6420]" : "text-forest"} data-testid="partner-draft-status">{dirty ? s.unsavedChanges : savedAt ? "✓ " + fill(s.draftSavedAt, { time: hhmm(savedAt) }) : s.noDraftYet}</p>
            {changed.length ? <p className="truncate text-muted">{s.changed}: <span data-testid="partner-changed">{changed.map((k) => k === "photos" ? s.photos.title : s[k as keyof typeof s] && typeof s[k as keyof typeof s] === "string" ? (s[k as keyof typeof s] as string) : k).join(", ")}</span></p>
              : <p className="text-muted">{s.nothingChanged}</p>}
            {published && nameOrAddressChanged(published.content, candidate) && <p className="text-[#8a6420]" data-testid="partner-name-change-note">{s.nameChangedNote}</p>}
            {!valid.success && <p className="text-[#8a3f26]" role="alert" data-testid="partner-invalid">{s.errors.invalid_content}</p>}
            {msg && <p className={msg.tone === "ok" ? "text-forest" : "text-[#8a3f26]"} role={msg.tone === "err" ? "alert" : "status"} data-testid="partner-editor-msg">{msg.text}</p>}
          </div>
          <Button variant="outline" size="sm" onClick={() => save()} disabled={!ok} data-testid="partner-save">{s.saveDraft}</Button>
          <Button variant="outline" size="sm" onClick={preview} disabled={!ok || !publicPage} title={publicPage ? undefined : s.noPublicPage} data-testid="partner-preview-customer"><Eye /> {s.previewCustomer}</Button>
          <Button size="sm" onClick={doPublish} disabled={!ok || missing.length > 0} data-testid="partner-publish">{s.publish}</Button>
        </div>
      </div>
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
    <section className="mt-3 border-t border-line/70 pt-3" data-testid="partner-transfer">
      <h3 className="font-medium">{s.transferTitle}</h3>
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

/** D102: who manages this branch. Owners invite managers (one-time link, no K's review), remove them, cancel invites. */
function TeamSection({ id, isOwner }: { id: string; isOwner: boolean }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const team = useQuery({ queryKey: ["partner-team", id], queryFn: () => getTeam(sb, id) });
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<{ email: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const date = (iso: string) => new Date(iso).toLocaleDateString("vi-VN");
  const run = async (fn: () => Promise<unknown>) => { setMsg(""); try { await fn(); await qc.invalidateQueries({ queryKey: ["partner-team", id] }); } catch (e) { setMsg(errorText(s, e)); } };
  const invite = () => run(async () => {
    const tok = await inviteManager(sb, id, email);
    setLink({ email: email.trim().toLowerCase(), url: `${window.location.origin}/partner/invite/?token=${tok}` }); setEmail(""); setCopied(false);
  });
  return (
    <section className="mt-3 border-t border-line/70 pt-3" data-testid="partner-team">
      <h3 className="font-medium">{s.team}</h3>
      <p className="text-xs text-muted">{s.teamBody}</p>
      <ul className="mt-2 divide-y divide-line/60 text-sm">
        {team.data?.members.map((m) => (
          <li key={m.user_id} className="flex flex-wrap items-center gap-2 py-2" data-testid="partner-team-member" data-role={m.role}>
            <span className="min-w-0 flex-1 truncate">{m.email}{m.is_me ? ` (${s.you})` : ""}</span>
            <Badge tone={m.role === "owner" ? "forest" : "outline"}>{m.role === "owner" ? s.owner : s.manager}</Badge>
            {isOwner && m.role === "manager" && (confirm === m.user_id
              ? <span className="flex items-center gap-2 text-xs"><span>{fill(s.confirmRemove, { email: m.email })}</span>
                  <Button size="sm" onClick={() => run(async () => { await removeManager(sb, id, m.user_id); setConfirm(null); })} data-testid="partner-team-remove-yes">{s.removeMember}</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>{s.cancel}</Button></span>
              : <Button size="sm" variant="ghost" onClick={() => setConfirm(m.user_id)} data-testid="partner-team-remove">{s.removeMember}</Button>)}
          </li>
        ))}
        {team.data?.invites.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-2 py-2 text-muted" data-testid="partner-team-invite">
            <span className="min-w-0 flex-1 truncate">{i.email}</span>
            <span className="text-xs">{fill(s.pendingInvite, { date: date(i.expires_at) })}</span>
            {isOwner && <Button size="sm" variant="ghost" onClick={() => run(() => revokeManagerInvite(sb, i.id))} data-testid="partner-team-cancel-invite">{s.cancelInvite}</Button>}
          </li>
        ))}
      </ul>
      {isOwner && (link ? (
        <div className="mt-2 space-y-2 rounded-2xl bg-ivory-deep p-3 text-sm" data-testid="partner-team-link">
          <p className="font-medium">{fill(s.inviteLinkTitle, { email: link.email })}</p>
          <input readOnly className={field + " font-mono text-xs"} value={link.url} onFocus={(e) => e.target.select()} data-testid="partner-team-link-url" />
          <p className="text-xs text-muted">{fill(s.inviteLinkBody, { email: link.email })}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={async () => { await navigator.clipboard?.writeText(link.url).catch(() => {}); setCopied(true); }}>{copied ? s.copied : s.copyLink}</Button>
            <Button size="sm" variant="outline" onClick={() => setLink(null)}>{s.done}</Button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1"><label className={label} htmlFor="pt-manager">{s.managerEmail}</label>
            <input id="pt-manager" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} data-testid="partner-team-email" /></div>
          <Button variant="outline" disabled={!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())} onClick={invite} data-testid="partner-team-invite-btn">{s.createInviteLink}</Button>
        </div>
      ))}
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

const num = (v: string) => (v === "" ? undefined : Math.round(Number(v.replace(/\D/g, ""))));

/**
 * One menu item. D108: restaurants link a dish to K's catalogue (search) with their own variant, or keep it as the
 * shop's own dish. D107: service businesses add group, duration, price type (fixed / from / range / per nail) and
 * add-ons attached to a main service. Pilates keeps schedule + booking link per class.
 */
function OfferRow({ o, offers, dishes, service, nail, sport, onChange, onRemove }: {
  o: PartnerOffer; offers: PartnerOffer[]; dishes: boolean; service: boolean; nail: boolean; sport: boolean;
  onChange: (patch: Partial<PartnerOffer>) => void; onRemove: () => void;
}) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const [q, setQ] = useState("");
  const hits = useQuery({ queryKey: ["dish-search", q], queryFn: () => searchDishes(sb, q), enabled: dishes && q.trim().length >= 2 });
  const linked = useQuery({ queryKey: ["dish-names", o.catalogue_id], queryFn: () => dishNames(sb, [o.catalogue_id!]), enabled: Boolean(o.catalogue_id) });
  const mains = offers.filter((x) => x !== o && x.kind === "service" && !x.addon_of && x.title.trim().length >= 2).map((x) => x.title);
  return (
    <li className="grid gap-2 rounded-2xl border border-line/70 p-3 sm:grid-cols-6" data-testid="partner-offer" data-kind={o.kind}>
      <select aria-label={s.kind} className={field + " sm:col-span-2"} value={o.kind} onChange={(e) => onChange({ kind: e.target.value as PartnerOffer["kind"] })}>
        {OFFER_KINDS.map((k) => <option key={k} value={k}>{s.kinds[k]}</option>)}
      </select>
      <input aria-label={s.title} placeholder={s.title} className={field + " sm:col-span-4"} value={o.title} onChange={(e) => onChange({ title: e.target.value })} />

      {dishes && o.kind === "dish" && (
        <div className="space-y-2 sm:col-span-6" data-testid="partner-dish-link">
          {o.catalogue_id ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-forest" data-testid="partner-dish-linked" data-id={o.catalogue_id}>{fill(s.linkedTo, { name: linked.data?.get(o.catalogue_id) ?? o.catalogue_id })}</span>
              <button type="button" className="text-xs underline" onClick={() => onChange({ catalogue_id: undefined, variant: undefined })}>{s.unlink}</button>
              <input aria-label={s.variant} placeholder={s.variant} className={field + " h-9 max-w-56"} value={o.variant ?? ""} onChange={(e) => onChange({ variant: e.target.value || undefined })} data-testid="partner-dish-variant" />
            </div>
          ) : (
            <div className="relative">
              <input aria-label={s.findDish} placeholder={s.findDish} className={field} value={q} onChange={(e) => setQ(e.target.value)} data-testid="partner-dish-search" />
              <p className="mt-1 text-xs text-muted">{s.findDishHint} · {s.ownDish}</p>
              {hits.data && hits.data.length > 0 && (
                <ul className="mt-1 divide-y divide-line/60 rounded-xl border border-line/70 bg-paper text-sm">
                  {hits.data.map((d) => (
                    <li key={d.id}><button type="button" className="w-full px-3 py-2 text-left hover:bg-ivory-deep" data-testid="partner-dish-hit"
                      onClick={() => { onChange({ catalogue_id: d.id, title: o.title.trim() ? o.title : d.name_vi }); setQ(""); }}>
                      {d.name_vi} <span className="text-xs text-muted">· {d.name_en}</span></button></li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {service && o.kind === "service" && (
        <>
          <input aria-label={s.group} placeholder={s.group} list={nail ? "nail-groups" : undefined} className={field + " sm:col-span-2"} value={o.group ?? ""} onChange={(e) => onChange({ group: e.target.value || undefined })} data-testid="partner-offer-group" />
          {nail && <datalist id="nail-groups">{NAIL_GROUPS.map((g) => <option key={g} value={g} />)}</datalist>}
          <input aria-label={s.duration} placeholder={s.duration} inputMode="numeric" className={field + " sm:col-span-2"} value={o.duration_min ?? ""} onChange={(e) => onChange({ duration_min: num(e.target.value) })} data-testid="partner-offer-duration" />
          <select aria-label={s.addonOf} className={field + " sm:col-span-2"} value={o.addon_of ?? ""} onChange={(e) => onChange({ addon_of: e.target.value || undefined })} data-testid="partner-offer-addon">
            <option value="">{s.mainService}</option>
            {mains.map((m) => <option key={m} value={m}>{s.addonOf}: {m}</option>)}
          </select>
          <select aria-label={s.priceType} className={field + " sm:col-span-2"} value={o.price_type ?? "fixed"} onChange={(e) => onChange({ price_type: e.target.value === "fixed" ? undefined : (e.target.value as PartnerOffer["price_type"]), price_max_vnd: e.target.value === "range" ? o.price_max_vnd : undefined })} data-testid="partner-offer-price-type">
            {PRICE_TYPES.map((t) => <option key={t} value={t}>{s.priceTypes[t]}</option>)}
          </select>
        </>
      )}

      <input aria-label={s.price} placeholder={s.price} inputMode="numeric" className={field + " sm:col-span-2"} value={o.price_vnd ?? ""} onChange={(e) => onChange({ price_vnd: num(e.target.value) })} />
      {o.price_type === "range" && <input aria-label={s.priceMax} placeholder={s.priceMax} inputMode="numeric" className={field + " sm:col-span-2"} value={o.price_max_vnd ?? ""} onChange={(e) => onChange({ price_max_vnd: num(e.target.value) })} data-testid="partner-offer-price-max" />}
      {!service && <input aria-label={s.unit} placeholder={s.unit} className={field + " sm:col-span-2"} value={o.unit ?? ""} onChange={(e) => onChange({ unit: e.target.value || undefined })} />}
      {sport && <>
        <input aria-label={s.schedule} placeholder={s.schedule} className={field + " sm:col-span-2"} value={o.schedule ?? ""} onChange={(e) => onChange({ schedule: e.target.value || undefined })} />
        <input aria-label={s.booking} placeholder="https://" className={field + " sm:col-span-2"} value={o.booking_url ?? ""} onChange={(e) => onChange({ booking_url: e.target.value || undefined })} />
      </>}
      <Button variant="ghost" size="sm" className="sm:col-span-6 sm:justify-self-end" onClick={onRemove} aria-label={s.removeOffer}><Trash2 /> {s.removeOffer}</Button>
    </li>
  );
}
