"use client";
/**
 * Admin → Promotion (D190). Settings (the PO's prices + K's bank account; empty = promotion hidden), top-ups waiting
 * for the money to arrive (credit = after checking K's bank statement), balance adjustments with a reason, and the
 * campaign list with pause / resume. Money-moving actions are admin-only in the database (0036); other staff read.
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { promotionDict } from "@/lib/i18n/promotion-dict";
import {
  adjustBalance, campaigns, creditTopup, getSettings, ledger, pauseCampaign, promotionErrorCode, saveSettings, topups, vnd, type PromotionSettings,
} from "@/lib/promotion/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { field, label } from "./admin-forms";

export type PromotionTab = "settings" | "topups" | "adjust" | "campaigns";
const A = promotionDict("en").admin;
const P = promotionDict("en");
const box = "rounded-2xl border border-line bg-paper p-4";
const err = (e: unknown) => P.errors[promotionErrorCode(e instanceof Error ? e.message : String(e))] ?? P.errors.unknown;

export function PromotionAdmin({ enabled, tab }: { enabled: boolean; tab: PromotionTab }) {
  if (!enabled) return (
    <p className={box + " text-sm text-muted"} data-testid="admin-promotion-local">Promotion (balance, top-ups, campaigns, weekly slots) lives in Supabase (migration 0036) and is shown here to signed-in staff.</p>
  );
  return (
    <div className="space-y-4" data-testid={`admin-promotion-${tab}`}>
      {tab === "settings" && <Settings />}
      {tab === "topups" && <Topups />}
      {tab === "adjust" && <Adjust />}
      {tab === "campaigns" && <Campaigns />}
    </div>
  );
}

function Settings() {
  const sb = getSupabase()!;
  const q = useQuery({ queryKey: ["promo-settings"], queryFn: () => getSettings(sb) });
  if (q.isLoading) return <p className="text-sm text-muted">…</p>;
  return <SettingsForm s={q.data ?? null} />; // starts from the loaded row; not remounted after a save, so the message stays
}

function SettingsForm({ s }: { s: PromotionSettings | null }) {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const num = (n: number | null | undefined) => (n == null ? "" : String(n));
  const [v, setV] = useState({
    enabled: s?.enabled ?? false, price_per_booking: num(s?.price_per_booking), price_per_tap: num(s?.price_per_tap), weekly_slot_price: num(s?.weekly_slot_price),
    max_weekly_slots_per_area: num(s?.max_weekly_slots_per_area ?? 2), default_daily_cap: num(s?.default_daily_cap), topup_amounts: (s?.topup_amounts ?? []).join(", "),
    bank_bin: s?.bank_bin ?? "", bank_account_no: s?.bank_account_no ?? "", bank_account_name: s?.bank_account_name ?? "",
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const toNum = (x: string) => (x.trim() === "" ? null : Number(x.replace(/[.\s]/g, "")));
  const save = async () => {
    setMsg(null);
    try {
      await saveSettings(sb, {
        enabled: v.enabled, price_per_booking: toNum(v.price_per_booking), price_per_tap: toNum(v.price_per_tap), weekly_slot_price: toNum(v.weekly_slot_price),
        max_weekly_slots_per_area: toNum(v.max_weekly_slots_per_area) ?? 2, default_daily_cap: toNum(v.default_daily_cap),
        topup_amounts: v.topup_amounts.split(",").map((x) => toNum(x)).filter((x): x is number => x !== null),
        bank_bin: v.bank_bin, bank_account_no: v.bank_account_no, bank_account_name: v.bank_account_name,
      });
      setMsg({ ok: true, text: A.savedSettings });
      await qc.invalidateQueries({ queryKey: ["promo-settings"] });
    } catch (e) { setMsg({ ok: false, text: err(e) === P.errors.unknown ? "Check the values (BIN 6 digits, account 4–19 letters/digits, name without accents, prices > 0)." : err(e) }); }
  };
  const input = (k: Exclude<keyof typeof v, "enabled">, l: string) => (
    <div><label className={label} htmlFor={`ps-${k}`}>{l}</label><input id={`ps-${k}`} className={field} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} data-testid={`ps-${k}`} /></div>
  );
  return (
    <section className={box + " space-y-3"} data-testid="admin-promotion-settings-form">
      <h3 className="font-display text-lg">{A.settings}</h3>
      <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-sm text-[#5f4a0f]">{A.settingsNote} {A.autoCredit}</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.enabled} onChange={(e) => setV({ ...v, enabled: e.target.checked })} data-testid="ps-enabled" /> {A.enabled}</label>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {input("price_per_booking", A.pricePerBooking)}{input("price_per_tap", A.pricePerTap)}{input("weekly_slot_price", A.weeklyPrice)}{input("max_weekly_slots_per_area", A.maxSlots)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{input("default_daily_cap", A.defaultCap)}</div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {input("topup_amounts", A.amounts)}{input("bank_bin", A.bin)}{input("bank_account_no", A.account)}{input("bank_account_name", A.accountName)}
      </div>
      <Button onClick={save} data-testid="ps-save">{A.saveSettings}</Button>
      {msg && <p className={`text-sm ${msg.ok ? "text-forest" : "text-[#8a3f26]"}`} role={msg.ok ? "status" : "alert"} data-testid="ps-msg" data-ok={msg.ok}>{msg.text}</p>}
    </section>
  );
}

function Topups() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["promo-admin-topups"], queryFn: () => topups(sb, { status: "pending" }) });
  const [msg, setMsg] = useState("");
  const credit = async (id: string) => {
    setMsg("");
    try { await creditTopup(sb, id); await qc.invalidateQueries({ queryKey: ["promo-admin-topups"] }); } catch (e) { setMsg(err(e)); }
  };
  return (
    <section className={box} data-testid="admin-promotion-topups-list">
      <h3 className="font-display text-lg">{A.pending}</h3>
      <p className="mt-1 text-xs text-muted">{A.creditHint} {A.autoCredit}</p>
      {q.data?.length === 0 && <p className="mt-2 text-sm text-muted">{A.noPending}</p>}
      <ul className="mt-2 space-y-2">{(q.data ?? []).map((t) => (
        <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line/70 p-2 text-sm" data-testid="admin-topup-row" data-reference={t.reference}>
          <code className="font-semibold">{t.reference}</code> · {vnd(t.amount)} · <span className="text-muted">{t.establishment_id}</span> · <span className="text-xs text-muted">{new Date(t.created_at).toLocaleString("vi-VN")}</span>
          <Button size="sm" className="ml-auto" onClick={() => credit(t.id)} data-testid="admin-topup-credit">{A.credit}</Button>
        </li>))}</ul>
      {msg && <p className="mt-2 text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}

function Adjust() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [v, setV] = useState({ est: "", amt: "", reason: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const rows = useQuery({ queryKey: ["promo-admin-ledger"], queryFn: () => ledger(sb, undefined, 30) });
  const apply = async () => {
    setMsg(null);
    try { await adjustBalance(sb, v.est.trim(), Number(v.amt.replace(/[.\s]/g, "")), v.reason); setMsg({ ok: true, text: A.applied }); await qc.invalidateQueries({ queryKey: ["promo-admin-ledger"] }); } catch (e) { setMsg({ ok: false, text: err(e) }); }
  };
  return (
    <>
      <section className={box + " space-y-3"}>
        <h3 className="font-display text-lg">{A.adjust}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label className={label} htmlFor="pa-est">{A.business}</label><input id="pa-est" className={field} value={v.est} onChange={(e) => setV({ ...v, est: e.target.value })} /></div>
          <div><label className={label} htmlFor="pa-amt">{A.amountSigned}</label><input id="pa-amt" className={field} value={v.amt} onChange={(e) => setV({ ...v, amt: e.target.value })} /></div>
          <div><label className={label} htmlFor="pa-reason">{A.reason}</label><input id="pa-reason" className={field} value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} /></div>
        </div>
        <Button onClick={apply} disabled={!v.est || !v.amt}>{A.apply}</Button>
        {msg && <p className={`text-sm ${msg.ok ? "text-forest" : "text-[#8a3f26]"}`} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      </section>
      <section className={box}>
        <h3 className="font-display text-lg">{A.ledger}</h3>
        <ul className="mt-2 space-y-1 text-sm">{(rows.data ?? []).map((r) => (
          <li key={r.id}>{new Date(r.created_at).toLocaleDateString("vi-VN")} · {r.establishment_id} · {P.kinds[r.kind]} {r.ref ?? ""} · <span className={r.amount > 0 ? "text-forest" : ""}>{r.amount > 0 ? "+" : "−"}{vnd(Math.abs(r.amount))}</span>{r.note ? <span className="text-muted"> · {r.note}</span> : null}</li>
        ))}</ul>
      </section>
    </>
  );
}

function Campaigns() {
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["promo-admin-campaigns"], queryFn: () => campaigns(sb) });
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const act = async (est: string, pause: boolean) => {
    setMsg("");
    try { await pauseCampaign(sb, est, pause, reason); await qc.invalidateQueries({ queryKey: ["promo-admin-campaigns"] }); } catch (e) { setMsg(err(e)); }
  };
  return (
    <section className={box + " space-y-3"} data-testid="admin-promotion-campaigns-list">
      <h3 className="font-display text-lg">{A.campaigns}</h3>
      <div className="max-w-md"><label className={label} htmlFor="pc-reason">{A.pauseReason}</label><input id="pc-reason" className={field} value={reason} onChange={(e) => setReason(e.target.value)} data-testid="admin-campaign-reason" /></div>
      {q.data?.length === 0 && <p className="text-sm text-muted">{A.noCampaigns}</p>}
      <ul className="space-y-2">{(q.data ?? []).map((c) => (
        <li key={c.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line/70 p-2 text-sm" data-testid="admin-campaign-row" data-est={c.establishment_id}>
          <span className="font-medium">{c.establishment_id}</span>
          <Badge tone={c.status === "active" ? "forest" : c.status === "paused" ? "ochre" : "warn"}>{c.status}{c.stop_reason ? ` · ${c.stop_reason}` : ""}</Badge>
          <span className="text-muted">{c.pay_model} · {c.placements.join(", ")} · {c.neighbourhood} + {c.radius_km} km · cap {vnd(c.daily_cap)}{c.offer_key ? ` · ${c.offer_key}` : ""}</span>
          {c.status === "active"
            ? <Button size="sm" variant="outline" className="ml-auto" onClick={() => act(c.establishment_id, true)} data-testid="admin-campaign-pause">{A.pause}</Button>
            : <Button size="sm" variant="outline" className="ml-auto" onClick={() => act(c.establishment_id, false)} data-testid="admin-campaign-resume">{A.resume}</Button>}
        </li>))}</ul>
      {msg && <p className="text-sm text-[#8a3f26]" role="alert">{msg}</p>}
    </section>
  );
}
