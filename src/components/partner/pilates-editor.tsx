"use client";
/**
 * D184 · Pilates studios in the Partner Portal editor (mockups O3c / Flow 8, PO "Build" 02/12/2026):
 *   • Studio facts as dropdowns (preset lists + the owner's own "Khác" values), what to bring, up to 6 photos, video links.
 *   • "+ Add" menu with three types only (trial / class / package). One row open at a time; closed rows show a summary.
 *   • Trial / class: format (+ max people), equipment, length, price, a weekly timetable picked on a week calendar
 *     ("tue-18:00" slots) or "by appointment", optional photo. Package: sessions, validity, the class it covers, price.
 * The per-row checks are offerMissing(), the same rule the database applies at publish (partner_page_missing, 0030 / 0037).
 */
import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { uploadPartnerPhoto } from "@/lib/partner/api";
import { DAYS, offerMissing, PILATES_EQUIPMENT, PILATES_FORMATS, STUDIO_FACT_OPTIONS, VIDEO_URL_RE, type BaseListing, type Day, type PartnerContent, type PartnerOffer, type StudioFactList } from "@/lib/partner/content";
import { fill } from "@/lib/i18n/partner-dict";
import { cn } from "@/lib/utils";
import { errorText, field, usePartnerStrings } from "./partner-common";
import { PartnerPhoto } from "./partner-photo";

const small = "text-[11px] uppercase tracking-[0.08em] text-muted";
const DAY_SHORT: Record<Day, string> = { mon: "T2", tue: "T3", wed: "T4", thu: "T5", fri: "T6", sat: "T7", sun: "CN" };
const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 06:00 … 21:00
const ROW = 36; // px per hour on the week calendar
const pad = (n: number) => String(n).padStart(2, "0");
const num = (v: string) => (v.replace(/\D/g, "") === "" ? undefined : Math.round(Number(v.replace(/\D/g, ""))));
const vnd = (n: number) => n.toLocaleString("vi-VN");

type Set = <K extends keyof PartnerContent>(k: K, v: PartnerContent[K]) => void;

/** "tue-18:00" → [day index, minutes after midnight]. */
const parseSlot = (s: string): [number, number] => { const [d, t] = s.split("-"); const [h, m] = t.split(":").map(Number); return [DAYS.indexOf(d as Day), h * 60 + m]; };
const sortSlots = (slots: string[]) => [...slots].sort((a, b) => { const [da, ta] = parseSlot(a); const [db, tb] = parseSlot(b); return da - db || ta - tb; });
/** Weekly times as text: "T3, T5 18:00 · T7 09:00". */
export function slotsText(slots: string[] | undefined): string {
  if (!slots?.length) return "";
  const byTime = new Map<string, string[]>();
  for (const s of sortSlots(slots)) { const [d, t] = s.split("-"); byTime.set(t, [...(byTime.get(t) ?? []), DAY_SHORT[d as Day]]); }
  return [...byTime].map(([t, ds]) => `${ds.join(", ")} ${t}`).join(" · ");
}

// ---------------------------------------------------------------------------------------------------------------
// Studio facts, photos, videos
// ---------------------------------------------------------------------------------------------------------------

/** Multi-select dropdown with the owner's own values ("Khác"). Selected values show as tags on the button. */
function MultiPick({ id, label, options, value, onChange }: { id: string; label: string; options: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  const s = usePartnerStrings().pilates;
  const [open, setOpen] = useState(false);
  const [other, setOther] = useState("");
  const custom = value.filter((v) => !options.includes(v));
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const addOther = () => { const v = other.trim().slice(0, 40); if (v && !value.includes(v)) onChange([...value, v]); setOther(""); };
  return (
    <div className="min-w-0" data-testid={`pilates-pick-${id}`}>
      <p className={small} id={`pp-${id}`}>{label}</p>
      <button type="button" className={cn(field, "mt-1 flex h-auto min-h-11 items-center justify-between gap-2 py-1.5 text-left", open && "ring-2 ring-forest/30")} aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`pp-${id}`} onClick={() => setOpen((o) => !o)} data-testid={`pilates-pick-${id}-button`}>
        <span className="flex flex-wrap gap-1">{value.length ? value.map((v) => <span key={v} className="rounded-full bg-sage-soft px-2 py-0.5 text-xs font-medium text-forest" data-testid="pilates-pick-tag">{v}</span>) : <span className="text-muted">{s.choose}</span>}</span>
        {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
      </button>
      {open && (
        <ul className="mt-1 space-y-0.5 rounded-xl border border-line bg-paper p-1.5 shadow-sm" role="listbox" aria-multiselectable="true" aria-labelledby={`pp-${id}`}>
          {[...options, ...custom].map((o) => {
            const on = value.includes(o);
            return (
              <li key={o} role="none">
                <button type="button" role="option" aria-selected={on} onClick={() => toggle(o)} className={cn("flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-ivory", on && "bg-ivory font-medium text-forest")} data-testid="pilates-pick-option">
                  <span className={cn("inline-flex size-[18px] items-center justify-center rounded-[5px] border text-[11px]", on ? "border-forest bg-forest text-paper" : "border-forest/40")} aria-hidden>{on ? "✓" : ""}</span>{o}
                </button>
              </li>
            );
          })}
          <li role="none" className="flex gap-1.5 px-1 pt-1">
            <input className={field + " h-9"} value={other} placeholder={s.other} aria-label={s.other} maxLength={40} onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOther(); } }} data-testid={`pilates-pick-${id}-other`} />
            <Button type="button" size="sm" variant="outline" onClick={addOther} disabled={!other.trim()} data-testid={`pilates-pick-${id}-add`}>{s.addOther}</Button>
          </li>
        </ul>
      )}
    </div>
  );
}

export function PilatesStudioSection({ id, c, set }: { id: string; c: PartnerContent; set: Set }) {
  const ps = usePartnerStrings();
  const s = ps.pilates;
  const st = c.studio ?? {};
  const setStudio = (patch: NonNullable<PartnerContent["studio"]>) => set("studio", { ...st, ...patch });
  const list = (k: StudioFactList) => (st[k] ?? []) as string[];
  const facts: { k: StudioFactList; label: string }[] = [{ k: "languages", label: s.languages }, { k: "equipment", label: s.equipment }, { k: "audience", label: s.audience }, { k: "amenities", label: s.amenities }];
  return (
    <section className="space-y-4 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="pilates-studio">
      <div>
        <h2 className="font-display text-xl text-forest">{s.studio}</h2>
        <p className="mt-0.5 text-xs text-muted">{s.studioHint}</p>
      </div>
      <div className="grid items-start gap-3 sm:grid-cols-2">
        {facts.map((f) => <MultiPick key={f.k} id={f.k} label={f.label} options={STUDIO_FACT_OPTIONS[f.k]} value={list(f.k)} onChange={(v) => setStudio({ [f.k]: v.length ? v : undefined })} />)}
      </div>
      <div><label className={small} htmlFor="pe-bring">{s.bring}</label>
        <input id="pe-bring" className={field + " mt-1"} value={st.bring ?? ""} maxLength={200} onChange={(e) => setStudio({ bring: e.target.value || undefined })} data-testid="pe-bring" /></div>
      <PhotoGallery id={id} photos={c.photos ?? []} onChange={(p) => set("photos", p.length ? p : undefined)} />
      <VideoLinks videos={c.videos ?? []} onChange={(v) => set("videos", v.length ? v : undefined)} />
      <p className="sr-only">{ps.fromBusiness}</p>
    </section>
  );
}

function useUpload(id: string) {
  const ps = usePartnerStrings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (file: File | undefined): Promise<string | null> => {
    if (!file) return null;
    setBusy(true); setErr("");
    try { return await uploadPartnerPhoto(getSupabase()!, id, file); } catch (e) { setErr(errorText(ps, e)); return null; } finally { setBusy(false); }
  };
  return { busy, err, upload };
}

function PhotoGallery({ id, photos, onChange }: { id: string; photos: string[]; onChange: (p: string[]) => void }) {
  const s = usePartnerStrings().pilates;
  const input = useRef<HTMLInputElement>(null);
  const { busy, err, upload } = useUpload(id);
  return (
    <div data-testid="pilates-photos">
      <p className={small}>{s.photos} · {photos.length} / 6</p>
      <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((p, i) => (
          <div key={p} className="relative" data-testid="pilates-photo">
            <PartnerPhoto path={p} alt={`${s.photos} ${i + 1}`} className="h-24 w-full" fallbackLabel={`${s.photos} ${i + 1}`} />
            <button type="button" className="absolute right-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-full bg-paper/95 shadow" aria-label={`${s.removePhoto} ${i + 1}`} onClick={() => onChange(photos.filter((x) => x !== p))} data-testid="pilates-photo-remove"><X className="size-4" /></button>
          </div>
        ))}
        {photos.length < 6 && (
          <button type="button" className="flex h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-forest/30 text-sm text-forest disabled:opacity-60" onClick={() => input.current?.click()} disabled={busy} data-testid="pilates-photo-add">
            <ImagePlus className="size-5" aria-hidden />{busy ? s.uploading : s.addPhoto}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden data-testid="pilates-photo-input"
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; const p = await upload(f); if (p) onChange([...photos, p].slice(0, 6)); }} />
      <p className="mt-1 text-xs text-muted">{s.photosHint}</p>
      {err && <p className="mt-1 text-xs text-[#8a3f26]" role="alert" data-testid="pilates-photo-error">{err}</p>}
    </div>
  );
}

function VideoLinks({ videos, onChange }: { videos: NonNullable<PartnerContent["videos"]>; onChange: (v: NonNullable<PartnerContent["videos"]>) => void }) {
  const s = usePartnerStrings().pilates;
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const ok = VIDEO_URL_RE.test(url.trim()) && url.trim().length <= 500;
  const add = () => { if (!ok) return; onChange([...videos, { url: url.trim(), ...(title.trim() ? { title: title.trim().slice(0, 80) } : {}) }]); setUrl(""); setTitle(""); };
  return (
    <div data-testid="pilates-videos">
      <p className={small}>{s.videos} · {videos.length} / 6</p>
      {videos.length > 0 && (
        <ul className="mt-1 divide-y divide-line/60 rounded-xl border border-line/70 text-sm">
          {videos.map((v, i) => (
            <li key={`${v.url}-${i}`} className="flex items-center gap-2 px-3 py-2" data-testid="pilates-video">
              <span className="min-w-0 flex-1 truncate">{v.title ? <strong className="font-medium">{v.title} · </strong> : null}<span className="text-muted">{v.url}</span></span>
              <Button type="button" size="sm" variant="ghost" aria-label={`${s.removeVideo} ${i + 1}`} onClick={() => onChange(videos.filter((_, j) => j !== i))}><Trash2 /></Button>
            </li>
          ))}
        </ul>
      )}
      {videos.length < 6 && (
        <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
          <input className={field} value={url} placeholder="https://www.youtube.com/…" aria-label={s.videoUrl} onChange={(e) => setUrl(e.target.value)} data-testid="pilates-video-url" />
          <input className={field} value={title} placeholder={s.videoTitle} aria-label={s.videoTitle} maxLength={80} onChange={(e) => setTitle(e.target.value)} data-testid="pilates-video-title" />
          <Button type="button" variant="outline" onClick={add} disabled={!ok} data-testid="pilates-video-add"><Plus /> {s.addVideo}</Button>
        </div>
      )}
      <p className="mt-1 text-xs text-muted">{s.videosHint}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Trial / class / package
// ---------------------------------------------------------------------------------------------------------------

const KIND_STYLE: Record<string, string> = { trial: "border-[#e7b8a8]", class: "border-line/80", package: "border-[#e2c891]" };
const BADGE: Record<string, string> = { trial: "bg-[#f6e3dc] text-[#7a2e1f]", class: "bg-forest/10 text-forest", package: "bg-[#f3e6c6] text-[#6b4a10]" };

export function PilatesOffers({ id, c, set, base }: { id: string; c: PartnerContent; set: Set; base: BaseListing }) {
  const ps = usePartnerStrings();
  const s = ps.pilates;
  const offers = c.offers ?? [];
  const [open, setOpen] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const update = (i: number, patch: Partial<PartnerOffer>) => set("offers", offers.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  const remove = (i: number) => { set("offers", offers.filter((_, j) => j !== i)); setOpen(null); };
  const add = (kind: "trial" | "class" | "package") => {
    const title = kind === "trial" ? s.newTrial : kind === "class" ? s.newClass : s.newPackage;
    const o: PartnerOffer = kind === "package" ? { kind, title, sessions: 10, valid_months: 3 } : { kind, title, duration_min: 50, unit: kind === "trial" ? "người" : "buổi", ks_booking: true }; // D198: new classes book on K's by default
    const next = kind === "trial" ? [o, ...offers] : [...offers, o];
    set("offers", next); setOpen(kind === "trial" ? 0 : next.length - 1); setMenu(false);
  };
  const classTitles = offers.filter((o) => o.kind === "class").map((o) => o.title).filter(Boolean);
  const types = [
    { k: "trial" as const, name: s.addTrial, desc: s.addTrialDesc },
    { k: "class" as const, name: s.addClass, desc: s.addClassDesc },
    { k: "package" as const, name: s.addPackage, desc: s.addPackageDesc },
  ];
  return (
    <div className="space-y-3" data-testid="pilates-offers">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex-1" />
        <Button type="button" size="sm" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} data-testid="pilates-add"><Plus /> {s.add} {menu ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}</Button>
        {menu && (
          <ul className="basis-full sm:ml-auto sm:basis-80" role="menu" aria-label={s.add}>
            <li role="none" className="space-y-0.5 rounded-2xl border border-line bg-paper p-1.5 shadow-sm">
              {types.map((t) => (
                <button key={t.k} type="button" role="menuitem" className="flex w-full flex-col items-start rounded-xl px-3 py-2 text-left text-sm hover:bg-ivory" onClick={() => add(t.k)} data-testid={`pilates-add-${t.k}`}>
                  <strong className="font-medium">{t.name}</strong><span className="text-xs text-muted">{t.desc}</span>
                </button>
              ))}
            </li>
          </ul>
        )}
      </div>
      <ul className="space-y-3">
        {offers.map((o, i) => {
          const miss = offerMissing(o, c, base);
          const isOpen = open === i;
          const isPack = o.kind === "package";
          const known = ["trial", "class", "package"].includes(o.kind);
          return (
            <li key={i} className={cn("space-y-3 rounded-2xl border bg-paper p-3 md:p-4", KIND_STYLE[o.kind] ?? "border-line/80", miss.length > 0 && "border-2 border-[#b3412a] bg-[#fff8f5]")} data-testid="pilates-offer" data-kind={o.kind} data-open={isOpen}>
              <div className="flex flex-wrap items-center gap-2">
                {isOpen ? <input className={field + " min-w-[200px] flex-1 font-medium"} value={o.title} aria-label={ps.title} maxLength={120} onChange={(e) => update(i, { title: e.target.value })} data-testid="pilates-offer-title" />
                  : <strong className="min-w-0 flex-1 truncate font-medium">{o.title || "—"}</strong>}
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", BADGE[o.kind] ?? "bg-ivory text-muted")}>{ps.kinds[o.kind]}</span>
                <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} data-testid="pilates-offer-toggle">{isOpen ? s.collapse : s.open}</Button>
                <Button type="button" size="sm" variant="ghost" className="text-[#9a3a24]" onClick={() => remove(i)} aria-label={`${s.remove} ${o.title}`} data-testid="pilates-offer-remove"><Trash2 /></Button>
              </div>
              {!isOpen && <p className="-mt-1 text-[13px] text-muted" data-testid="pilates-offer-summary">{summary(o, s)}</p>}
              {miss.map((m) => <p key={m} className="text-[12.5px] font-medium text-[#9a3a24]" role="alert" data-testid="pilates-offer-missing" data-missing={m}>! {s.rowMissing[m === "offer_booking" && isPack ? "offer_booking_package" : m] ?? ps.missing[m]}</p>)}
              {isOpen && known && !isPack && <ClassFields id={id} o={o} i={i} offers={offers} studioEquipment={c.studio?.equipment} update={update} />}
              {isOpen && isPack && <PackageFields o={o} i={i} classTitles={classTitles} update={update} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function summary(o: PartnerOffer, s: ReturnType<typeof usePartnerStrings>["pilates"]): string {
  const price = o.price_vnd === undefined ? s.priceUnpublished : o.price_vnd === 0 ? s.free : `${vnd(o.price_vnd)}₫${o.unit ? ` / ${o.unit}` : ""}`;
  if (o.kind === "package") {
    const per = o.sessions && o.price_vnd ? ` · ${fill(s.perSessionApprox, { price: vnd(Math.round(o.price_vnd / o.sessions)) })}` : "";
    return [o.sessions ? `${o.sessions} buổi` : s.unlimited, o.valid_months ? fill(s.months, { n: String(o.valid_months) }) : null, price + per, o.covers].filter(Boolean).join(" · ");
  }
  return [o.format || s.formatMissingShort, o.max_people ? `${o.format === "1 kèm 1" ? "" : "≤ "}${o.max_people}` : null, o.equipment, o.duration_min ? fill(s.minutes, { n: String(o.duration_min) }) : null, price,
    o.by_appointment ? s.byAppointment : slotsText(o.slots) || o.schedule || s.noTimes].filter(Boolean).join(" · ");
}

function ClassFields({ id, o, i, offers, studioEquipment, update }: { id: string; o: PartnerOffer; i: number; offers: PartnerOffer[]; studioEquipment?: string[]; update: (i: number, p: Partial<PartnerOffer>) => void }) {
  const s = usePartnerStrings().pilates;
  const presetFormat = !o.format || (PILATES_FORMATS as readonly string[]).includes(o.format);
  const [otherFormat, setOtherFormat] = useState(!presetFormat);
  const equipmentOpts = [...new Set([...(studioEquipment?.length ? studioEquipment : PILATES_EQUIPMENT), ...(o.equipment ? [o.equipment] : [])])];
  const lengths = [...new Set([45, 50, 55, 60, 75, 90, ...(o.duration_min ? [o.duration_min] : [])])].sort((a, b) => a - b);
  const photo = useRef<HTMLInputElement>(null);
  const { busy, err, upload } = useUpload(id);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="sm:col-span-1 lg:col-span-1"><label className={small} htmlFor={`po-fmt-${i}`}>{s.format}</label>
          <select id={`po-fmt-${i}`} className={field + " mt-1"} value={otherFormat ? "__other" : o.format ?? ""} aria-invalid={!o.format}
            onChange={(e) => { const v = e.target.value; if (v === "__other") { setOtherFormat(true); update(i, { format: undefined }); } else { setOtherFormat(false); update(i, { format: v || undefined }); } }} data-testid="pilates-offer-format">
            <option value="">{s.formatChoose}</option>
            {PILATES_FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
            <option value="__other">{s.other}</option>
          </select>
          {otherFormat && <input className={field + " mt-1.5"} value={o.format ?? ""} maxLength={40} placeholder={s.other} aria-label={`${s.format} · ${s.other}`} onChange={(e) => update(i, { format: e.target.value || undefined })} data-testid="pilates-offer-format-other" />}
        </div>
        <div><label className={small} htmlFor={`po-max-${i}`}>{s.maxPeople}</label>
          <input id={`po-max-${i}`} className={field + " mt-1"} inputMode="numeric" value={o.max_people ?? ""} onChange={(e) => { const n = num(e.target.value); update(i, { max_people: n ? Math.min(n, 100) : undefined }); }} data-testid="pilates-offer-max" /></div>
        <div><label className={small} htmlFor={`po-eq-${i}`}>{s.classEquipment}</label>
          <select id={`po-eq-${i}`} className={field + " mt-1"} value={o.equipment ?? ""} onChange={(e) => update(i, { equipment: e.target.value || undefined })} data-testid="pilates-offer-equipment">
            <option value="">—</option>
            {equipmentOpts.map((x) => <option key={x} value={x}>{x}</option>)}
          </select></div>
        <div><label className={small} htmlFor={`po-len-${i}`}>{s.length}</label>
          <select id={`po-len-${i}`} className={field + " mt-1"} value={o.duration_min ?? ""} onChange={(e) => update(i, { duration_min: e.target.value ? Number(e.target.value) : undefined })} data-testid="pilates-offer-length">
            <option value="">—</option>
            {lengths.map((n) => <option key={n} value={n}>{fill(s.minutes, { n: String(n) })}</option>)}
          </select></div>
        <div><label className={small} htmlFor={`po-price-${i}`}>{s.price}</label>
          <input id={`po-price-${i}`} className={field + " mt-1"} inputMode="numeric" value={o.price_vnd === undefined ? "" : vnd(o.price_vnd)} onChange={(e) => update(i, { price_vnd: num(e.target.value) })} data-testid="pilates-offer-price" /></div>
        <div><label className={small} htmlFor={`po-unit-${i}`}>{s.per}</label>
          <select id={`po-unit-${i}`} className={field + " mt-1"} value={o.unit ?? ""} onChange={(e) => update(i, { unit: e.target.value || undefined })} data-testid="pilates-offer-unit">
            <option value="người">{s.perPerson}</option><option value="buổi">{s.perSession}</option><option value="">—</option>
          </select></div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className={small + " flex-1"}>{s.weekly} · <span className="normal-case tracking-normal" data-testid="pilates-offer-schedule">{o.by_appointment ? s.byAppointment : slotsText(o.slots) || s.noTimes}</span></p>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-[18px] accent-[var(--color-forest,#22665A)]" checked={Boolean(o.by_appointment)} onChange={(e) => update(i, { by_appointment: e.target.checked || undefined })} data-testid="pilates-offer-appointment" /> {s.byAppointment}</label>
        </div>
        {!o.by_appointment && <WeekCalendar o={o} others={offers.filter((x, j) => j !== i && x.kind !== "package" && !x.by_appointment)} onChange={(slots) => update(i, { slots: slots.length ? sortSlots(slots) : undefined })} />}
      </div>

      {/* D198: customers book this class on K's (booking requests); with weekly times no outside link is needed. */}
      <div className="rounded-2xl bg-sage-soft/60 p-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-[18px] accent-[var(--color-forest,#22665A)]" checked={Boolean(o.ks_booking)} onChange={(e) => update(i, { ks_booking: e.target.checked || undefined })} data-testid="pilates-offer-ks-booking" /> {s.ksBooking}</label>
        <p className="mt-1 text-xs text-muted">{o.by_appointment ? s.ksBookingAppointment : s.ksBookingHint}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3" data-testid="pilates-offer-photo">
        <PartnerPhoto path={o.photo} alt={o.title} className="h-[72px] w-[120px]" fallbackLabel={s.photo} />
        <Button type="button" size="sm" variant="outline" onClick={() => photo.current?.click()} disabled={busy} data-testid="pilates-offer-photo-add"><ImagePlus /> {busy ? s.uploading : o.photo ? s.changePhoto : s.photo}</Button>
        {o.photo && <Button type="button" size="sm" variant="ghost" onClick={() => update(i, { photo: undefined })}>{s.removePhoto}</Button>}
        <span className="text-xs text-muted">{s.noPhotoNote}</span>
        <input ref={photo} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden data-testid="pilates-offer-photo-input"
          onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; const p = await upload(f); if (p) update(i, { photo: p }); }} />
        {err && <p className="basis-full text-xs text-[#8a3f26]" role="alert">{err}</p>}
      </div>
    </div>
  );
}

function PackageFields({ o, i, classTitles, update }: { o: PartnerOffer; i: number; classTitles: string[]; update: (i: number, p: Partial<PartnerOffer>) => void }) {
  const s = usePartnerStrings().pilates;
  const sessions = [...new Set([5, 10, 20, 30, ...(o.sessions ? [o.sessions] : [])])].sort((a, b) => a - b);
  const months = [...new Set([1, 3, 6, 12, ...(o.valid_months ? [o.valid_months] : [])])].sort((a, b) => a - b);
  const covers = [...new Set([...classTitles, ...(o.covers ? [o.covers] : [])])];
  const per = o.sessions && o.price_vnd ? fill(s.perSessionApprox, { price: vnd(Math.round(o.price_vnd / o.sessions)) }) : "";
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div><label className={small} htmlFor={`pk-n-${i}`}>{s.sessions}</label>
        <select id={`pk-n-${i}`} className={field + " mt-1"} value={o.sessions ?? 0} onChange={(e) => update(i, { sessions: Number(e.target.value) })} data-testid="pilates-package-sessions">
          {sessions.map((n) => <option key={n} value={n}>{n}</option>)}<option value={0}>{s.unlimited}</option>
        </select></div>
      <div><label className={small} htmlFor={`pk-v-${i}`}>{s.validFor}</label>
        <select id={`pk-v-${i}`} className={field + " mt-1"} value={o.valid_months ?? ""} onChange={(e) => update(i, { valid_months: e.target.value ? Number(e.target.value) : undefined })} data-testid="pilates-package-months">
          <option value="">—</option>{months.map((n) => <option key={n} value={n}>{n === 1 ? s.month : fill(s.months, { n: String(n) })}</option>)}
        </select></div>
      <div><label className={small} htmlFor={`pk-p-${i}`}>{s.price}</label>
        <input id={`pk-p-${i}`} className={field + " mt-1"} inputMode="numeric" value={o.price_vnd === undefined ? "" : vnd(o.price_vnd)} onChange={(e) => update(i, { price_vnd: num(e.target.value) })} data-testid="pilates-package-price" />
        {per && <p className="mt-1 text-xs text-muted" data-testid="pilates-package-per-session">{per}</p>}</div>
      <div><label className={small} htmlFor={`pk-c-${i}`}>{s.covers}</label>
        <select id={`pk-c-${i}`} className={field + " mt-1"} value={o.covers ?? ""} onChange={(e) => update(i, { covers: e.target.value || undefined })} data-testid="pilates-package-covers">
          <option value="">{s.allClasses}</option>{covers.map((t) => <option key={t} value={t}>{t}</option>)}
        </select></div>
    </div>
  );
}

/** Monday 00:00 of the week `offset` weeks from now (local time). */
function mondayOf(offset: number): Date {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
  return d;
}

/** Week calendar: tap an empty hour to add a weekly time, tap a green block to remove it; other classes in grey. */
function WeekCalendar({ o, others, onChange }: { o: PartnerOffer; others: PartnerOffer[]; onChange: (slots: string[]) => void }) {
  const s = usePartnerStrings().pilates;
  const [week, setWeek] = useState(0);
  const slots = o.slots ?? [];
  const mon = mondayOf(week);
  const days = DAYS.map((d, i) => { const dt = new Date(mon); dt.setDate(mon.getDate() + i); return { d, dt }; });
  const sun = days[6].dt;
  const todayKey = new Date().toDateString();
  const len = o.duration_min ?? 50;
  const end = (mins: number) => { const e = mins + len; return `${pad(Math.floor(e / 60) % 24)}:${pad(e % 60)}`; };
  const toggle = (slot: string) => onChange(slots.includes(slot) ? slots.filter((x) => x !== slot) : [...slots, slot]);
  const block = (mins: number, l: number) => ({ top: ((mins - 6 * 60) / 60) * ROW + 2, height: Math.max(16, (l / 60) * ROW - 4) });
  return (
    <div className="overflow-hidden rounded-2xl border border-forest/40 bg-white" data-testid="pilates-calendar">
      <div className="flex flex-wrap items-center gap-2 border-b border-line/70 bg-paper px-3 py-2">
        <Button type="button" size="sm" variant="outline" className="size-9 rounded-full p-0" aria-label={s.prevWeek} onClick={() => setWeek((w) => w - 1)}>‹</Button>
        <Button type="button" size="sm" variant="outline" className="size-9 rounded-full p-0" aria-label={s.nextWeek} onClick={() => setWeek((w) => w + 1)}>›</Button>
        <strong className="text-sm font-semibold" data-testid="pilates-calendar-week">{pad(mon.getDate())}/{pad(mon.getMonth() + 1)} – {pad(sun.getDate())}/{pad(sun.getMonth() + 1)}/{sun.getFullYear()}</strong>
        <Button type="button" size="sm" variant="outline" className="h-8" onClick={() => setWeek(0)}>{s.today}</Button>
        <span className="flex-1" />
        <span className="text-xs text-muted">{s.repeats}</span>
      </div>
      <div>
        <div>
          <div className="grid grid-cols-[38px_repeat(7,minmax(0,1fr))] border-b sm:grid-cols-[48px_repeat(7,minmax(0,1fr))] border-line/70" aria-hidden>
            <span />
            {days.map(({ d, dt }) => { const today = dt.toDateString() === todayKey; return (
              <span key={d} className={cn("flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold text-muted", today && "text-forest")}>{DAY_SHORT[d]}
                <b className={cn("inline-flex size-7 items-center justify-center rounded-full text-[14px] font-medium text-charcoal", today && "bg-forest text-paper")}>{dt.getDate()}</b></span>); })}
          </div>
          <div className="relative grid grid-cols-[38px_repeat(7,minmax(0,1fr))] sm:grid-cols-[48px_repeat(7,minmax(0,1fr))]" style={{ height: HOURS.length * ROW }}>
            <div className="relative" aria-hidden>{HOURS.slice(1).map((h) => <span key={h} className="absolute right-1.5 -translate-y-1/2 text-[10.5px] text-muted" style={{ top: (h - 6) * ROW }}>{pad(h)}:00</span>)}</div>
            {days.map(({ d, dt }) => {
              const today = dt.toDateString() === todayKey;
              return (
                <div key={d} className={cn("relative border-l border-line/60", today && "bg-forest/[0.03]")} style={{ backgroundImage: `repeating-linear-gradient(to bottom, rgb(225 241 237) 0, rgb(225 241 237) 1px, transparent 1px, transparent ${ROW}px)` }} role="group" aria-label={`${DAY_SHORT[d]} ${dt.getDate()}/${dt.getMonth() + 1}`}>
                  {HOURS.map((h) => { const slot = `${d}-${pad(h)}:00`; return (
                    <button key={h} type="button" className="absolute inset-x-0 hover:bg-forest/[0.07] focus-visible:bg-forest/[0.1] focus-visible:outline-none" style={{ top: (h - 6) * ROW, height: ROW }} aria-label={fill(s.addTime, { time: `${DAY_SHORT[d]} ${pad(h)}:00` })} onClick={() => toggle(slot)} data-testid="pilates-calendar-cell" data-slot={slot} />); })}
                  {others.flatMap((x) => (x.slots ?? []).filter((sl) => sl.startsWith(d + "-")).map((sl) => { const [, m] = parseSlot(sl); return (
                    <div key={x.title + sl} className="pointer-events-none absolute inset-x-[3px] overflow-hidden rounded-lg border border-[#D6DCD6] bg-[#EEF1EE] px-1.5 py-0.5 text-[10px] leading-tight text-muted" style={block(m, x.duration_min ?? 50)}>{x.title} · {sl.slice(4)}</div>); }))}
                  {slots.filter((sl) => sl.startsWith(d + "-")).map((sl) => { const [, m] = parseSlot(sl); const t = sl.slice(4); return (
                    <button key={sl} type="button" className="absolute inset-x-[2px] overflow-hidden rounded-lg bg-forest px-1 py-0.5 text-left text-[10px] sm:inset-x-[3px] sm:px-1.5 sm:text-[10.5px] font-semibold leading-tight text-paper shadow hover:bg-[#1b5248]" style={block(m, len)} aria-label={fill(s.removeTime, { time: `${DAY_SHORT[d]} ${t}` })} onClick={() => toggle(sl)} data-testid="pilates-calendar-slot" data-slot={sl}>{t}–{end(m)}</button>); })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="border-t border-line/70 px-3 py-2 text-xs text-muted">{s.calHint}</p>
    </div>
  );
}
