"use client";
/**
 * D189 · "My bookings" (B1 screens 2–4): the customer's booking requests with their status — waiting for the studio
 * (steps + reply deadline), a suggested time to accept or turn down, confirmed (code, pay at the studio, free-cancel
 * time, add to calendar, directions, cancel) — then past ones. Only the customer's own rows (RLS + my_bookings()).
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Check, Navigation } from "lucide-react";
import { getSupabase, supabaseEnabled } from "@/lib/supabase/client";
import { useAuth } from "@/components/shell/auth-provider";
import { AuthPanel } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";
import { bookingDict, type BookingStrings } from "@/lib/i18n/booking-dict";
import { fill } from "@/lib/i18n/partner-dict";
import { acceptSuggestion, bookingErrorCode, cancelBooking, myBookings, type Booking } from "@/lib/booking/api";
import { bookingIcs, dateLabel, freeCancelUntil, isOpenBooking, timeLabel, whenLabel } from "@/lib/booking/slots";
import { payDict } from "@/lib/i18n/pay-dict";
import { PayPanel } from "./pay-panel";
import { cn } from "@/lib/utils";
import { unitLabel } from "@/lib/i18n/unit";

const vnd = (n: number) => n.toLocaleString("vi-VN");
const card = "rounded-3xl border border-line/80 bg-paper p-5";
const btn2 = "h-11 w-full";

export function MyBookingsPage() {
  const { locale } = useT();
  const b = bookingDict(locale);
  const { user, status } = useAuth();
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 md:py-10" data-testid="my-bookings">
      <h1 className="font-display text-3xl text-forest md:text-4xl">{b.myTitle}</h1>
      <p className="text-sm text-muted">{b.myIntro}</p>
      {!supabaseEnabled || status === "disabled" ? <p className={card + " text-sm text-muted"}>{b.errors.not_authenticated}</p>
        : status === "loading" ? <p className="text-sm text-muted">…</p>
        : !user ? <section className={card} data-testid="my-bookings-signin"><div className="max-w-md"><AuthPanel next="/bookings/" /></div></section>
        : <List userId={user.id} b={b} />}
    </div>
  );
}

function List({ userId, b }: { userId: string; b: BookingStrings }) {
  const q = useQuery({ queryKey: ["my-bookings", userId], queryFn: () => myBookings(getSupabase()!) });
  const [now] = useState(() => Date.now());
  if (q.isLoading) return <p className="text-sm text-muted">…</p>;
  if (q.error) return <p className={card + " text-sm text-[#8a3f26]"} role="alert">{b.errors[bookingErrorCode(q.error.message)] ?? b.errors.unknown}</p>;
  const rows = q.data ?? [];
  if (!rows.length) return <p className={card + " text-sm text-muted"} data-testid="my-bookings-empty">{b.none}</p>;
  const upcoming = rows.filter((r) => isOpenBooking(r.status) && new Date(r.suggested_start ?? r.slot_start).getTime() > now - 2 * 60 * 60 * 1000)
    .sort((x, y) => x.slot_start.localeCompare(y.slot_start));
  const past = rows.filter((r) => !upcoming.includes(r));
  return (
    <>
      {upcoming.length > 0 && <section className="space-y-4"><h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{b.upcoming}</h2>{upcoming.map((r) => <BookingCard key={r.id} r={r} b={b} />)}</section>}
      <p className="rounded-2xl bg-sage-soft px-3 py-2 text-xs text-[#1d5a4f]">{b.noticeEmail}</p>
      {past.length > 0 && <section className="space-y-3"><h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{b.past}</h2>{past.map((r) => <BookingCard key={r.id} r={r} b={b} />)}</section>}
    </>
  );
}

const TONE: Record<string, string> = {
  requested: "bg-[#f3e6c6] text-[#6b4a10]", awaiting_payment: "bg-[#fde8e4] text-[#7a2e1f]", held: "bg-[#fde8e4] text-[#7a2e1f]", suggested: "bg-[#f3e6c6] text-[#6b4a10]", confirmed: "bg-forest text-paper", attended: "bg-sage-soft text-[#1d5a4f]",
};

function download(r: Booking) {
  const blob = new Blob([bookingIcs(r)], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `${r.code}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function BookingCard({ r, b }: { r: Booking; b: BookingStrings }) {
  const { locale } = useT();
  const p = payDict(locale);
  const qc = useQueryClient();
  const sb = getSupabase()!;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [asking, setAsking] = useState(false);
  const [now] = useState(() => Date.now());
  const start = new Date(r.slot_start), end = new Date(r.slot_end);
  const run = (fn: () => Promise<void>) => async () => {
    setBusy(true); setErr("");
    try { await fn(); await qc.invalidateQueries({ queryKey: ["my-bookings"] }); await qc.invalidateQueries({ queryKey: ["booking-facts", r.establishment_id] }); }
    catch (e) { setErr(b.errors[bookingErrorCode((e as Error).message)] ?? b.errors.unknown); } finally { setBusy(false); setAsking(false); }
  };
  const at = (d: Date) => `${timeLabel(d)}, ${dateLabel(d, locale)}`;
  const paidFull = r.paid_at != null && r.amount_due_vnd != null && r.price_vnd != null && r.amount_due_vnd >= r.price_vnd * r.party_size;
  const priceText = r.paid_at && r.amount_due_vnd != null
    ? fill(paidFull ? p.paid : p.paidRest, { amount: `${vnd(r.amount_due_vnd)}₫` })
    : r.price_vnd != null ? fill(b.atStudio, { price: `${vnd(r.price_vnd)}₫${r.price_unit ? ` / ${unitLabel(r.price_unit, locale)}` : ""}` }) : b.atStudioNoPrice;
  const due = r.amount_due_vnd != null ? `${vnd(r.amount_due_vnd)}₫` : null;
  const freeUntil = freeCancelUntil(start, r.free_cancel_hours);
  const late = r.status === "confirmed" && now > freeUntil.getTime();
  const open = isOpenBooking(r.status) && start.getTime() > now;
  const directions = !r.is_sample && r.lat != null && r.lon != null ? `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}` : null;
  const row = "flex justify-between gap-3 border-b border-line/60 py-1.5 text-sm last:border-0";
  return (
    <article className={cn(card, "space-y-3", r.status === "confirmed" && "border-2 border-forest/50", r.status === "suggested" && "border-2 border-[#c4923a]/60", !open && "opacity-80")}
      data-testid="my-booking" data-status={r.status} data-code={r.code}>
      <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", TONE[r.status] ?? "bg-ivory-deep text-muted")} data-testid="my-booking-status">
        {r.status === "confirmed" ? "✓ " : "● "}{b.status[r.status] ?? r.status}
      </span>
      {r.first_visit_offer && <span className="ml-1.5 inline-flex rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-semibold text-forest" data-testid="my-booking-first-visit">★ {p.fvBadge}</span>}
      <h3 className="font-display text-xl text-forest">{r.offer_title}</h3>
      <p className="text-[13px] text-muted">{r.establishment_name} · {r.status === "suggested" ? <s>{whenLabel(start, end, locale)}</s> : whenLabel(start, end, locale)} · {fill(b.people, { n: String(r.party_size) })}</p>

      {r.status === "requested" && (
        <ol className="space-y-2.5 text-[13px]">
          <li className="flex gap-2.5"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] text-paper"><Check className="size-3" /></span><span><strong>{b.sentAt}</strong><br /><span className="text-muted">{at(new Date(r.created_at))}</span></span></li>
          <li className="flex gap-2.5"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px]">2</span><span><strong>{b.studioConfirms}</strong><br /><span className="text-muted">{fill(b.studioBy, { time: at(new Date(r.reply_deadline)) })}</span></span></li>
          <li className="flex gap-2.5"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[11px]">3</span><strong>{due ? fill(p.step3Pay, { amount: due }) : b.attendPay}</strong></li>
        </ol>
      )}

      {(r.status === "awaiting_payment" || r.status === "held") && <PayPanel r={r} />}
      {r.status === "expired" && r.pay_deadline && <p className="rounded-2xl bg-[#fde8e4] px-3 py-2 text-xs text-[#7a2e1f]" data-testid="my-booking-pay-expired">{p.payLate}</p>}

      {r.status === "suggested" && r.suggested_start && (
        <div className="space-y-2">
          <div className="rounded-2xl bg-sage-soft px-3 py-2.5 text-sm text-[#1d5a4f]" data-testid="my-booking-suggestion">
            <strong>{fill(b.suggestedTitle, { when: whenLabel(new Date(r.suggested_start), r.suggested_end ? new Date(r.suggested_end) : null, locale) })}</strong>
            {r.studio_message && <span className="block text-[13px]">“{r.studio_message}”</span>}
          </div>
          <Button className={btn2} disabled={busy} onClick={run(() => acceptSuggestion(sb, r.id, true))} data-testid="my-booking-accept">{b.acceptNew}</Button>
          <Button className={btn2} variant="outline" disabled={busy} onClick={run(() => acceptSuggestion(sb, r.id, false))} data-testid="my-booking-reject">{b.rejectNew}</Button>
        </div>
      )}

      {r.studio_message && r.status !== "suggested" && <p className="text-[13px]"><span className="text-muted">{b.studioMessage}:</span> “{r.studio_message}”</p>}

      {(r.status === "confirmed" || r.status === "attended") && (
        <div>
          <div className={row}><span className="text-muted">{b.code}</span><strong className="font-medium tracking-wider" data-testid="my-booking-code">{r.code}</strong></div>
          <div className={row}><span className="text-muted">{b.payment}</span><strong className="font-medium" data-testid="my-booking-payment">{priceText}</strong></div>
          {r.status === "confirmed" && <div className={row}><span className="text-muted">{b.freeCancel}</span><span>{fill(b.freeCancelBefore, { time: at(freeUntil) })}</span></div>}
        </div>
      )}
      {r.status === "confirmed" && r.paid_at && <p className="text-xs text-muted">{p.refundRule}</p>}
      {r.status === "confirmed" && open && <>
        {!r.paid_at && <p className="rounded-2xl bg-[#fff1c2] px-3 py-2 text-xs text-[#5f4a0f]" data-testid="my-booking-not-guaranteed">{r.instant ? b.instantAtStudio : b.notGuaranteed}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-11" onClick={() => download(r)} data-testid="my-booking-ics"><CalendarPlus /> {b.addToCalendar}</Button>
          {directions ? <Button asChild variant="outline" className="h-11"><a href={directions} target="_blank" rel="noreferrer" data-testid="my-booking-directions"><Navigation /> {b.directions}</a></Button>
            : <Button variant="outline" className="h-11" disabled><Navigation /> {b.directions}</Button>}
        </div>
      </>}

      {open && r.status !== "suggested" && (asking ? (
        <div className="space-y-2 rounded-2xl bg-ivory-deep/60 p-3 text-sm" role="alertdialog" aria-label={b.confirmCancel}>
          <p className="font-medium">{b.confirmCancel}</p>
          {late && <p className="text-xs text-[#8a3f26]">{b.lateCancel}</p>}
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-[#9a3a24]" disabled={busy} onClick={run(() => cancelBooking(sb, r.id))} data-testid="my-booking-cancel-yes">{r.status === "requested" ? b.cancelRequest : b.cancelBooking}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>{b.cancel}</Button>
          </div>
        </div>
      ) : <Button variant="outline" className={btn2 + " text-[#9a3a24]"} onClick={() => setAsking(true)} data-testid="my-booking-cancel">{r.status === "requested" ? b.cancelRequest : b.cancelBooking}</Button>)}

      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </article>
  );
}
