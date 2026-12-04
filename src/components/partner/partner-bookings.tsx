"use client";
/**
 * D189 · B2 "Đặt chỗ / Bookings" tab of a branch in the Partner Portal (owners + managers; RLS + 0035 functions are
 * the boundary). New requests → Confirm / Suggest another time (the next free class times, or any other time) /
 * Decline, each with an optional message; today + upcoming → Attended / No-show; per-class booking settings.
 * Notifications are in-app only (the count badge on the tab); email / Zalo needs a provider and PO approval.
 */
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSupabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";
import { bookingDict, type BookingStrings } from "@/lib/i18n/booking-dict";
import { promotionDict } from "@/lib/i18n/promotion-dict";
import { fill } from "@/lib/i18n/partner-dict";
import { getPublication, myListings } from "@/lib/partner/api";
import type { PartnerOffer } from "@/lib/partner/content";
import {
  bookingBadges, bookingErrorCode, bookingFacts, cancelBooking, markAttendance, partnerBookings, respondBooking, setBookingSettings,
  type Booking, type BookingSettingsInput, type OfferBooking,
} from "@/lib/booking/api";
import { dateLabel, fromHcmcLocal, nextFreeTimes, sameHcmcDay, timeLabel, whenLabel, type Taken } from "@/lib/booking/slots";
import { card, field, PartnerGate, PartnerShell, usePartnerStrings } from "./partner-common";
import { AutoConfirmCard, FirstVisitEditor, PaymentsDue, PayoutCard, usePayout } from "./booking-payments";
import { payDict } from "@/lib/i18n/pay-dict";
import { amountDue } from "@/lib/booking/payment";
import { cn } from "@/lib/utils";

const small = "text-[12px] font-semibold uppercase tracking-[0.1em] text-forest";
const HOUR = 60 * 60 * 1000;

/** Page / Bookings tabs of one branch, with the in-app badge of new requests. */
/** Branch tabs: public page · bookings (Pilates studios, D189) · promotion (every business, D190). */
export function BranchTabs({ id, active, bookings = true }: { id: string; active: "page" | "bookings" | "promotion"; bookings?: boolean }) {
  const { locale } = useT();
  const b = bookingDict(locale);
  const badges = useQuery({ queryKey: ["booking-badges"], queryFn: () => bookingBadges(getSupabase()!), retry: false, enabled: bookings });
  const n = badges.data?.get(id) ?? 0;
  const tab = (on: boolean) => cn("inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm", on ? "border-forest font-semibold text-forest" : "border-transparent text-muted hover:text-forest");
  return (
    <nav className="flex gap-1 border-b border-line" aria-label={b.studioTitle} data-testid="branch-tabs">
      <Link href={`/partner/edit/?id=${encodeURIComponent(id)}`} className={tab(active === "page")} aria-current={active === "page" ? "page" : undefined} data-testid="partner-tab-page">{b.tabPage}</Link>
      {bookings && <Link href={`/partner/bookings/?id=${encodeURIComponent(id)}`} className={tab(active === "bookings")} aria-current={active === "bookings" ? "page" : undefined} data-testid="tab-bookings">
        {b.tabBookings}{n > 0 && <Badge tone="ochre" data-testid="tab-bookings-badge">{fill(b.newCount, { n: String(n) })}</Badge>}
      </Link>}
      <Link href={`/partner/promotion/?id=${encodeURIComponent(id)}`} className={tab(active === "promotion")} aria-current={active === "promotion" ? "page" : undefined} data-testid="partner-tab-promotion">{promotionDict(locale).tab}</Link>
    </nav>
  );
}

export function PartnerBookings() {
  const s = usePartnerStrings();
  const { locale } = useT();
  const id = useSearchParams().get("id") ?? "";
  return (
    <PartnerShell title={bookingDict(locale).studioTitle} back={{ href: "/settings/#your-business", label: s.settings }}>
      <PartnerGate next={`/partner/bookings/?id=${encodeURIComponent(id)}`}>{(user) => <Studio id={id} userId={user.id} />}</PartnerGate>
    </PartnerShell>
  );
}

function Studio({ id, userId }: { id: string; userId: string }) {
  const s = usePartnerStrings();
  const { locale } = useT();
  const b = bookingDict(locale);
  const sb = getSupabase()!;
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb) });
  const pub = useQuery({ queryKey: ["partner-pub", id], queryFn: () => getPublication(sb, id), enabled: Boolean(id) });
  const facts = useQuery({ queryKey: ["booking-facts", id], queryFn: () => bookingFacts(sb, id), enabled: Boolean(id) });
  const list = useQuery({ queryKey: ["partner-bookings", id], queryFn: () => partnerBookings(sb, id), enabled: Boolean(id) });
  const mine = listings.data?.find((l) => l.establishment_id === id);
  if (!id) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  if (listings.isLoading || pub.isLoading || facts.isLoading || list.isLoading) return <p className="text-sm text-muted">…</p>;
  if (!mine) return <p className={card} role="alert" data-testid="partner-bookings-denied">{s.errors.not_partner}</p>;
  const offers = (pub.data?.content.offers ?? []) as PartnerOffer[];
  const rows = list.data ?? [];
  return (
    <div className="space-y-5" data-testid="partner-bookings">
      <p className="text-sm text-muted">{mine.name}</p>
      <BranchTabs id={id} active="bookings" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <NewRequests rows={rows.filter((r) => r.status === "requested")} offers={offers} facts={facts.data?.offers ?? []} taken={facts.data?.taken ?? []} b={b} est={id} />
          <PaymentsDue rows={rows} b={b} />
          <Schedule rows={rows} facts={facts.data?.offers ?? []} b={b} est={id} locale={locale} />
        </div>
        <div className="space-y-5">
          <SettingsPanel est={id} offers={facts.data?.offers ?? []} b={b} />
          <FirstVisitEditor est={id} offers={facts.data?.offers ?? []} b={b} />
          <PayoutCard est={id} owner={mine.role === "owner"} b={b} />
          <AutoConfirmCard est={id} owner={mine.role === "owner"} b={b} />
        </div>
      </div>
      <p className="text-xs text-muted">{b.notifySeam}</p>
    </div>
  );
}

function useRun(est: string, b: BookingStrings) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr("");
    try { await fn(); await Promise.all(["partner-bookings", "booking-facts", "booking-badges"].map((k) => qc.invalidateQueries({ queryKey: [k] }))); return true; }
    catch (e) { setErr(b.errors[bookingErrorCode((e as Error).message)] ?? b.errors.unknown); return false; } finally { setBusy(false); }
  };
  void est;
  return { busy, err, run };
}

function leftText(deadline: string, b: BookingStrings) {
  const ms = Math.max(0, new Date(deadline).getTime() - Date.now());
  const h = Math.floor(ms / HOUR), m = Math.floor((ms % HOUR) / 60000);
  return h > 0 ? fill(b.hoursMinutes, { h: String(h), m: String(m) }) : fill(b.minutes, { m: String(m) });
}

function NewRequests({ rows, offers, facts, taken, b, est }: { rows: Booking[]; offers: PartnerOffer[]; facts: OfferBooking[]; taken: Taken[]; b: BookingStrings; est: string }) {
  const { locale } = useT();
  const sb = getSupabase()!;
  const { busy, err, run } = useRun(est, b);
  const [panel, setPanel] = useState<{ id: string; kind: "suggest" | "decline" } | null>(null);
  const [message, setMessage] = useState("");
  const [choice, setChoice] = useState<Date | null>(null);
  const [custom, setCustom] = useState("");
  const open = (id: string, kind: "suggest" | "decline") => { setPanel({ id, kind }); setMessage(""); setChoice(null); setCustom(""); };
  return (
    <section className={card} data-testid="booking-requests">
      <p className={small}>{b.newRequests}</p>
      {rows.length === 0 && <p className="mt-2 text-sm text-muted">{b.noNew}</p>}
      <ul className="mt-1">
        {rows.map((r) => {
          const start = new Date(r.slot_start), end = new Date(r.slot_end);
          const fact = facts.find((f) => f.offer_key === r.offer_key);
          const offer = offers.find((o) => o.title === r.offer_title);
          const free = fact && offer?.slots ? nextFreeTimes({ slots: offer.slots, spots: fact.spots, party: r.party_size, offerKey: r.offer_key, taken, except: start, cutoffHours: fact.cutoff_hours }) : [];
          const isOpen = panel?.id === r.id;
          const suggestAt = choice ?? (custom ? fromHcmcLocal(custom) : null);
          return (
            <li key={r.id} className="border-b border-line/60 py-3 last:border-0" data-testid="booking-request" data-code={r.code}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 text-sm">
                  <Badge tone="forest">{b.newBadge}</Badge> <strong className="font-medium" data-testid="booking-request-name">{r.customer_name}</strong>{r.first_time && <span className="text-muted"> · {b.firstTimer}</span>}
                  <span className="block text-[13.5px]">{r.offer_title} · {whenLabel(start, end, locale)} · {fill(b.people, { n: String(r.party_size) })}</span>
                  {r.note && <span className="block text-xs text-muted">“{r.note}”</span>}
                  {r.customer_phone && <span className="block text-xs" data-testid="booking-request-phone">{fill(b.phoneShared, { phone: r.customer_phone })}</span>}
                  {r.first_visit_offer && <span className="block text-xs font-semibold text-[#8a5300]" data-testid="booking-request-first-visit">★ {payDict(locale).fvBadge}</span>}
                  {r.amount_due_vnd != null && <span className="block text-xs font-medium" data-testid="booking-request-prepay">{fill(payDict(locale).fullOf, { amount: `${r.amount_due_vnd.toLocaleString("vi-VN")}₫` })}</span>}
                  <span className="block text-xs text-muted">{fill(b.expiresIn, { left: leftText(r.reply_deadline, b) })}</span>
                </div>
                {!isOpen && (
                  <div className="flex flex-wrap gap-1.5">
                    <Button size="sm" disabled={busy} onClick={() => run(() => respondBooking(sb, r.id, "confirm"))} data-testid="booking-confirm">{b.confirm}</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => open(r.id, "suggest")} data-testid="booking-suggest">{b.suggest}</Button>
                    <Button size="sm" variant="outline" className="text-[#9a3a24]" disabled={busy} onClick={() => open(r.id, "decline")} data-testid="booking-decline">{b.decline}</Button>
                  </div>
                )}
              </div>
              {isOpen && (
                <div className="mt-2 space-y-2 rounded-2xl bg-[#F6FBF9] p-3" data-testid="booking-panel">
                  {panel.kind === "suggest" && <>
                    <p className="text-[13px] font-medium">{fill(b.suggestFor, { name: r.customer_name })}</p>
                    <div className="flex flex-wrap gap-2">
                      {free.length === 0 && <span className="text-xs text-muted">{b.noFreeTimes}</span>}
                      {free.map((f) => { const on = choice?.getTime() === f.at.getTime(); return (
                        <button key={f.at.toISOString()} type="button" onClick={() => { setChoice(f.at); setCustom(""); }} aria-pressed={on}
                          className={cn("min-h-11 rounded-full border px-3 text-[13px]", on ? "border-forest bg-forest text-paper" : "border-line bg-paper text-forest")} data-testid="booking-free-time">
                          {dateLabel(f.at, locale)} · {timeLabel(f.at)} · {fill(b.left, { n: String(f.left) })}
                        </button>); })}
                    </div>
                    <label className="block text-xs text-muted">{b.customTime}
                      <input type="datetime-local" className={field + " mt-1"} value={custom} onChange={(e) => { setCustom(e.target.value); setChoice(null); }} data-testid="booking-custom-time" />
                    </label>
                  </>}
                  <input className={field} value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} placeholder={b.message} aria-label={b.message} data-testid="booking-message" />
                  <div className="flex gap-2">
                    {panel.kind === "suggest"
                      ? <Button size="sm" disabled={busy || !suggestAt} onClick={async () => { if (await run(() => respondBooking(sb, r.id, "suggest", { suggested: suggestAt!, message }))) setPanel(null); }} data-testid="booking-send-suggestion">{b.sendSuggestion}</Button>
                      : <Button size="sm" className="bg-[#9a3a24]" disabled={busy} onClick={async () => { if (await run(() => respondBooking(sb, r.id, "decline", { message }))) setPanel(null); }} data-testid="booking-send-decline">{b.decline}</Button>}
                    <Button size="sm" variant="outline" onClick={() => setPanel(null)}>{b.cancel}</Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {err && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </section>
  );
}

function Schedule({ rows, facts, b, est, locale }: { rows: Booking[]; facts: OfferBooking[]; b: BookingStrings; est: string; locale: "vi" | "en" }) {
  const sb = getSupabase()!;
  const { busy, err, run } = useRun(est, b);
  const now = new Date();
  const live = rows.filter((r) => r.status === "confirmed" || r.status === "suggested" || ((r.status === "attended" || r.status === "no_show") && sameHcmcDay(new Date(r.slot_start), now)));
  const today = live.filter((r) => sameHcmcDay(new Date(r.slot_start), now));
  const later = live.filter((r) => !today.includes(r) && new Date(r.slot_start) > now);
  const recent = rows.filter((r) => !live.includes(r) && r.status !== "requested").slice(-10).reverse();
  // group today's bookings by class time
  const byTime = new Map<string, Booking[]>();
  for (const r of today) { const k = `${r.slot_start}|${r.offer_key}`; byTime.set(k, [...(byTime.get(k) ?? []), r]); }
  const groups = [...byTime.entries()].sort(([a], [c]) => a.localeCompare(c));
  const item = (r: Booking, attend: boolean) => {
    const start = new Date(r.slot_start);
    const canMark = now.getTime() >= start.getTime() - HOUR;
    return (
      <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 py-2 text-sm last:border-0" data-testid="booking-scheduled" data-code={r.code} data-status={r.status}>
        <span className="min-w-0"><strong className="font-medium">{r.customer_name}</strong> · {r.code} · {r.instant && <><Badge tone="outline">⚡ {b.instantBadge}</Badge> </>}{!attend && <>{r.offer_title} · {whenLabel(start, new Date(r.slot_end), locale)} · </>}
          {r.status === "suggested" ? <Badge tone="outline">{b.waitingCustomer}</Badge> : r.status === "confirmed" ? (r.paid_at && r.amount_due_vnd != null ? <Badge tone="forest">{fill(payDict(locale).paidBadge, { amount: `${r.amount_due_vnd.toLocaleString("vi-VN")}₫` })}</Badge> : <Badge tone="outline">{b.atStudioNoPrice}</Badge>) : <Badge tone={r.status === "attended" ? "forest" : "warn"}>{b.status[r.status]}</Badge>}
          {r.customer_phone && <span className="block text-xs">{fill(b.phoneShared, { phone: r.customer_phone })}</span>}</span>
        {attend && (r.status === "confirmed" || r.status === "no_show") && (
          <span className="flex gap-1.5">
            <Button size="sm" disabled={busy || !canMark} onClick={() => run(() => markAttendance(sb, r.id, true))} data-testid="booking-attended">{b.attended}</Button>
            {r.status === "confirmed" && <Button size="sm" variant="outline" className="text-[#9a3a24]" disabled={busy || !canMark} onClick={() => run(() => markAttendance(sb, r.id, false))} data-testid="booking-no-show">{b.noShow}</Button>}
          </span>
        )}
        {!attend && r.status === "confirmed" && <Button size="sm" variant="ghost" className="text-[#9a3a24]" disabled={busy} onClick={() => run(() => cancelBooking(sb, r.id))} data-testid="booking-studio-cancel">{b.cancel}</Button>}
      </li>
    );
  };
  return (
    <>
      <section className={card} data-testid="booking-today">
        <p className={small}>{fill(b.today, { date: dateLabel(now, locale) })}</p>
        {groups.length === 0 && <p className="mt-2 text-sm text-muted">{b.noUpcoming}</p>}
        {groups.map(([k, list]) => {
          const f = facts.find((x) => x.offer_key === list[0].offer_key);
          const n = list.filter((r) => r.status !== "suggested").reduce((t, r) => t + r.party_size, 0);
          return (
            <div key={k} className="mt-2">
              <p className="text-sm"><strong className="font-medium">{timeLabel(new Date(list[0].slot_start))} · {list[0].offer_title}</strong>{f && <> · {fill(b.spotsTaken, { n: String(n), spots: String(f.spots) })}</>}</p>
              <ul>{list.map((r) => item(r, true))}</ul>
            </div>
          );
        })}
        <p className="mt-2 text-xs text-muted">{b.attendedHint}</p>
      </section>
      <section className={card} data-testid="booking-upcoming">
        <p className={small}>{b.upcomingList}</p>
        {later.length === 0 ? <p className="mt-2 text-sm text-muted">{b.noUpcoming}</p> : <ul className="mt-1">{later.map((r) => item(r, false))}</ul>}
        {recent.length > 0 && <>
          <p className={small + " mt-4"}>{b.recent}</p>
          <ul className="mt-1 text-sm">{recent.map((r) => (
            <li key={r.id} className="border-b border-line/60 py-1.5 last:border-0" data-testid="booking-recent" data-status={r.status}>
              {r.customer_name} · {r.offer_title} · {whenLabel(new Date(r.slot_start), null, locale)} · <span className="text-muted">{b.status[r.status]}</span>
              {r.late_cancel && <span className="text-xs text-[#8a3f26]"> · late</span>}
            </li>))}</ul>
        </>}
        {err && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{err}</p>}
      </section>
    </>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label, testid }: { value: T; options: { v: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void; label: string; testid: string }) {
  return (
    <div className="flex flex-wrap overflow-hidden rounded-2xl border border-line" role="radiogroup" aria-label={label} data-testid={testid}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} disabled={o.disabled} onClick={() => onChange(o.v)}
          className={cn("min-h-11 flex-1 whitespace-nowrap px-3 text-[13px]", value === o.v ? "bg-forest text-paper" : "bg-paper text-muted", o.disabled && "cursor-not-allowed opacity-45")} data-value={String(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SettingsPanel({ est, offers, b }: { est: string; offers: OfferBooking[]; b: BookingStrings }) {
  const [sel, setSel] = useState(0);
  const o = offers[sel];
  return (
    <section className={card + " space-y-4 self-start"} data-testid="booking-settings">
      <p className={small}>{b.settingsTitle}</p>
      {offers.length === 0 ? <p className="text-sm text-muted">{b.noOffers}</p> : <>
        {offers.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {offers.map((x, i) => <button key={x.offer_key} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
              className={cn("min-h-11 rounded-full border px-3 text-[13px]", i === sel ? "border-forest bg-sage-soft text-forest" : "border-line text-muted")} data-testid="booking-settings-offer">{x.title}</button>)}
          </div>
        )}
        {o && <SettingsForm key={o.offer_key} est={est} o={o} b={b} />}
      </>}
    </section>
  );
}

function SettingsForm({ est, o, b }: { est: string; o: OfferBooking; b: BookingStrings }) {
  const sb = getSupabase()!;
  const { busy, err, run } = useRun(est, b);
  const { locale } = useT();
  const p = payDict(locale);
  const payout = usePayout(est);
  const [v, setV] = useState<BookingSettingsInput>({ mode: o.mode, spots: o.spots, free_cancel_hours: o.free_cancel_hours, reply_hours: o.reply_hours, cutoff_hours: o.cutoff_hours, payment_mode: o.payment_mode,
    deposit_type: o.deposit_type, deposit_value: o.deposit_value, pay_window_min: o.pay_window_min ?? 30, hold_min: o.hold_min ?? 15 });
  const [customCancel, setCustomCancel] = useState(![2, 12, 24].includes(o.free_cancel_hours));
  const [ok, setOk] = useState(false);
  const set = <K extends keyof BookingSettingsInput>(k: K, x: BookingSettingsInput[K]) => { setOk(false); setV((s) => ({ ...s, [k]: x })); };
  const lbl = "text-xs font-semibold text-muted";
  const hrs = (n: number) => fill(b.hours, { n: String(n) });
  const canPrepay = (o.price_vnd ?? 0) > 0 && Boolean(payout.data);
  const depositOk = v.payment_mode !== "deposit" || (v.deposit_type === "percent" ? (v.deposit_value ?? 0) >= 10 && (v.deposit_value ?? 0) <= 100 : (v.deposit_value ?? 0) >= 1000);
  const valid = v.spots >= 1 && v.spots <= 100 && v.free_cancel_hours >= 0 && v.free_cancel_hours <= 168 && v.cutoff_hours >= 0 && v.cutoff_hours <= 72
    && depositOk && v.pay_window_min >= 10 && v.pay_window_min <= 1440 && v.hold_min >= 5 && v.hold_min <= 60;
  const example = o.price_vnd ? amountDue(v.payment_mode, o.price_vnd, 1, { type: v.deposit_type, value: v.deposit_value }) : null;
  const toSave: BookingSettingsInput = v.payment_mode === "deposit" ? v : { ...v, deposit_type: null, deposit_value: null };
  return (
    <div className="space-y-4" data-testid="booking-settings-form" data-offer={o.title}>
      <p className="font-display text-lg text-forest">{o.title}</p>
      {!o.has_times && <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-xs text-[#5f4a0f]">{b.noTimes}</p>}
      <div className="space-y-1.5"><span className={lbl}>{b.mode}</span>
        <Seg value={v.mode} label={b.mode} testid="booking-mode" onChange={(x) => set("mode", x)}
          options={[{ v: "off", label: b.modeOff }, { v: "request", label: b.modeRequest, disabled: !o.has_times }, { v: "instant", label: b.modeInstant, disabled: !o.has_times }]} />
      </div>
      <label className="block space-y-1.5"><span className={lbl}>{b.spots}</span>
        <input type="number" min={1} max={100} className={field + " w-28"} value={v.spots} onChange={(e) => set("spots", Number(e.target.value))} data-testid="booking-spots" /></label>
      <div className="space-y-1.5"><span className={lbl}>{b.paymentLabel}</span>
        <Seg value={v.payment_mode} label={b.paymentLabel} testid="booking-payment"
          onChange={(x) => { set("payment_mode", x); if (x === "deposit" && !v.deposit_type) setV((s) => ({ ...s, deposit_type: "percent", deposit_value: 30 })); }}
          options={[{ v: "at_studio", label: b.payAtStudio }, { v: "deposit", label: b.payDeposit, disabled: !canPrepay }, { v: "full", label: b.payFull, disabled: !canPrepay }]} />
        {!canPrepay && <p className="text-xs text-muted" data-testid="booking-prepay-blocked">{(o.price_vnd ?? 0) > 0 ? p.needPayout : p.needPrice}</p>}
        {v.payment_mode === "deposit" && (
          <div className="flex flex-wrap items-end gap-2">
            <Seg value={v.deposit_type ?? "percent"} label={p.depositKind} testid="booking-deposit-type" onChange={(x) => setV((s) => ({ ...s, deposit_type: x, deposit_value: x === "percent" ? 30 : 100000 }))}
              options={[{ v: "percent", label: p.depositPercent }, { v: "amount", label: p.depositAmount }]} />
            <input type="number" className={field + " w-32"} aria-label={p.depositValue} min={v.deposit_type === "percent" ? 10 : 1000} max={v.deposit_type === "percent" ? 100 : undefined}
              step={v.deposit_type === "percent" ? 5 : 1000} value={v.deposit_value ?? ""} onChange={(e) => set("deposit_value", Number(e.target.value))} data-testid="booking-deposit-value" />
          </div>
        )}
        {v.payment_mode !== "at_studio" && <>
          {example != null && <p className="text-xs font-medium text-forest" data-testid="booking-deposit-example">{fill(p.exampleDue, { amount: `${example.toLocaleString("vi-VN")}₫` })}</p>}
          {v.mode === "instant" ? <>
            <label className="block space-y-1"><span className="text-xs font-semibold text-muted">{b.holdLabel}</span>
              <input type="number" min={5} max={60} className={field + " w-28"} value={v.hold_min} onChange={(e) => set("hold_min", Number(e.target.value))} data-testid="booking-hold" /></label>
            <p className="text-xs text-muted">{b.holdHint}</p>
          </> : <>
            <label className="block space-y-1"><span className="text-xs font-semibold text-muted">{p.payWindow}</span>
              <input type="number" min={10} max={1440} className={field + " w-28"} value={v.pay_window_min} onChange={(e) => set("pay_window_min", Number(e.target.value))} data-testid="booking-pay-window" /></label>
            <p className="text-xs text-muted">{p.payWindowHint}</p>
          </>}
        </>}
      </div>
      <div className="space-y-1.5"><span className={lbl}>{b.freeCancelLabel}</span>
        <Seg value={customCancel ? -1 : v.free_cancel_hours} label={b.freeCancelLabel} testid="booking-free-cancel"
          onChange={(x) => { if (x === -1) setCustomCancel(true); else { setCustomCancel(false); set("free_cancel_hours", x); } }}
          options={[{ v: 2, label: hrs(2) }, { v: 12, label: hrs(12) }, { v: 24, label: hrs(24) }, { v: -1, label: b.custom }]} />
        {customCancel && <input type="number" min={0} max={168} className={field + " w-28"} aria-label={b.freeCancelLabel} value={v.free_cancel_hours} onChange={(e) => set("free_cancel_hours", Number(e.target.value))} />}
      </div>
      <div className="space-y-1.5"><span className={lbl}>{b.replyLabel}</span>
        <Seg value={v.reply_hours} label={b.replyLabel} testid="booking-reply" onChange={(x) => set("reply_hours", x)} options={[{ v: 2, label: hrs(2) }, { v: 12, label: hrs(12) }, { v: 24, label: hrs(24) }]} />
        <p className="text-xs text-muted">{b.replyHint}</p>
      </div>
      <label className="block space-y-1.5"><span className={lbl}>{b.cutoffLabel}</span>
        <input type="number" min={0} max={72} className={field + " w-28"} value={v.cutoff_hours} onChange={(e) => set("cutoff_hours", Number(e.target.value))} data-testid="booking-cutoff" /></label>
      <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-[12.5px] text-[#5f4a0f]">{b.stepNote}</p>
      <div className="flex items-center gap-3">
        <Button disabled={busy || !valid} onClick={async () => { if (await run(() => setBookingSettings(sb, est, o.offer_key, toSave))) setOk(true); }} data-testid="booking-settings-save">{b.save}</Button>
        {ok && <span className="text-sm text-forest" role="status" data-testid="booking-settings-saved">{b.saved}</span>}
      </div>
      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </div>
  );
}
