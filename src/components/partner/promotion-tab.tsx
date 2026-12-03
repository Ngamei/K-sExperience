"use client";
/**
 * Partner Portal → "Quảng cáo / Promotion" tab (D190, mockup B3). Prepaid balance (VietQR top-up to K's own account,
 * credited by K's staff), history, one campaign per business (pay per booking ★ default / per tap, placements, area,
 * daily cap, what to promote), 7-day stats, the weekly-slot grid, and the trust rules. Everything is closed until the
 * PO sets prices / K's bank account in Admin; a sample (test) business can try it all but is never shown as an ad.
 * The 0033 functions are the security boundary; this screen only explains and asks.
 */
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, ShieldCheck } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";
import { useT } from "@/lib/i18n/use-t";
import { fillP, promotionDict, type PromotionStrings } from "@/lib/i18n/promotion-dict";
import { getListing, getPublication, myListings } from "@/lib/partner/api";
import { vietQrPayload } from "@/lib/payments/vietqr";
import {
  balance, buyWeeklySlot, campaigns, cancelTopup, createTopup, getSettings, ledger, pauseCampaign, promotionErrorCode, saveCampaign, stats, topupOpen, topups,
  unitPrice, vnd, weeklyGrid, type Campaign, type CampaignInput, type PayModel, type PromotionSettings,
} from "@/lib/promotion/api";
import type { Placement } from "@/lib/promotion/sponsored";
import { card, field, label, PartnerGate, PartnerShell, usePartnerStrings } from "./partner-common";

export function usePromotionStrings() { const { locale } = useT(); return promotionDict(locale); }
const h = "text-xs font-semibold uppercase tracking-[0.1em] text-forest";
const dm = (iso: string) => { const d = new Date(`${iso.slice(0, 10)}T00:00:00`); return `${d.getDate()}/${d.getMonth() + 1}`; };
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const errText = (p: PromotionStrings, e: unknown) => p.errors[promotionErrorCode(e instanceof Error ? e.message : String(e))] ?? p.errors.unknown;

/** Tabs shared by the page editor and this tab (mockup B3: "Trang công khai · … · Quảng cáo"). */
export function PartnerTabs({ id, active }: { id: string; active: "page" | "promotion" }) {
  const p = usePromotionStrings();
  const tab = (key: "page" | "promotion", href: string) => (
    <Link href={href} aria-current={active === key ? "page" : undefined} data-testid={`partner-tab-${key}`}
      className={`border-b-2 px-3 py-2 text-sm ${active === key ? "border-forest font-semibold text-forest" : "border-transparent text-muted hover:text-forest"}`}>{p.tabs[key]}</Link>
  );
  return (
    <nav className="-mt-2 flex gap-1 border-b border-line/80" aria-label={p.tab} data-testid="partner-tabs">
      {tab("page", `/partner/edit/?id=${encodeURIComponent(id)}`)}
      {tab("promotion", `/partner/promotion/?id=${encodeURIComponent(id)}`)}
    </nav>
  );
}

export function PartnerPromotion() {
  const s = usePartnerStrings();
  const p = usePromotionStrings();
  const id = useSearchParams().get("id") ?? "";
  return (
    <PartnerShell title={p.title} back={{ href: "/settings/#your-business", label: s.settings }}>
      <PartnerGate next={`/partner/promotion/?id=${encodeURIComponent(id)}`}>{(user) => <Promotion id={id} userId={user.id} />}</PartnerGate>
    </PartnerShell>
  );
}

function Promotion({ id, userId }: { id: string; userId: string }) {
  const s = usePartnerStrings();
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const listings = useQuery({ queryKey: ["partner-listings", userId], queryFn: () => myListings(sb) });
  const listing = useQuery({ queryKey: ["partner-listing", id], queryFn: () => getListing(sb, id), enabled: Boolean(id) });
  const settings = useQuery({ queryKey: ["promo-settings"], queryFn: () => getSettings(sb) });
  const mine = listings.data?.find((l) => l.establishment_id === id);
  if (!id) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  if (listings.isLoading || listing.isLoading || settings.isLoading) return <p className="text-sm text-muted">…</p>;
  if (!mine || !listing.data) return <p className={card} role="alert" data-testid="promo-denied">{s.errors.not_partner}</p>;
  const st = settings.data;
  return (
    <div className="space-y-5" data-testid="promo-tab">
      <p className="text-sm text-muted">{listing.data.name}</p>
      <PartnerTabs id={id} active="promotion" />
      {listing.data.is_sample && <p className="rounded-2xl bg-[#fff1c2] p-3 text-sm text-[#5f4a0f]" data-testid="promo-sample-note">{p.sample}</p>}
      {!st?.enabled ? (
        <section className={card} data-testid="promo-coming-soon">
          <h2 className="flex items-center gap-2 font-display text-2xl text-forest"><Megaphone className="size-5" aria-hidden /> {p.comingSoon}</h2>
          <p className="mt-2 text-sm text-muted">{p.comingSoonBody}</p>
          <p className="mt-2 text-sm text-muted">{p.intro}</p>
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="grid gap-5 md:grid-cols-[340px_minmax(0,1fr)]">
            <div className="space-y-5">
              <BalanceCard id={id} st={st} />
              <History id={id} />
            </div>
            <div className="space-y-5">
              <CampaignCard id={id} st={st} area={listing.data.neighbourhood} />
              <WeeklyGrid id={id} st={st} area={listing.data.neighbourhood} exp={mine.experiences[0] ?? "food"} />
            </div>
          </div>
          <Aside />
        </div>
      )}
    </div>
  );
}

function Aside() {
  const p = usePromotionStrings();
  return (
    <aside className="space-y-4">
      <section className={card} data-testid="promo-trust">
        <p className={h + " flex items-center gap-1.5"}><ShieldCheck className="size-4" aria-hidden /> {p.trust}</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{p.trustRules.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>
      <section className={card}>
        <p className={h}>{p.why}</p>
        <p className="mt-2 text-sm">{p.whyBody}</p>
      </section>
    </aside>
  );
}

function Msg({ m }: { m: { ok: boolean; text: string } | null }) {
  if (!m) return null;
  return <p className={`text-sm ${m.ok ? "text-forest" : "text-[#8a3f26]"}`} role={m.ok ? "status" : "alert"} data-testid="promo-msg">{m.text}</p>;
}

function BalanceCard({ id, st }: { id: string; st: PromotionSettings }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const bal = useQuery({ queryKey: ["promo-balance", id], queryFn: () => balance(sb, id) });
  const camp = useQuery({ queryKey: ["promo-campaign", id], queryFn: () => campaigns(sb, id) });
  const pending = useQuery({ queryKey: ["promo-topups", id], queryFn: () => topups(sb, { est: id, status: "pending" }) });
  const chips = st.topup_amounts ?? [];
  const [amt, setAmt] = useState<number | null>(chips[0] ?? null);
  const [other, setOther] = useState(chips.length === 0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const open = topupOpen(st);
  const model: PayModel = camp.data?.[0]?.pay_model ?? "per_booking";
  const price = unitPrice(st, model);
  const n = price && bal.data ? Math.floor(bal.data / price) : 0;
  const make = async () => {
    setMsg(null);
    try { await createTopup(sb, id, amt ?? 0); await qc.invalidateQueries({ queryKey: ["promo-topups", id] }); } catch (e) { setMsg({ ok: false, text: errText(p, e) }); }
  };
  const cancel = async (tid: string) => { try { await cancelTopup(sb, tid); } finally { await qc.invalidateQueries({ queryKey: ["promo-topups", id] }); } };
  return (
    <section className={card + " space-y-3"} data-testid="promo-balance">
      <p className={h}>{p.balance}</p>
      <p><span className="font-display text-4xl text-forest" data-testid="promo-balance-value">{bal.data === undefined ? "…" : vnd(bal.data)}</span></p>
      <p className="text-xs text-muted">{price ? fillP(model === "per_tap" ? p.balanceHintTap : p.balanceHint, { n }) : p.balanceZero}</p>
      {!open ? (
        <div className="rounded-2xl border border-dashed border-line p-3 text-sm" data-testid="promo-topup-soon">
          <p className="font-medium">{p.topupSoon}</p><p className="text-muted">{p.topupSoonBody}</p>
        </div>
      ) : (
        <>
          <div>
            <p className={label}>{p.topup}</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={p.topup}>
              {chips.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={!other && amt === c} onClick={() => { setOther(false); setAmt(c); }} data-testid="promo-amount"
                  className={`rounded-full border px-3 py-1.5 text-sm ${!other && amt === c ? "border-forest bg-forest text-paper" : "border-line bg-paper"}`}>{vnd(c)}</button>
              ))}
              <button type="button" role="radio" aria-checked={other} onClick={() => { setOther(true); setAmt(null); }} data-testid="promo-amount-other"
                className={`rounded-full border px-3 py-1.5 text-sm ${other ? "border-forest bg-forest text-paper" : "border-line bg-paper"}`}>{p.other}</button>
            </div>
            {other && <input className={field + " mt-2"} inputMode="numeric" aria-label={p.amount} placeholder={p.amount} value={amt ?? ""} data-testid="promo-amount-input"
              onChange={(e) => { const v = Number(e.target.value.replace(/\D/g, "")); setAmt(v || null); }} />}
            <Button className="mt-2" size="sm" onClick={make} disabled={!amt} data-testid="promo-make-qr">{p.makeQr}</Button>
          </div>
          <Msg m={msg} />
          {(pending.data ?? []).map((t) => <TopupQr key={t.id} st={st} amount={t.amount} reference={t.reference} onCancel={() => cancel(t.id)} />)}
          <p className="rounded-xl bg-[#fff1c2] px-3 py-2 text-xs text-[#5f4a0f]">{p.noRefund}</p>
        </>
      )}
    </section>
  );
}

function TopupQr({ st, amount, reference, onCancel }: { st: PromotionSettings; amount: number; reference: string; onCancel: () => void }) {
  const p = usePromotionStrings();
  const payload = useMemo(() => vietQrPayload({ bin: st.bank_bin!, account: st.bank_account_no!, amount, note: reference }), [st, amount, reference]);
  return (
    <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-line bg-white p-3" data-testid="promo-qr-card" data-reference={reference}>
      <QrCode text={payload} size={128} label={fillP(p.qrAlt, { amount: vnd(amount), ref: reference })} testid="promo-qr" />
      <div className="min-w-0 flex-1 text-xs leading-relaxed">
        <p className="text-sm font-semibold">{p.qrTitle} · {vnd(amount)}</p>
        <p>{p.qrNote}: <code className="rounded bg-ivory-deep px-1 text-sm" data-testid="promo-qr-ref">{reference}</code></p>
        <p>{p.qrAccount}: {st.bank_account_no} · {st.bank_account_name}</p>
        <p className="text-muted">{p.qrBank}: {st.bank_bin}</p>
        <p className="mt-1 text-muted">{p.qrHow}</p>
        <button type="button" className="mt-1 underline" onClick={onCancel} data-testid="promo-topup-cancel">{p.cancel}</button>
      </div>
    </div>
  );
}

function History({ id }: { id: string }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const rows = useQuery({ queryKey: ["promo-ledger", id], queryFn: () => ledger(sb, id, 20) });
  return (
    <section className={card} data-testid="promo-history">
      <p className={h}>{p.history}</p>
      {rows.data?.length === 0 && <p className="mt-2 text-sm text-muted">{p.noHistory}</p>}
      {(rows.data?.length ?? 0) > 0 && (
        <table className="mt-2 w-full text-sm">
          <thead><tr className="text-left text-xs text-muted"><th className="py-1 font-medium">{p.date}</th><th className="font-medium">{p.item}</th><th className="text-right font-medium">{p.sum}</th></tr></thead>
          <tbody>{rows.data!.map((r) => (
            <tr key={r.id} className="border-t border-line/60" data-testid="promo-ledger-row" data-kind={r.kind}>
              <td className="py-1.5">{dm(r.created_at)}</td>
              <td>{p.kinds[r.kind] ?? r.kind}{r.kind === "topup" || r.kind === "booking" ? <span className="text-muted"> {r.ref}</span> : null}</td>
              <td className={`text-right ${r.amount > 0 ? "text-forest" : ""}`}>{r.amount > 0 ? "+" : "−"}{vnd(Math.abs(r.amount))}</td>
            </tr>))}</tbody>
        </table>
      )}
    </section>
  );
}

function CampaignCard({ id, st, area }: { id: string; st: PromotionSettings; area: string }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const camp = useQuery({ queryKey: ["promo-campaign", id], queryFn: () => campaigns(sb, id) });
  const pub = useQuery({ queryKey: ["partner-pub", id], queryFn: () => getPublication(sb, id) });
  if (camp.isLoading || pub.isLoading) return <section className={card}><p className="text-sm text-muted">…</p></section>;
  const offers = [...new Set((pub.data?.content.offers ?? []).map((o) => o.title).filter(Boolean))];
  return <CampaignForm key={camp.data?.[0]?.updated_at ?? "new"} id={id} st={st} area={area} c={camp.data?.[0] ?? null} offers={offers} />;
}

function CampaignForm({ id, st, area, c, offers }: { id: string; st: PromotionSettings; area: string; c: Campaign | null; offers: string[] }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [v, setV] = useState<CampaignInput>(() => ({
    pay_model: c?.pay_model ?? "per_booking", placements: c?.placements ?? ["nearby", "category_list"], radius_km: c?.radius_km ?? 3,
    daily_cap: c?.daily_cap ?? 0, offer_key: c?.offer_key ?? null,
  }));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const sts = useQuery({ queryKey: ["promo-stats", id], queryFn: () => stats(sb, id) });
  const refresh = () => Promise.all(["promo-campaign", "promo-stats"].map((k) => qc.invalidateQueries({ queryKey: [k, id] })));
  const run = async (fn: () => Promise<void>, ok?: string) => {
    setMsg(null);
    try { await fn(); if (ok) setMsg({ ok: true, text: ok }); await refresh(); } catch (e) { setMsg({ ok: false, text: errText(p, e) }); }
  };
  const togglePlacement = (pl: Placement) => setV((x) => ({ ...x, placements: x.placements.includes(pl) ? x.placements.filter((y) => y !== pl) : [...x.placements, pl] }));
  const option = (m: PayModel, title: string, body: string, star = false): ReactNode => {
    const price = unitPrice(st, m);
    const on = v.pay_model === m;
    return (
      <button type="button" role="radio" aria-checked={on} disabled={!price} onClick={() => setV((x) => ({ ...x, pay_model: m }))} data-testid={`promo-model-${m}`}
        className={`rounded-xl border p-3 text-left text-sm leading-snug disabled:opacity-50 ${on ? "border-2 border-forest bg-[#F6FBF9]" : "border-line bg-white"}`}>
        <strong>{star ? "★ " : ""}{title}</strong> · {price ? vnd(price) : p.priceNotSet}<br /><span className="text-muted">{body}</span>
      </button>
    );
  };
  const status = c?.status;
  return (
    <section className={card + " space-y-4"} data-testid="promo-campaign" data-status={status ?? "none"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={h}>{p.campaign}</p>
        {c && (
          <span className="flex items-center gap-2">
            <Badge tone={status === "active" ? "forest" : status === "paused" ? "ochre" : "warn"} data-testid="promo-campaign-status">
              {status === "active" ? p.running : status === "paused" ? p.paused : p.stopped}
            </Badge>
            {status === "active" && <Button size="sm" variant="outline" onClick={() => run(() => pauseCampaign(sb, id, true))} data-testid="promo-pause">{p.pause}</Button>}
            {status !== "active" && c.stop_reason === "owner" && <Button size="sm" variant="outline" onClick={() => run(() => pauseCampaign(sb, id, false))} data-testid="promo-resume">{p.resume}</Button>}
          </span>
        )}
      </div>
      {c && status !== "active" && c.stop_reason && <p className="text-xs text-muted" data-testid="promo-stop-reason">{p.stopReasons[c.stop_reason]}{c.stop_reason !== "owner" ? ` · ${p.staffResume}` : ""}{c.stop_note ? ` · ${c.stop_note}` : ""}</p>}
      <div>
        <p className={label}>{p.payBy}</p>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={p.payBy}>
          {option("per_booking", p.perBooking, p.perBookingBody, true)}
          {option("per_tap", p.perTap, p.perTapBody)}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className={label}>{p.showIn}</p>
          <div className="flex flex-wrap gap-1.5">
            {(["nearby", "category_list"] as const).map((pl) => (
              <button key={pl} type="button" aria-pressed={v.placements.includes(pl)} onClick={() => togglePlacement(pl)} data-testid={`promo-placement-${pl}`}
                className={`rounded-full border px-3 py-1.5 text-xs ${v.placements.includes(pl) ? "border-forest bg-forest text-paper" : "border-line bg-paper"}`}>{p.placements[pl]}</button>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-muted">{p.mapLater}</p>
        </div>
        <div>
          <label className={label} htmlFor="promo-radius">{p.area}</label>
          <select id="promo-radius" className={field} value={v.radius_km} onChange={(e) => setV((x) => ({ ...x, radius_km: Number(e.target.value) }))} data-testid="promo-radius">
            {[1, 2, 3, 5, 10].map((km) => <option key={km} value={km}>{fillP(p.radius, { area, km })}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="promo-cap">{p.dailyCap}</label>
          <input id="promo-cap" className={field} inputMode="numeric" value={v.daily_cap || ""} onChange={(e) => setV((x) => ({ ...x, daily_cap: Number(e.target.value.replace(/\D/g, "")) }))} data-testid="promo-cap" />
        </div>
      </div>
      <div>
        <p className={label}>{p.whichOffer}</p>
        <div className="flex flex-wrap gap-1.5">
          {[...offers, null].map((o) => (
            <button key={o ?? "venue"} type="button" aria-pressed={v.offer_key === o} onClick={() => setV((x) => ({ ...x, offer_key: o }))} data-testid="promo-offer"
              className={`rounded-full border px-3 py-1.5 text-xs ${v.offer_key === o ? "border-forest bg-forest text-paper" : "border-line bg-paper"}`}>{o ?? p.wholeVenue}</button>
          ))}
        </div>
      </div>
      <Button onClick={() => run(() => saveCampaign(sb, id, v), p.saved)} data-testid="promo-save">{c ? p.save : p.start}</Button>
      <Msg m={msg} />
      <div className="grid grid-cols-2 gap-3 border-t border-line/70 pt-3 sm:grid-cols-4" data-testid="promo-stats">
        {([["views", p.views], ["taps", p.taps], ["bookings", p.bookings]] as const).map(([k, l]) => (
          <div key={k}><p className="text-xs font-semibold text-muted">{l}</p><p className="font-display text-2xl text-forest" data-testid={`promo-stat-${k}`}>{sts.data?.[k] ?? "…"}</p></div>
        ))}
        <div><p className="text-xs font-semibold text-muted">{p.spent} · {p.stats}</p><p className="font-display text-2xl text-forest" data-testid="promo-stat-spent">{sts.data ? vnd(sts.data.spent) : "…"}</p></div>
      </div>
      <p className="text-[11px] text-muted">{p.stats} · {p.statsNote}</p>
    </section>
  );
}

function WeeklyGrid({ id, st, area, exp }: { id: string; st: PromotionSettings; area: string; exp: string }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const grid = useQuery({ queryKey: ["promo-weekly", id, exp], queryFn: () => weeklyGrid(sb, id, exp) });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const buy = async (week: string) => {
    setMsg(null);
    try {
      await buyWeeklySlot(sb, id, exp, week);
      await Promise.all(["promo-weekly", "promo-balance", "promo-ledger", "promo-stats"].map((k) => qc.invalidateQueries({ queryKey: [k, id] })));
    } catch (e) { setMsg({ ok: false, text: errText(p, e) }); }
  };
  return (
    <section className={card + " space-y-3"} data-testid="promo-weekly">
      <p className={h}>{fillP(p.weekly, { area })}</p>
      <p className="text-sm text-muted">{fillP(p.weeklyBody, { n: st.max_weekly_slots_per_area })}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(grid.data ?? []).map((w) => {
          const left = Math.max(0, w.capacity - w.taken);
          return (
            <div key={w.week_start} data-testid="promo-week" data-week={w.week_start} data-state={w.mine ? "mine" : left === 0 ? "full" : "open"}
              className={`rounded-xl border p-2.5 text-sm leading-snug ${w.mine ? "border-2 border-forest bg-[#F6FBF9]" : left === 0 ? "border-line bg-[#EEF2F0] text-muted" : "border-line bg-white"}`}>
              <strong>{fillP(p.week, { from: dm(w.week_start), to: dm(addDays(w.week_start, 6)) })}</strong><br />
              {w.mine ? p.yours : left === 0 ? p.full : fillP(p.left, { n: left, cap: w.capacity })}<br />
              {w.price ? <span className="text-muted">{vnd(w.price)}</span> : <span className="text-muted">{p.priceNotSet}</span>}
              {!w.mine && left > 0 && w.price && <Button size="sm" className="mt-1.5 h-8 w-full" onClick={() => buy(w.week_start)} data-testid="promo-week-buy">{p.buy}</Button>}
            </div>
          );
        })}
      </div>
      <Msg m={msg} />
    </section>
  );
}
