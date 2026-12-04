"use client";
/**
 * D184 · a Pilates studio's own page content (mockup L8 / L8m): "Classes & packages" takes the left 2/3 (the trial
 * highlighted on top, then classes, then packages; each row photo on the left, details on the right), and the right
 * 1/3 holds the studio facts and "Videos & photos". Only what the studio published is shown; empty facts read
 * "Not published yet" and a row without a photo gets K's labelled default illustration (rule 1: nothing invented).
 * K's researched offerings stay listed separately underneath.
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MessageCircle, Play } from "lucide-react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { bookingFacts, type FirstVisitOffer, type OfferBooking } from "@/lib/booking/api";
import { discountPct } from "@/lib/booking/payment";
import { nextLeft, weekOf } from "@/lib/booking/slots";
import { payDict } from "@/lib/i18n/pay-dict";
import { BookingSheet, type BookingPick } from "@/components/booking/booking-sheet";
import { useT } from "@/lib/i18n/use-t";
import { bookingDict } from "@/lib/i18n/booking-dict";
import type { BusinessProfileModel } from "@/lib/business/profile";
import { DAYS, pageBooksOnKs, type Day, type PartnerOffer } from "@/lib/partner/content";
import type { BusinessStrings } from "@/lib/i18n/business-dict";
import { fill } from "@/lib/i18n/partner-dict";
import { PartnerPhoto } from "@/components/partner/partner-photo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { unitLabel } from "@/lib/i18n/unit";
import type { Locale } from "@/lib/i18n/dict";

type Partner = NonNullable<BusinessProfileModel["partner"]>;
const vnd = (n: number) => n.toLocaleString("vi-VN");
const zaloHref = (z?: string) => (z ? (z.startsWith("http") ? z : `https://zalo.me/${z.replace(/[^0-9]/g, "")}`) : undefined);
const videoHost = (u: string) => { try { return new URL(u).host.replace(/^www\.|^m\./, ""); } catch { return ""; } };

function price(o: PartnerOffer, s: BusinessStrings["pilates"], locale: Locale) {
  if (o.price_vnd === undefined) return <span className="text-[13px] text-muted">{s.priceUnpublished}</span>;
  if (o.price_vnd === 0) return <span className="font-semibold text-forest">{s.free}</span>;
  return <span className="whitespace-nowrap font-semibold text-forest" data-testid="pilates-public-price">{vnd(o.price_vnd)}₫{o.unit && <span className="ml-1 text-xs font-normal text-muted">/ {unitLabel(o.unit, locale)}</span>}</span>;
}

/**
 * Days of the week with this class's start times (the studio's fixed timetable). D189: when the studio takes
 * booking requests for this class, every time is a button that opens the booking sheet.
 */
/** D197: for a Book now class, `leftOf` gives the real places left at the slot's next date (owner's numbers only). */
type LeftOf = (slot: string) => number | null;
function WeekGrid({ o, s, onPick, leftOf }: { o: PartnerOffer; s: BusinessStrings; onPick?: (slot: string) => void; leftOf?: LeftOf }) {
  const { locale } = useT();
  const bd = bookingDict(locale);
  const at = (d: Day) => (o.slots ?? []).filter((x) => x.startsWith(d + "-")).map((x) => x.slice(4)).sort();
  const chip = "rounded-lg bg-sage-soft py-1.5 text-center text-[11.5px] font-semibold text-forest";
  return (
    <div className="grid grid-cols-7 gap-1" role="table" aria-label={s.pilates.timetable} data-testid="pilates-public-week" data-bookable={Boolean(onPick)}>
      <div role="row" className="contents">{DAYS.map((d) => <span key={d} role="columnheader" className="border-b border-line pb-1 text-center text-[11px] font-semibold text-muted">{s.days[d]}</span>)}</div>
      <div role="row" className="contents">{DAYS.map((d) => { const t = at(d); return (
        <span key={d} role="cell" className="flex flex-col gap-1">{t.length ? t.map((x) => onPick
          ? <button key={x} type="button" className={chip + " min-h-11 border border-forest/30 hover:bg-forest hover:text-paper focus-visible:outline-2 focus-visible:outline-forest"} aria-label={`${s.days[d]} ${x}`} onClick={() => onPick(`${d}-${x}`)} data-testid="pilates-slot-book" data-slot={`${d}-${x}`}>{x}{(() => { const l = leftOf?.(`${d}-${x}`); return l == null ? null : <span className={cn("block text-[10px] font-medium", l <= 0 ? "text-[#8a3f26]" : "text-forest/80")} data-testid="pilates-slot-left" data-left={l}>{l <= 0 ? bd.fullShort : fill(bd.leftShort, { n: String(l) })}</span>; })()}</button>
          : <span key={x} className={chip}>{x}</span>) : <span className="py-1.5 text-center text-[11px] text-muted/70">—</span>}</span>); })}</div>
    </div>
  );
}

function OfferRow({ o, p, s, trial, booking, onPick, leftOf }: { o: PartnerOffer; p: Partner; s: BusinessStrings; trial?: boolean; booking?: OfferBooking; onPick?: (pick: BookingPick) => void; leftOf?: (b: OfferBooking) => LeftOf | undefined }) {
  const sp = s.pilates;
  const { locale } = useT();
  const isPack = o.kind === "package";
  // D198: a class customers book on K's shows K's booking sheet (its time buttons) instead of the outside link.
  const book = booking ? undefined : o.booking_url ?? p.bookingUrl;
  const chips = isPack ? [] : [o.format && (o.max_people && o.format !== "1 kèm 1" ? `${o.format} · ${fill(sp.max, { n: String(o.max_people) })}` : o.format), o.equipment, o.duration_min ? fill(sp.minutes, { n: String(o.duration_min) }) : null, o.by_appointment ? sp.byAppointment : null].filter(Boolean) as string[];
  const packLine = isPack ? [o.sessions ? fill(sp.sessions, { n: String(o.sessions) }) : sp.unlimited, o.valid_months ? (o.valid_months === 1 ? sp.validOne : fill(sp.validFor, { n: String(o.valid_months) })) : null, o.covers ? fill(sp.forClass, { name: o.covers }) : sp.forAll].filter(Boolean).join(" · ") : "";
  const perSession = isPack && o.sessions && o.price_vnd ? fill(sp.perSessionApprox, { price: vnd(Math.round(o.price_vnd / o.sessions)) }) : "";
  const zalo = zaloHref(p.zalo);
  // D204: no link on a package of a studio that takes bookings on K's → "Buy at the studio" (the owner's link wins when set).
  const buyAtStudio = isPack && !book && pageBooksOnKs(p);
  return (
    <li className={cn("grid gap-4 sm:grid-cols-2", trial ? "rounded-2xl border-2 border-forest/50 bg-[#F3FBF8] p-3.5 shadow-[0_10px_24px_-18px_rgba(34,102,90,.7)]" : "border-t border-line/70 py-4")} data-testid={trial ? "pilates-public-trial" : "pilates-public-offer"} data-kind={o.kind}>
      <div className="relative min-h-44">
        <PartnerPhoto path={o.photo} alt={o.title} className="absolute inset-0 h-full w-full" fallbackLabel={sp.illustration} testid="pilates-public-photo" />
        {trial && <span className="absolute left-2.5 top-2.5 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-paper">★ {sp.trial}</span>}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-2.5">
        {trial && <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-forest">{sp.trialKicker}</p>}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className={cn("min-w-0 flex-1", trial ? "font-display text-2xl text-forest" : "font-medium")}>{o.title}</h3>
          <span className="text-right">{price(o, sp, locale)}{perSession && <span className="block text-xs text-muted">{perSession}</span>}</span>
        </div>
        {chips.length > 0 && <ul className="flex flex-wrap gap-1.5">{chips.map((c) => <li key={c} className="rounded-full border border-line bg-ivory px-2.5 py-0.5 text-xs text-[#3A5A52]">{c}</li>)}</ul>}
        {packLine && <p className="text-[13px] text-muted">{packLine}</p>}
        {o.note && <p className="text-[13px] text-muted">{o.note}</p>}
        {booking && <p className="text-xs font-medium text-forest" data-testid="pilates-bookable-hint" data-mode={booking.mode}>{booking.mode === "instant" ? bookingDict(locale).tapToBookInstant : bookingDict(locale).tapToBook}</p>}
        {!isPack && !o.by_appointment && (o.slots?.length ? <WeekGrid o={o} s={s} onPick={booking && onPick ? (slot) => onPick({ offer: o, booking, slot }) : undefined} leftOf={booking ? leftOf?.(booking) : undefined} /> : o.schedule ? <p className="text-[13px] text-muted">{o.schedule}</p> : <p className="text-[13px] text-muted">{sp.noTimes}</p>)}
        {trial ? (
          <div className="flex flex-wrap items-center gap-2">
            {book && <Button asChild size="sm"><a href={book} target="_blank" rel="noreferrer" data-testid="pilates-public-book-trial">{sp.bookTrial} ↗</a></Button>}
            {zalo && <Button asChild size="sm" variant="outline"><a href={zalo} target="_blank" rel="noreferrer"><MessageCircle /> {sp.zalo}</a></Button>}
            {!isPack && o.slots?.length ? <span className="basis-full text-xs text-muted">{sp.timetable}</span> : null}
          </div>
        ) : book ? <a href={book} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-[13px] font-medium underline">{isPack ? sp.buy : o.by_appointment ? sp.ask : sp.book} ↗</a>
          : buyAtStudio ? <p className="text-[13px] font-medium text-forest" data-testid="pilates-buy-at-studio">{sp.buyAtStudio}</p> : null}
      </div>
    </li>
  );
}

/**
 * D199 · the first-visit offer on top of "Classes & packages", like the trial card: offer price against the class's
 * own published price (never an invented "before" price), places left this week, dates, always prepaid. Tapping a
 * class time opens the booking sheet in offer mode.
 */
function FirstVisitCard({ fv, o, s, booking, name, onPick, leftOf }: { fv: FirstVisitOffer; o: PartnerOffer; s: BusinessStrings; booking: OfferBooking; name: string; onPick: (pick: BookingPick) => void; leftOf?: (b: OfferBooking) => LeftOf | undefined }) {
  const { locale } = useT();
  const p = payDict(locale);
  const used = fv.used.find((u) => u.week === weekOf(new Date()))?.n ?? 0;
  const d = (iso: string) => { const [y, m, dd] = iso.split("-"); return locale === "vi" ? `${+dd}/${+m}/${y}` : `${+dd}/${+m}/${y}`; };
  return (
    <li className="grid gap-4 rounded-2xl border-2 border-[#b06a00]/50 bg-[#FFF8EA] p-3.5 sm:grid-cols-2" data-testid="first-visit-card">
      <div className="relative min-h-40">
        <PartnerPhoto path={o.photo} alt={o.title} className="absolute inset-0 h-full w-full" fallbackLabel={s.pilates.illustration} testid="first-visit-photo" />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#b06a00] px-2.5 py-0.5 text-[11px] font-semibold text-paper">★ {p.fvKicker}</span>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a5300]">{fill(p.fvTitle, { name })}</p>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="min-w-0 flex-1 font-display text-2xl text-forest">{fv.title}</h3>
          <span className="text-right" data-testid="first-visit-price">
            <strong className="whitespace-nowrap text-lg font-semibold text-forest">{vnd(fv.price_vnd)}₫</strong>
            <span className="block text-xs text-muted"><s>{vnd(fv.published_price_vnd)}₫</s> · <span className="font-semibold text-[#8a5300]">−{discountPct(fv.price_vnd, fv.published_price_vnd)}%</span></span>
          </span>
        </div>
        <ul className="flex flex-wrap gap-1.5 text-xs">
          <li className="rounded-full border border-line bg-ivory px-2.5 py-0.5" data-testid="first-visit-left">{fill(p.fvSpots, { n: String(Math.max(0, fv.spots_per_week - used)), spots: String(fv.spots_per_week) })}</li>
          <li className="rounded-full border border-line bg-ivory px-2.5 py-0.5">{fill(p.fvDates, { from: d(fv.starts_on), to: d(fv.ends_on) })}</li>
        </ul>
        <p className="text-[13px] text-muted">{p.fvRules}</p>
        {fv.mine_used ? <p className="text-xs font-medium text-[#8a3f26]" data-testid="first-visit-used">{p.fvUsed}</p> : <>
          <p className="text-xs font-medium text-forest">{p.fvBook}</p>
          {o.slots?.length ? <WeekGrid o={o} s={s} onPick={(slot) => onPick({ offer: o, booking, slot, firstVisit: fv })} leftOf={leftOf?.(booking)} /> : null}
        </>}
      </div>
    </li>
  );
}

/** D189: the studio's booking settings + places taken (public RPC). Off when the live service is not configured. */
function useBookingFacts(est?: string) {
  return useQuery({ queryKey: ["booking-facts", est], queryFn: () => bookingFacts(getSupabase()!, est!), enabled: Boolean(est && supabaseEnabled), retry: false, staleTime: 30_000 });
}

export function PilatesClasses({ p, s, researched, est, isSample, name }: { p: Partner; s: BusinessStrings; researched?: React.ReactNode; est?: string; isSample?: boolean; name?: string }) {
  const sp = s.pilates;
  const facts = useBookingFacts(est);
  const [pick, setPick] = useState<BookingPick | null>(null);
  const bookable = (o: PartnerOffer) => facts.data?.offers.find((b) => b.title === o.title && (b.mode === "request" || b.mode === "instant") && b.has_times && (o.slots?.length ?? 0) > 0 && !o.by_appointment);
  const trials = p.offers.filter((o) => o.kind === "trial");
  const classes = p.offers.filter((o) => o.kind === "class");
  const packs = p.offers.filter((o) => o.kind === "package");
  const others = p.offers.filter((o) => !["trial", "class", "package"].includes(o.kind));
  const [now] = useState(() => new Date());
  // D197: "còn 2 chỗ" on a Book now class — the owner's places per class minus open bookings, at the next date.
  const leftOf = (b: OfferBooking): LeftOf | undefined => b.mode !== "instant" ? undefined
    : (slot) => nextLeft(slot, b.spots, b.offer_key, facts.data?.taken ?? [], now, b.cutoff_hours)?.left ?? null;
  const fv = facts.data?.first_visit ?? null;
  const fvOffer = fv ? p.offers.find((o) => o.title === fv.title && (o.kind === "class" || o.kind === "trial")) : undefined;
  const fvBooking = fv && fvOffer ? facts.data?.offers.find((b) => b.offer_key === fv.offer_key && b.mode !== "off") : undefined;
  return (
    <section className="min-w-0 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="pilates-public-classes">
      <h2 className="font-display text-2xl text-forest">{sp.classes}</h2>
      <p className="mb-3 text-xs text-muted">{fill(sp.updated, { date: p.publishedAt })}</p>
      {p.description && <p className="mb-3 max-w-prose text-sm">{p.description}</p>}
      {fv && fvOffer && fvBooking && <ul className="mb-3"><FirstVisitCard fv={fv} o={fvOffer} s={s} booking={fvBooking} name={name ?? ""} onPick={setPick} leftOf={leftOf} /></ul>}
      {trials.length > 0 && <ul className="space-y-3">{trials.map((o, i) => <OfferRow key={`t${i}`} o={o} p={p} s={s} trial booking={bookable(o)} onPick={setPick} leftOf={leftOf} />)}</ul>}
      {[...classes, ...others].length > 0 && <>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{sp.classGroup}</p>
        <ul>{[...classes, ...others].map((o, i) => <OfferRow key={`c${i}`} o={o} p={p} s={s} booking={o.kind === "class" ? bookable(o) : undefined} onPick={setPick} leftOf={leftOf} />)}</ul>
      </>}
      {packs.length > 0 && <>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{sp.packageGroup}</p>
        <ul data-testid="pilates-public-packages">{packs.map((o, i) => <OfferRow key={`p${i}`} o={o} p={p} s={s} />)}</ul>
      </>}
      {est && <BookingSheet est={est} pick={pick} taken={facts.data?.taken ?? []} isSample={isSample} onClose={() => setPick(null)} />}
      {researched && <div className="mt-4 border-t border-line/70 pt-3"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{sp.researched}</p>{researched}</div>}
    </section>
  );
}

export function PilatesStudioFacts({ p, s }: { p: Partner; s: BusinessStrings }) {
  const sp = s.pilates;
  const st = p.studio ?? {};
  const rows: [string, string | undefined, string][] = [
    [sp.languages, st.languages?.join(", "), "languages"], [sp.equipment, st.equipment?.join(", "), "equipment"],
    [sp.audience, st.audience?.join(", "), "audience"], [sp.amenities, st.amenities?.join(", "), "amenities"], [sp.bring, st.bring, "bring"],
  ];
  const zalo = zaloHref(p.zalo);
  return (
    <aside className="min-w-0 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="pilates-public-studio">
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-forest"><BadgeCheck className="size-4" aria-hidden /> {sp.studio}</h2>
      <dl className="space-y-3">
        {rows.map(([label, value, key]) => (
          <div key={key} data-testid={`pilates-fact-${key}`} data-known={Boolean(value)}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className={cn("text-sm", !value && "text-muted")}>{value || s.notPublished}</dd>
          </div>
        ))}
      </dl>
      {(p.bookingUrl || zalo) && (
        <div className="mt-4 flex flex-col gap-2">
          {p.bookingUrl && <Button asChild><a href={p.bookingUrl} target="_blank" rel="noreferrer">{sp.book} ↗</a></Button>}
          {zalo && <Button asChild variant="outline"><a href={zalo} target="_blank" rel="noreferrer"><MessageCircle /> {sp.zalo}</a></Button>}
        </div>
      )}
    </aside>
  );
}

export function PilatesMedia({ p, s, name }: { p: Partner; s: BusinessStrings; name: string }) {
  const sp = s.pilates;
  const videos = p.videos ?? [];
  const photos = p.photos ?? [];
  if (!videos.length && !photos.length) return null;
  return (
    <section className="min-w-0 space-y-3 rounded-3xl border border-line/80 bg-paper p-4 md:p-5" data-testid="pilates-public-media">
      <h2 className="font-display text-xl text-forest">{sp.media}</h2>
      {videos.length > 0 && <>
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{sp.videos}</p>
        <ul className="space-y-2">
          {videos.map((v, i) => (
            <li key={`${v.url}-${i}`}>
              <a href={v.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-sage-soft/70 p-3 hover:bg-sage-soft" aria-label={fill(sp.play, { title: v.title ?? videoHost(v.url) })} data-testid="pilates-public-video">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-forest shadow"><Play className="size-4 fill-current" aria-hidden /></span>
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{v.title ?? sp.videos}</span><span className="block truncate text-xs text-muted">{videoHost(v.url)} ↗</span></span>
              </a>
            </li>
          ))}
        </ul>
      </>}
      {photos.length > 0 && <>
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{sp.photos}</p>
        <div className="grid grid-cols-3 gap-1.5">
          {photos.map((ph, i) => <PartnerPhoto key={ph} path={ph} alt={`${name} · ${sp.photos} ${i + 1}`} className={cn("h-full w-full", i === 0 ? "col-span-2 row-span-2 min-h-40" : "h-20")} fallbackLabel={sp.photos} testid="pilates-public-photo-gallery" />)}
        </div>
      </>}
      <p className="text-[11px] text-muted">{sp.mediaNote}</p>
    </section>
  );
}
