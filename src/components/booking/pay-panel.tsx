"use client";
/**
 * D192 · "Pay to secure your place": a booking the studio accepted waits for the customer's transfer. VietQR to the
 * studio's OWN account (amount + booking code as the transfer message), drawn in the browser (src/lib/payments), the
 * same details as text with copy buttons, a countdown to the deadline, and "I've paid" (only tells the studio; the
 * studio still taps "Received"). K's never holds the money. Payment-webhook auto-confirm is a PO-approval seam.
 */
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";
import { useT } from "@/lib/i18n/use-t";
import { payDict } from "@/lib/i18n/pay-dict";
import { bookingDict } from "@/lib/i18n/booking-dict";
import { fill } from "@/lib/i18n/partner-dict";
import { bookingErrorCode, bookingPayment, customerPaid, type Booking } from "@/lib/booking/api";
import { countdown } from "@/lib/booking/payment";
import { dateLabel, timeLabel } from "@/lib/booking/slots";
import { vietQrPayload } from "@/lib/payments/vietqr";
import { bankByBin } from "@/lib/payments/banks";

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;

function CopyRow({ label, value, copyText, testid }: { label: string; value: string; copyText?: string; testid: string }) {
  const { locale } = useT();
  const p = payDict(locale);
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 border-b border-line/60 py-1.5 text-sm last:border-0">
      <span className="text-muted">{label}</span>
      <span className="flex min-w-0 items-center gap-1">
        <strong className="truncate font-medium" data-testid={testid}>{value}</strong>
        <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full text-xs text-forest hover:bg-sage-soft"
          aria-label={`${p.copy} ${label}`} onClick={async () => { try { await navigator.clipboard.writeText(copyText ?? value); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* clipboard blocked */ } }}>
          <Copy className="size-3.5" aria-hidden /> {done ? p.copied : p.copy}
        </button>
      </span>
    </div>
  );
}

export function PayPanel({ r }: { r: Booking }) {
  const { locale } = useT();
  const p = payDict(locale);
  const b = bookingDict(locale);
  const qc = useQueryClient();
  const sb = getSupabase()!;
  const q = useQuery({ queryKey: ["booking-payment", r.id], queryFn: () => bookingPayment(sb, r.id), retry: false });
  const [now, setNow] = useState(() => new Date());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const pay = q.data;
  const payload = useMemo(() => {
    if (!pay) return null;
    try { return vietQrPayload({ bin: pay.bank_bin, account: pay.account_no, amount: pay.amount_vnd, note: pay.message }); } catch { return null; }
  }, [pay]);
  if (q.isLoading) return <p className="text-sm text-muted">…</p>;
  if (q.error || !pay) return <p className="text-sm text-[#8a3f26]" role="alert">{b.errors[bookingErrorCode(q.error?.message)] ?? b.errors.unknown}</p>;
  const deadline = new Date(pay.pay_deadline);
  const over = deadline.getTime() <= now.getTime();
  const bank = bankByBin(pay.bank_bin);
  const tell = async () => {
    setBusy(true); setErr("");
    try { await customerPaid(sb, r.id); await qc.invalidateQueries({ queryKey: ["my-bookings"] }); }
    catch (e) { setErr(b.errors[bookingErrorCode((e as Error).message)] ?? b.errors.unknown); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3 rounded-2xl border-2 border-forest/40 bg-[#F3FBF8] p-3.5" data-testid="pay-panel">
      <p className="font-display text-lg text-forest">{p.payNow}</p>
      <p className={over ? "text-sm text-[#8a3f26]" : "text-sm font-medium"} role="timer" data-testid="pay-countdown">
        {over ? p.payLate : fill(p.payBy, { left: countdown(deadline, now), time: `${timeLabel(deadline)}, ${dateLabel(deadline, locale)}` })}
      </p>
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        {payload && <QrCode text={payload} size={184} label={fill(p.qrLabel, { amount: vnd(pay.amount_vnd), name: pay.account_name })} testid="pay-qr" />}
        <div className="w-full min-w-0">
          <CopyRow label={p.amount} value={vnd(pay.amount_vnd)} copyText={String(pay.amount_vnd)} testid="pay-amount" />
          <CopyRow label={p.message} value={pay.message} testid="pay-message" />
          <CopyRow label={p.bank} value={bank?.short ?? pay.bank_bin} testid="pay-bank" />
          <CopyRow label={p.account} value={pay.account_no} testid="pay-account" />
          <CopyRow label={p.holder} value={pay.account_name} testid="pay-holder" />
        </div>
      </div>
      <p className="text-xs text-muted">{p.payIntro}</p>
      {r.customer_paid_at
        ? <p className="rounded-xl bg-sage-soft px-3 py-2 text-[13px] text-[#1d5a4f]" data-testid="pay-told">{fill(p.iPaidDone, { time: timeLabel(new Date(r.customer_paid_at)) })}</p>
        : <>
          <Button className="h-11 w-full" disabled={busy} onClick={tell} data-testid="pay-i-paid">{p.iPaid}</Button>
          <p className="text-xs text-muted">{p.iPaidHint}</p>
        </>}
      {err && <p className="text-sm text-[#8a3f26]" role="alert">{err}</p>}
    </div>
  );
}
