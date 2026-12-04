"use client";
/**
 * D189 · B1 customer booking sheet. Opened by tapping a weekly class time on a studio's page when the studio takes
 * booking requests for that class. The customer picks the date (next occurrences in the coming 2 weeks), people,
 * first time, a note and (optionally) shares their phone; nothing is paid online ("pay at the studio · not guaranteed
 * until confirmed"). Signing in is required (the shared AuthPanel). The database re-checks every rule.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Minus, Plus } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/shell/auth-provider";
import { AuthPanel } from "@/components/auth/auth-forms";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";
import { bookingDict } from "@/lib/i18n/booking-dict";
import { fill } from "@/lib/i18n/partner-dict";
import type { PartnerOffer } from "@/lib/partner/content";
import { bookingErrorCode, requestBooking, type BookingResult, type FirstVisitOffer, type OfferBooking } from "@/lib/booking/api";
import { dateLabel, hcmcDate, takenAt, timeLabel, upcomingOccurrences, weekOf, whenLabel, type Taken } from "@/lib/booking/slots";
import { amountDue, discountPct } from "@/lib/booking/payment";
import { payDict } from "@/lib/i18n/pay-dict";
import { cn } from "@/lib/utils";
import { unitLabel } from "@/lib/i18n/unit";

const vnd = (n: number) => n.toLocaleString("vi-VN");
const field = "h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-forest/40";
const MIN = 60 * 1000;

/** D199: `firstVisit` books the business's first-visit offer on this class (always prepaid, 1 person). */
export interface BookingPick { offer: PartnerOffer; booking: OfferBooking; slot: string; firstVisit?: FirstVisitOffer }

export function BookingSheet({ est, pick, taken, isSample, onClose }: { est: string; pick: BookingPick | null; taken: Taken[]; isSample?: boolean; onClose: () => void }) {
  const { locale } = useT();
  const b = bookingDict(locale);
  return (
    <Sheet open={Boolean(pick)} onOpenChange={(o) => { if (!o) onClose(); }} title={pick?.firstVisit ? payDict(locale).fvSheetTitle : pick?.booking.mode === "instant" ? b.sheetTitleInstant : b.sheetTitle}>
      {pick && <SheetBody key={`${pick.booking.offer_key}:${pick.slot}:${pick.firstVisit ? "fv" : ""}`} est={est} pick={pick} taken={taken} isSample={isSample} />}
    </Sheet>
  );
}

function SheetBody({ est, pick, taken, isSample }: { est: string; pick: BookingPick; taken: Taken[]; isSample?: boolean }) {
  const { locale } = useT();
  const b = bookingDict(locale);
  const p = payDict(locale);
  const { user, status } = useAuth();
  const qc = useQueryClient();
  const { offer, booking: ob, slot, firstVisit: fv } = pick;
  const dates = useMemo(() => upcomingOccurrences(slot, new Date(), 14, ob.cutoff_hours), [slot, ob.cutoff_hours]);
  // D199: a first-visit offer counts its own places per week and only runs between its dates.
  const fvLeft = (at: Date) => fv ? fv.spots_per_week - (fv.used.find((u) => u.week === weekOf(at))?.n ?? 0) : Infinity;
  const fvIn = (at: Date) => !fv || (hcmcDate(at) >= fv.starts_on && hcmcDate(at) <= fv.ends_on);
  const left = (at: Date) => (fvIn(at) ? Math.min(ob.spots - takenAt(taken, ob.offer_key, at), fvLeft(at) > 0 ? Infinity : 0) : 0);
  const [at, setAt] = useState<Date | null>(() => dates.find((d) => left(d) > 0) ?? null);
  const [party, setParty] = useState(1);
  const [first, setFirst] = useState(false);
  const [note, setNote] = useState("");
  const [share, setShare] = useState(false);
  const [phone, setPhone] = useState(user?.phone ? `+${user.phone.replace(/^\+/, "")}` : "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ code: string; status: BookingResult["status"] } | null>(null);
  const [now] = useState(() => Date.now());

  if (status === "loading") return <p className="text-sm text-muted">…</p>;
  if (!user) return (
    <div className="space-y-3" data-testid="booking-signin">
      <p className="font-medium">{b.signInToBook}</p>
      <AuthPanel next={typeof window === "undefined" ? "/" : window.location.pathname + window.location.search} />
    </div>
  );
  if (done) return (
    <div className="space-y-3 text-center" data-testid="booking-sent" data-status={done.status}>
      <CheckCircle2 className="mx-auto size-10 text-forest" aria-hidden />
      <h3 className="font-display text-2xl text-forest">{fill(done.status === "confirmed" ? b.bookedTitle : done.status === "held" ? b.heldTitle : b.sent, { code: done.code })}</h3>
      <p className="text-sm text-muted">{done.status === "confirmed" ? b.bookedBody : done.status === "held" ? fill(b.heldBody, { min: String(ob.hold_min ?? 15) }) : b.sentBody}</p>
      <Button asChild className="w-full"><Link href="/bookings/" data-testid="booking-to-mine">{done.status === "held" ? b.payNowBtn : b.toMyBookings}</Link></Button>
    </div>
  );
  const instant = ob.mode === "instant";

  const end = at ? new Date(at.getTime() + (offer.duration_min ?? 60) * MIN) : null;
  const room = at ? left(at) : 0;
  const deadline = at ? new Date(Math.min(now + ob.reply_hours * 60 * MIN, at.getTime() - ob.cutoff_hours * 60 * MIN)) : null;
  const phoneOk = !share || /^\+?[0-9 .-]{8,20}$/.test(phone.trim());
  const unit = fv ? fv.price_vnd : ob.price_vnd ?? offer.price_vnd ?? null;
  const due = unit != null && unit > 0 ? (fv ? unit : amountDue(ob.payment_mode, unit, party, { type: ob.deposit_type, value: ob.deposit_value })) : null;
  const dueText = due != null ? `${vnd(due)}₫` : "";
  const maxParty = fv ? 1 : Math.min(room, 20);
  const send = async () => {
    if (!at) return;
    setBusy(true); setErr("");
    try {
      const r = await requestBooking(getSupabase()!, { est, offerKey: ob.offer_key, slot: at, party, firstTime: first, note, sharePhone: share, phone, firstVisit: Boolean(fv) });
      setDone({ code: r.code, status: r.status ?? "requested" });
      await qc.invalidateQueries({ queryKey: ["booking-facts", est] });
      await qc.invalidateQueries({ queryKey: ["my-bookings"] });
    } catch (e) { setErr(b.errors[bookingErrorCode((e as Error).message)] ?? b.errors.unknown); } finally { setBusy(false); }
  };
  const row = "flex items-center justify-between gap-3 border-b border-line/70 py-2 text-sm last:border-0";
  return (
    <div className="space-y-3" data-testid="booking-sheet">
      {isSample && <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-xs text-[#5f4a0f]">{b.sampleNote}</p>}
      <div>
        <div className={row}><span className="text-muted">{b.klass}</span><strong className="text-right font-medium">{offer.title}</strong></div>
        <div className="border-b border-line/70 py-2 text-sm">
          <span className="text-muted">{b.date}</span>
          {dates.length === 0 ? <p className="mt-1 text-sm text-muted">{b.noDates}</p> : (
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={b.date}>
              {dates.map((d) => { const l = left(d); const on = at?.getTime() === d.getTime(); return (
                <button key={d.toISOString()} type="button" role="radio" aria-checked={on} disabled={l <= 0} onClick={() => { setAt(d); setParty(1); }}
                  className={cn("min-h-11 rounded-xl border px-3 py-1.5 text-left text-sm", on ? "border-forest bg-forest text-paper" : "border-line bg-paper", l <= 0 && "opacity-50")}
                  data-testid="booking-date" data-at={d.toISOString()}>
                  <span className="block font-medium">{dateLabel(d, locale)} · {timeLabel(d)}</span>
                  <span className={cn("block text-[11px]", on ? "text-paper/80" : "text-muted")}>{!fvIn(d) ? p.fvOutside : fv && fvLeft(d) <= 0 ? p.fvFullWeek : l <= 0 ? b.full : fill(b.left, { n: String(l) })}</span>
                </button>); })}
            </div>
          )}
        </div>
        {at && <div className={row}><span className="text-muted">{b.when}</span><strong className="font-medium" data-testid="booking-when">{whenLabel(at, end, locale)}</strong></div>}
        <div className={row}><span className="text-muted">{b.party}</span>
          <span className="flex items-center gap-3">
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-full border border-line text-forest disabled:opacity-40" aria-label={b.fewer} disabled={party <= 1} onClick={() => setParty((p) => p - 1)}><Minus className="size-4" /></button>
            <strong data-testid="booking-party">{party}</strong>
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-full border border-line text-forest disabled:opacity-40" aria-label={b.more} disabled={party >= maxParty} onClick={() => setParty((p) => p + 1)}><Plus className="size-4" /></button>
          </span>
        </div>
        <div className={row}><span className="text-muted">{b.price}</span>
          {fv ? <span className="text-right" data-testid="booking-fv-price"><strong className="font-semibold text-forest">{vnd(fv.price_vnd)}₫</strong> <s className="text-xs text-muted">{vnd(fv.published_price_vnd)}₫</s> <span className="text-xs font-semibold text-[#b06a00]">−{discountPct(fv.price_vnd, fv.published_price_vnd)}%</span></span>
          : offer.price_vnd === undefined ? <span className="text-muted">{b.priceUnpublished}</span>
            : <strong className="font-semibold text-forest">{vnd(offer.price_vnd)}₫{offer.unit && <span className="ml-1 text-xs font-normal text-muted">/ {unitLabel(offer.unit, locale)}</span>}</strong>}
        </div>
      </div>
      {!fv && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-forest" checked={first} onChange={(e) => setFirst(e.target.checked)} data-testid="booking-first" /> {b.firstTime}</label>}
      <input className={field} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder={b.note} aria-label={b.note} data-testid="booking-note" />
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-forest" checked={share} onChange={(e) => setShare(e.target.checked)} data-testid="booking-share-phone" /> {b.sharePhone}</label>
      {share && <input className={field} value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} placeholder={b.phone} aria-label={b.phone} data-testid="booking-phone" />}
      <p className="text-xs text-muted">{b.privacy}</p>
      {instant && due != null && (fv || ob.payment_mode !== "at_studio") ? (
        <div className="rounded-2xl bg-sage-soft px-3 py-2.5 text-[13px] leading-snug text-[#1d5a4f]" data-testid="booking-hold-note" data-amount={due}>
          <strong>{fill(b.holdNote, { min: String(ob.hold_min ?? 15), amount: dueText })}</strong>
          <span className="block">{b.holdBody}</span>
          {!fv && ob.payment_mode === "deposit" && <span className="block">{p.restAtStudio}</span>}
          {fv && <span className="block">{p.fvRules}</span>}
        </div>
      ) : instant ? (
        <div className="rounded-2xl bg-[#fff1c2] px-3 py-2.5 text-[13px] leading-snug text-[#5f4a0f]" data-testid="booking-instant-note">
          <strong>{b.instantAtStudio}</strong>
          <span className="block">{b.instantAtStudioBody}</span>
        </div>
      ) : due != null && (fv || ob.payment_mode !== "at_studio") ? (
        <div className="rounded-2xl bg-sage-soft px-3 py-2.5 text-[13px] leading-snug text-[#1d5a4f]" data-testid="booking-prepay-note" data-amount={due}>
          <strong>{fill(p.prepayNote, { amount: dueText, min: String(ob.pay_window_min ?? 30) })}</strong>
          <span className="block">{p.prepayBody}</span>
          {!fv && ob.payment_mode === "deposit" && <span className="block">{p.restAtStudio}</span>}
          {fv && <span className="block">{p.fvRules}</span>}
        </div>
      ) : (
      <div className="rounded-2xl bg-[#fff1c2] px-3 py-2.5 text-[13px] leading-snug text-[#5f4a0f]" data-testid="booking-pay-note">
        <strong>{b.payNote}</strong>
        {deadline && <span className="block">{fill(b.payNoteBody, { hours: String(ob.reply_hours), deadline: `${timeLabel(deadline)}, ${dateLabel(deadline, locale)}` })}</span>}
      </div>)}
      {err && <p className="text-sm text-[#8a3f26]" role="alert" data-testid="booking-error">{err}</p>}
      <Button className="h-12 w-full" disabled={!at || busy || !phoneOk || room < party} onClick={send} data-testid="booking-send" data-mode={ob.mode}>{!instant ? b.send : due != null && (fv || ob.payment_mode !== "at_studio") ? b.sendHold : b.sendInstant}</Button>
      <p className="text-center text-xs text-muted">{fill(b.cancelRule, { hours: String(ob.free_cancel_hours) })}</p>
    </div>
  );
}
