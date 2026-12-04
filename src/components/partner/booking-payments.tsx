"use client";
/**
 * D199 · studio side of prepaid bookings in the "Đặt chỗ / Bookings" tab:
 *   • Payment due — bookings the studio accepted that wait for the customer's transfer, with "Đã nhận tiền / Received"
 *     (also for a late transfer while the class has room). Auto-confirm from a payment webhook needs PO approval (seam).
 *   • Payout account — the studio's own bank (NAPAS BIN list), account number and name. Owners write; owners and
 *     managers read it through payout_account(); never public.
 *   • First-visit offer — class, offer price (below the published price, rule 1), places per week, dates.
 *   • D205 · Auto-confirm when the money arrives — the studio's own SePay account calls K's payment-webhook with a
 *     per-studio API key (shown once). Off by default; owners turn it on; "Received" stays as the fallback.
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSupabase, SUPABASE_URL } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/use-t";
import type { BookingStrings } from "@/lib/i18n/booking-dict";
import { payDict } from "@/lib/i18n/pay-dict";
import { fill } from "@/lib/i18n/partner-dict";
import {
  autoConfirmSettings, bookingErrorCode, firstVisitDiscountCap, markPaid, myFirstVisitOffer, newWebhookKey, paymentWebhookUrl, payoutAccount, setAutoConfirm,
  setFirstVisitOffer, setPayoutAccount, type Booking, type OfferBooking, type PayoutAccount,
} from "@/lib/booking/api";
import { accountHolder, discountPct, offerPriceProblem, transferMessage } from "@/lib/booking/payment";
import { dateLabel, hcmcDate, timeLabel, whenLabel } from "@/lib/booking/slots";
import { BANKS } from "@/lib/payments/banks";
import { card, field } from "./partner-common";

const small = "text-[12px] font-semibold uppercase tracking-[0.1em] text-forest";
const lbl = "text-xs font-semibold text-muted";
const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

function useAct(b: BookingStrings) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr("");
    try {
      await fn();
      await Promise.all(["partner-bookings", "booking-facts", "booking-badges", "payout-account", "first-visit", "auto-confirm"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
      return true;
    } catch (e) { setErr(b.errors[bookingErrorCode((e as Error).message)] ?? b.errors.unknown); return false; } finally { setBusy(false); }
  };
  return { busy, err, run };
}

export function usePayout(est: string) {
  return useQuery({ queryKey: ["payout-account", est], queryFn: () => payoutAccount(getSupabase()!, est), enabled: Boolean(est) });
}

/** Bookings the studio accepted that wait for the money, plus recent unpaid expiries a late transfer can still save. */
export function PaymentsDue({ rows, b }: { rows: Booking[]; b: BookingStrings }) {
  const { locale } = useT();
  const p = payDict(locale);
  const { busy, err, run } = useAct(b);
  const [now] = useState(() => Date.now());
  const due = rows.filter((r) => r.status === "awaiting_payment" || r.status === "held");  // D197: Book now holds too
  const late = rows.filter((r) => r.status === "expired" && r.pay_deadline && !r.paid_at && new Date(r.slot_start).getTime() > now);
  const at = (iso: string) => `${timeLabel(new Date(iso))}, ${dateLabel(new Date(iso), locale)}`;
  const item = (r: Booking, isLate: boolean) => (
    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 py-2.5 text-sm last:border-0" data-testid="booking-due" data-code={r.code} data-status={r.status}>
      <span className="min-w-0">
        <strong className="font-medium">{r.customer_name}</strong> · {r.code}{r.first_visit_offer && <> · <Badge tone="ochre">★ {p.fvBadge}</Badge></>}
        <span className="block text-[13px]">{r.offer_title} · {whenLabel(new Date(r.slot_start), new Date(r.slot_end), locale)} · {fill(b.people, { n: String(r.party_size) })}</span>
        <span className="block text-[13px] font-medium" data-testid="booking-due-amount">{fill(p.dueLine, { amount: vnd(r.amount_due_vnd ?? 0), message: transferMessage(r.code) })}</span>
        {r.pay_deadline && !isLate && <span className="block text-xs text-muted">{fill(p.dueBy, { time: at(r.pay_deadline) })}</span>}
        {r.customer_paid_at && <span className="block text-xs font-medium text-[#1d5a4f]" data-testid="booking-due-told">{fill(p.customerSaysPaid, { time: at(r.customer_paid_at) })}</span>}
      </span>
      <Button size="sm" disabled={busy} onClick={() => run(() => markPaid(getSupabase()!, r.id))} data-testid="booking-received">{p.received}</Button>
    </li>
  );
  return (
    <section className={card} data-testid="booking-payments-due">
      <p className={small}>{p.dueTitle}</p>
      {due.length === 0 ? <p className="mt-2 text-sm text-muted">{p.noDue}</p> : <ul className="mt-1">{due.map((r) => item(r, false))}</ul>}
      <p className="mt-2 text-xs text-muted">{p.receivedHint}</p>
      {late.length > 0 && <>
        <p className={small + " mt-4"}>{p.lateTitle}</p>
        <ul className="mt-1">{late.map((r) => item(r, true))}</ul>
        <p className="text-xs text-muted">{p.lateHint}</p>
      </>}
      <p className="mt-2 text-xs text-muted">{p.autoSeam}</p>
      {err && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </section>
  );
}

/** The studio's own bank account for VietQR. Owners edit; managers see it read-only. */
export function PayoutCard({ est, owner, b }: { est: string; owner: boolean; b: BookingStrings }) {
  const { locale } = useT();
  const p = payDict(locale);
  const q = usePayout(est);
  if (q.isLoading) return <p className="text-sm text-muted">…</p>;
  return <PayoutForm key={q.data?.updated_at ?? "none"} est={est} owner={owner} b={b} p={p} acc={q.data ?? null} />;
}

function PayoutForm({ est, owner, b, p, acc }: { est: string; owner: boolean; b: BookingStrings; p: ReturnType<typeof payDict>; acc: PayoutAccount | null }) {
  const { busy, err, run } = useAct(b);
  const [bin, setBin] = useState(acc?.bank_bin ?? "");
  const [account, setAccount] = useState(acc?.account_no ?? "");
  const [holder, setHolder] = useState(acc?.account_name ?? "");
  const [ok, setOk] = useState(false);
  const valid = /^\d{6}$/.test(bin) && /^[0-9A-Za-z]{4,19}$/.test(account.trim()) && /^[A-Z0-9 .-]{2,50}$/.test(accountHolder(holder));
  return (
    <section className={card + " space-y-3"} data-testid="payout-card" data-set={Boolean(acc)}>
      <p className={small}>{p.payoutTitle}</p>
      <p className="text-xs text-muted">{p.payoutIntro}</p>
      {!acc && <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-xs text-[#5f4a0f]" data-testid="payout-none">{p.payoutNone}</p>}
      <label className="block space-y-1"><span className={lbl}>{p.bank}</span>
        <select className={field} value={bin} disabled={!owner} onChange={(e) => { setOk(false); setBin(e.target.value); }} data-testid="payout-bank">
          <option value="">{p.bankPick}</option>
          {BANKS.map((x) => <option key={x.bin} value={x.bin}>{x.short} · {x.name}</option>)}
        </select></label>
      <label className="block space-y-1"><span className={lbl}>{p.account}</span>
        <input className={field} inputMode="numeric" value={account} disabled={!owner} maxLength={19} onChange={(e) => { setOk(false); setAccount(e.target.value); }} data-testid="payout-account" /></label>
      <label className="block space-y-1"><span className={lbl}>{p.holder}</span>
        <input className={field} value={holder} disabled={!owner} maxLength={60} onChange={(e) => { setOk(false); setHolder(e.target.value); }} onBlur={() => setHolder(accountHolder(holder))} data-testid="payout-holder" />
        <span className="block text-xs text-muted">{p.holderHint}</span></label>
      {owner ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy || !valid} onClick={async () => { if (await run(() => setPayoutAccount(getSupabase()!, est, { bin, account, holder: accountHolder(holder) }))) setOk(true); }} data-testid="payout-save">{p.payoutSave}</Button>
          {acc && <Button variant="outline" className="text-[#9a3a24]" disabled={busy} onClick={() => run(() => setPayoutAccount(getSupabase()!, est, null))} data-testid="payout-remove">{p.payoutRemove}</Button>}
          {ok && <span className="text-sm text-forest" role="status" data-testid="payout-saved">{p.payoutSaved}</span>}
        </div>
      ) : <p className="text-xs text-muted">{p.payoutOwnerOnly}</p>}
      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </section>
  );
}

/** First-visit offer editor (one per business). */
export function FirstVisitEditor({ est, offers, b }: { est: string; offers: OfferBooking[]; b: BookingStrings }) {
  const q = useQuery({ queryKey: ["first-visit", est], queryFn: () => myFirstVisitOffer(getSupabase()!, est), enabled: Boolean(est) });
  const cap = useQuery({ queryKey: ["first-visit-cap"], queryFn: () => firstVisitDiscountCap(getSupabase()!) });
  if (q.isLoading || cap.isLoading) return <p className="text-sm text-muted">…</p>;
  return <FirstVisitForm key={q.data ? `${q.data.offer_key}:${q.data.price_vnd}:${q.data.active}` : "none"} est={est} offers={offers} b={b} saved={q.data ?? null} cap={cap.data ?? null} />;
}

function FirstVisitForm({ est, offers, b, saved, cap }: { est: string; offers: OfferBooking[]; b: BookingStrings; saved: Awaited<ReturnType<typeof myFirstVisitOffer>>; cap: number | null }) {
  const { locale } = useT();
  const p = payDict(locale);
  const { busy, err, run } = useAct(b);
  const eligible = offers.filter((o) => o.mode !== "off" && o.has_times && (o.price_vnd ?? 0) > 0);
  const [[today, in30]] = useState(() => [hcmcDate(new Date()), hcmcDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))]);
  const [picked, setOkey] = useState(saved?.offer_key ?? "");
  // the first eligible class until the owner picks one (booking may be turned on after this form first rendered)
  const okey = eligible.some((o) => o.offer_key === picked) ? picked : eligible[0]?.offer_key ?? "";
  const [price, setPrice] = useState(saved ? String(saved.price_vnd) : "");
  const [perWeek, setPerWeek] = useState(saved ? String(saved.spots_per_week) : "3");
  const [from, setFrom] = useState(saved?.starts_on ?? today);
  const [to, setTo] = useState(saved?.ends_on ?? in30);
  const [ok, setOk] = useState(false);
  const cls = offers.find((o) => o.offer_key === okey);
  const n = Number(price);
  const problem = cls ? offerPriceProblem(n, cls.price_vnd, cap) : "price_unpublished";
  const valid = !problem && Number(perWeek) >= 1 && Number(perWeek) <= 50 && from && to && to >= from;
  return (
    <section className={card + " space-y-3"} data-testid="first-visit-editor" data-live={Boolean(saved?.active && saved.live)}>
      <p className={small}>★ {p.fvEditor}</p>
      <p className="text-xs text-muted">{p.fvEditorIntro}</p>
      {cap != null && <p className="text-xs font-medium" data-testid="first-visit-cap" data-cap={cap}>{fill(p.fvCap, { pct: String(cap) })}</p>}
      {saved?.active && <p className={saved.live ? "text-xs font-medium text-forest" : "text-xs text-[#8a3f26]"} data-testid="first-visit-status">{saved.live ? p.fvLive : p.fvNotLive}</p>}
      {eligible.length === 0 ? <p className="text-sm text-muted">{p.fvNeedClass}</p> : <>
        <label className="block space-y-1"><span className={lbl}>{p.fvClass}</span>
          <select className={field} value={okey} onChange={(e) => { setOk(false); setOkey(e.target.value); }} data-testid="first-visit-class">
            {eligible.map((o) => <option key={o.offer_key} value={o.offer_key}>{o.title} · {vnd(o.price_vnd ?? 0)}</option>)}
          </select></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1"><span className={lbl}>{p.fvPrice}</span>
            <input type="number" min={1000} step={1000} className={field} value={price} onChange={(e) => { setOk(false); setPrice(e.target.value); }} data-testid="first-visit-price" /></label>
          <label className="block space-y-1"><span className={lbl}>{p.fvPerWeek}</span>
            <input type="number" min={1} max={50} className={field} value={perWeek} onChange={(e) => { setOk(false); setPerWeek(e.target.value); }} data-testid="first-visit-per-week" /></label>
          <label className="block space-y-1"><span className={lbl}>{p.fvFrom}</span>
            <input type="date" className={field} value={from} onChange={(e) => { setOk(false); setFrom(e.target.value); }} data-testid="first-visit-from" /></label>
          <label className="block space-y-1"><span className={lbl}>{p.fvTo}</span>
            <input type="date" className={field} value={to} min={from} onChange={(e) => { setOk(false); setTo(e.target.value); }} data-testid="first-visit-to" /></label>
        </div>
        {cls?.price_vnd && price && (problem
          ? <p className="text-xs text-[#8a3f26]" data-testid="first-visit-problem">{p.errors[problem]}</p>
          : <p className="text-sm font-medium text-forest" data-testid="first-visit-preview">{fill(p.fvPreview, { price: vnd(n), published: vnd(cls.price_vnd), pct: String(discountPct(n, cls.price_vnd)) })}</p>)}
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy || !valid} onClick={async () => { if (await run(() => setFirstVisitOffer(getSupabase()!, est, { offer_key: okey, price_vnd: n, spots_per_week: Number(perWeek), starts_on: from, ends_on: to }))) setOk(true); }} data-testid="first-visit-save">{p.fvSave}</Button>
          {saved?.active && <Button variant="outline" disabled={busy} onClick={() => run(() => setFirstVisitOffer(getSupabase()!, est, null))} data-testid="first-visit-off">{p.fvOff}</Button>}
          {ok && <span className="text-sm text-forest" role="status" data-testid="first-visit-saved">{p.fvSaved}</span>}
        </div>
      </>}
      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </section>
  );
}

/** D205 · "Tự xác nhận khi tiền về": SePay → payment-webhook, per-studio key, off by default. */
export function AutoConfirmCard({ est, owner, b }: { est: string; owner: boolean; b: BookingStrings }) {
  const { locale } = useT();
  const p = payDict(locale);
  const { busy, err, run } = useAct(b);
  const q = useQuery({ queryKey: ["auto-confirm", est], queryFn: () => autoConfirmSettings(getSupabase()!, est), enabled: Boolean(est) });
  const payout = usePayout(est);
  const [key, setKey] = useState("");
  const [copied, setCopied] = useState("");
  const url = paymentWebhookUrl(SUPABASE_URL);
  const s = q.data;
  if (q.isLoading || !s) return <p className="text-sm text-muted">…</p>;
  const copy = (what: string, v: string) => { void navigator.clipboard?.writeText(v).catch(() => undefined); setCopied(what); };
  const at = (iso: string) => `${timeLabel(new Date(iso))}, ${dateLabel(new Date(iso), locale)}`;
  return (
    <section className={card + " space-y-3"} data-testid="auto-confirm-card" data-enabled={s.enabled}>
      <div className="flex items-center justify-between gap-2">
        <p className={small}>{p.acTitle}</p>
        <Badge tone={s.enabled ? "forest" : "neutral"} data-testid="auto-confirm-state">{s.enabled ? p.acOn : p.acOff}</Badge>
      </div>
      <p className="text-xs text-muted">{p.acIntro}</p>
      <ol className="list-decimal space-y-1 pl-5 text-[13px]">{p.acSteps.map((t) => <li key={t}>{t}</li>)}</ol>
      <div className="space-y-1">
        <span className={lbl}>{p.acUrl}</span>
        <div className="flex items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg bg-[#f3f1ea] px-2 py-1.5 text-xs" data-testid="auto-confirm-url">{url}</code>
          <Button size="sm" variant="outline" onClick={() => copy("url", url)} data-testid="auto-confirm-copy-url">{copied === "url" ? p.copied : p.copy}</Button>
        </div>
      </div>
      <div className="space-y-1">
        <span className={lbl}>{p.acKey}</span>
        {key ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-lg bg-[#fff1c2] px-2 py-1.5 text-xs" data-testid="auto-confirm-key">{key}</code>
              <Button size="sm" variant="outline" onClick={() => copy("key", key)} data-testid="auto-confirm-copy-key">{copied === "key" ? p.copied : p.copy}</Button>
            </div>
            <p className="text-xs font-medium text-[#8a3f26]">{p.acKeyShown}</p>
          </div>
        ) : <p className="text-xs text-muted" data-testid="auto-confirm-key-hint">{s.has_key && s.key_hint ? fill(p.acKeyHint, { hint: s.key_hint }) : p.acNoKey}</p>}
      </div>
      {owner ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={busy} onClick={() => run(async () => { setKey(await newWebhookKey(getSupabase()!, est)); })} data-testid="auto-confirm-new-key">{p.acNewKey}</Button>
          {s.enabled
            ? <Button variant="outline" disabled={busy} onClick={() => run(() => setAutoConfirm(getSupabase()!, est, false))} data-testid="auto-confirm-off">{p.acTurnOff}</Button>
            : <Button disabled={busy || !payout.data || !s.has_key} onClick={() => run(() => setAutoConfirm(getSupabase()!, est, true))} data-testid="auto-confirm-on">{p.acTurnOn}</Button>}
          {!s.enabled && !payout.data && <span className="text-xs text-muted" data-testid="auto-confirm-need-payout">{p.acNeedPayout}</span>}
          {!s.enabled && payout.data && !s.has_key && <span className="text-xs text-muted" data-testid="auto-confirm-need-key">{p.acNeedKey}</span>}
        </div>
      ) : <p className="text-xs text-muted">{p.acOwnerOnly}</p>}
      <p className="text-xs text-muted" data-testid="auto-confirm-last">{s.last_event
        ? fill(p.acLast, { time: at(s.last_event.at), outcome: p.acOutcome[s.last_event.outcome] ?? s.last_event.outcome })
        : p.acNever}</p>
      <p className="text-xs text-muted">{p.acCost}</p>
      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </section>
  );
}
