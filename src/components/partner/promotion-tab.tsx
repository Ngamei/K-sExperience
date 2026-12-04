"use client";
/**
 * Partner Portal → "Quảng cáo / Promotion" tab (D190, mockup B3). Prepaid balance (VietQR top-up to K's own account,
 * credited by K's staff), history, one campaign per business (pay per booking ★ default / per tap, placements, area,
 * daily cap, what to promote), 7-day stats, the weekly-slot grid, and the trust rules. Everything is closed until the
 * PO sets prices / K's bank account in Admin; a sample (test) business can try it all but is never shown as an ad.
 * D204: ready-made campaign presets (src/lib/promotion/presets.ts) above the full form ("Tự chọn"); estimates use only
 * the staff-set prices. The 0036 functions are the security boundary; this screen only explains and asks.
 */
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
import {
  defaultDailyCap, matchPreset, nextOpenWeek, weeklyEstimate, presetBlock, presetCampaign, presetEstimate, presetOffer, presetSpec, PRESET_IDS, PRESETS,
  type PresetContext, type PresetId, type ReadyPresetId,
} from "@/lib/promotion/presets";
import { bookingFacts, myFirstVisitOffer } from "@/lib/booking/api";
import { card, field, label, PartnerGate, PartnerShell, usePartnerStrings } from "./partner-common";
import { BranchTabs } from "./partner-bookings";
import { editorBusinessType } from "@/lib/partner/business-type";

export function usePromotionStrings() { const { locale } = useT(); return promotionDict(locale); }
const h = "text-xs font-semibold uppercase tracking-[0.1em] text-forest";
const dm = (iso: string) => { const d = new Date(`${iso.slice(0, 10)}T00:00:00`); return `${d.getDate()}/${d.getMonth() + 1}`; };
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const errText = (p: PromotionStrings, e: unknown) => p.errors[promotionErrorCode(e instanceof Error ? e.message : String(e))] ?? p.errors.unknown;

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
      <BranchTabs id={id} active="promotion" bookings={editorBusinessType(mine.experiences, listing.data.venue_type) === "pilates"} />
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
              <CampaignCard id={id} st={st} area={listing.data.neighbourhood} exp={mine.experiences[0] ?? "food"} />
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

function CampaignCard({ id, st, area, exp }: { id: string; st: PromotionSettings; area: string; exp: string }) {
  const sb = getSupabase()!;
  const camp = useQuery({ queryKey: ["promo-campaign", id], queryFn: () => campaigns(sb, id) });
  const pub = useQuery({ queryKey: ["partner-pub", id], queryFn: () => getPublication(sb, id) });
  // D204: the class the live first-visit offer is on (title), for the "Khách mới" preset. Missing data → no offer, never an error.
  const fv = useQuery({ queryKey: ["promo-first-visit", id], queryFn: () => myFirstVisitOffer(sb, id).catch(() => null), retry: false });
  const facts = useQuery({ queryKey: ["promo-booking-offers", id], queryFn: () => bookingFacts(sb, id).catch(() => null), retry: false, enabled: Boolean(fv.data?.active && fv.data.live) });
  const bal = useQuery({ queryKey: ["promo-balance", id], queryFn: () => balance(sb, id) });
  if (camp.isLoading || pub.isLoading || fv.isLoading || (facts.isLoading && facts.fetchStatus !== "idle")) return <section className={card}><p className="text-sm text-muted">…</p></section>;
  const published = (pub.data?.content.offers ?? []).filter((o) => o.title);
  const offers = [...new Set(published.map((o) => o.title))];
  const fvTitle = fv.data?.active && fv.data.live ? facts.data?.offers.find((o) => o.offer_key === fv.data!.offer_key)?.title ?? null : null;
  const ctx: PresetContext = { offers: published.map((o) => ({ title: o.title, kind: (o as { kind?: string }).kind })), firstVisitTitle: fvTitle };
  return <CampaignForm key={camp.data?.[0]?.updated_at ?? "new"} id={id} st={st} area={area} c={camp.data?.[0] ?? null} offers={offers} ctx={ctx} bal={bal.data ?? null} exp={exp} />;
}

function CampaignForm({ id, st, area, c, offers, ctx, bal, exp }: { id: string; st: PromotionSettings; area: string; c: Campaign | null; offers: string[]; ctx: PresetContext; bal: number | null; exp: string }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // D204: a saved campaign opens on the preset it matches (else Custom); a new one on the first preset that can start.
  const [preset, setPreset] = useState<PresetId>(() => c ? matchPreset(c, ctx) : PRESETS.find((x) => !presetBlock(x.id, st, ctx))?.id ?? "custom");
  const [v, setV] = useState<CampaignInput>(() => c
    ? { pay_model: c.pay_model, placements: c.placements, radius_km: c.radius_km, daily_cap: c.daily_cap, offer_key: c.offer_key }
    : preset !== "custom" && preset !== "weekly_pick" ? presetCampaign(preset, ctx, defaultDailyCap(st, presetSpec(preset).pay_model) ?? 0)
    : { pay_model: "per_booking", placements: ["nearby", "category_list"], radius_km: 3, daily_cap: 0, offer_key: null });
  const pick = (id2: PresetId) => {
    setMsg(null); setPreset(id2);
    if (id2 === "custom" || id2 === "weekly_pick") return;
    const m = presetSpec(id2).pay_model;
    setV((x) => presetCampaign(id2, ctx, x.pay_model === m && x.daily_cap > 0 ? x.daily_cap : defaultDailyCap(st, m) ?? 0));
  };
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
        <p className={label}>{p.presets}</p>
        <p className="mb-2 text-xs text-muted">{p.presetsBody}</p>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={p.presets} data-testid="promo-presets">
          {PRESET_IDS.map((pid) => {
            const block = pid === "custom" ? null : presetBlock(pid, st, ctx);
            const on = preset === pid;
            const m = pid === "custom" || pid === "weekly_pick" ? null : presetSpec(pid).pay_model;
            const unit = m ? unitPrice(st, m) : null;
            const weekly = pid === "weekly_pick";
            return (
              <button key={pid} type="button" role="radio" aria-checked={on} disabled={Boolean(block)} onClick={() => pick(pid)} data-testid={`promo-preset-${pid}`} data-blocked={block ?? ""}
                className={`rounded-xl border p-3 text-left text-sm leading-snug disabled:opacity-60 ${on ? "border-2 border-forest bg-[#F6FBF9]" : "border-line bg-white"}`}>
                <strong>{p.presetNames[pid]}</strong>{c && pid === matchPreset(c, ctx) ? <span className="text-forest"> · {p.presetCurrent}</span> : null}<br />
                <span className="text-muted">{fillP(p.presetWhy[pid], { area, n: st.max_weekly_slots_per_area })}</span>
                {weekly && <span className="mt-1 block text-xs font-medium">{p.presetPays.weekly} · {st.weekly_slot_price ? fillP(p.presetUnitWeek, { price: vnd(st.weekly_slot_price) }) : p.priceNotSet}</span>}
                {m && <span className="mt-1 block text-xs font-medium">{p.presetPays[m]} · {unit ? fillP(m === "per_tap" ? p.presetUnitTap : p.presetUnit, { price: vnd(unit) }) : p.priceNotSet}</span>}
                {block === "price_not_set" && <span className="mt-1 block text-xs text-[#8a3f26]">{p.presetNoPrice}</span>}
                {block === "needs_trial" && <span className="mt-1 block text-xs text-[#8a3f26]">{p.presetNeedsTrial}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {preset === "weekly_pick" ? <WeeklyPresetSummary id={id} st={st} exp={exp} bal={bal} /> : preset !== "custom" ? <PresetSummary id={preset} st={st} area={area} ctx={ctx} v={v} setV={setV} bal={bal} /> : <>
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
      </>}
      {preset !== "weekly_pick" && <Button onClick={() => run(() => saveCampaign(sb, id, v), p.saved)} data-testid="promo-save" data-preset={preset}>
        {preset === "custom" ? (c ? p.save : p.start) : (c ? p.presetSave : p.presetStart)}
      </Button>}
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

/** D204: what a ready-made campaign does, its price (staff-set only), and the daily maximum — the one field the owner sets. */
function PresetSummary({ id, st, area, ctx, v, setV, bal }: { id: ReadyPresetId; st: PromotionSettings; area: string; ctx: PresetContext; v: CampaignInput; setV: (f: (x: CampaignInput) => CampaignInput) => void; bal: number | null }) {
  const p = usePromotionStrings();
  const spec = presetSpec(id);
  const offer = presetOffer(spec, ctx);
  const def = defaultDailyCap(st, spec.pay_model);
  const est = presetEstimate(st, spec.pay_model, v.daily_cap || null, bal);
  return (
    <div className="space-y-3 rounded-xl border border-line bg-white p-3 text-sm" data-testid="promo-preset-summary" data-preset={id}>
      <p data-testid="promo-preset-offer">{fillP(p.presetPromotes, { offer: offer ?? p.wholeVenue })}</p>
      <p className="text-muted">{fillP(p.presetShows, { where: spec.placements.map((x) => p.placements[x]).join(" + "), area, km: spec.radius_km })}</p>
      <div>
        <label className={label} htmlFor="promo-preset-cap">{p.dailyCap}</label>
        <input id="promo-preset-cap" className={field} inputMode="numeric" value={v.daily_cap || ""} data-testid="promo-cap"
          onChange={(e) => { const n = Number(e.target.value.replace(/\D/g, "")); setV((x) => ({ ...x, daily_cap: n })); }} />
        <p className="mt-1 text-[11px] text-muted" data-testid="promo-cap-hint">{def != null ? fillP(p.presetCapDefault, { cap: vnd(def) }) : p.presetCapChoose}</p>
      </div>
      {est ? (
        <div className="rounded-lg bg-[#F6FBF9] p-2 text-xs" data-testid="promo-preset-estimate" data-unit={est.unit} data-per-day={est.perDay ?? ""} data-from-balance={est.fromBalance ?? ""}>
          <p className="font-medium">{p.presetPays[spec.pay_model]} · {fillP(spec.pay_model === "per_tap" ? p.presetUnitTap : p.presetUnit, { price: vnd(est.unit) })}</p>
          {est.perDay != null && <p>{fillP(p.presetPerDay, { n: est.perDay })}</p>}
          {est.fromBalance != null && <p>{fillP(p.presetFromBalance, { n: est.fromBalance })}</p>}
        </div>
      ) : <p className="text-xs text-[#8a3f26]" data-testid="promo-preset-no-price">{p.presetNoPrice}</p>}
    </div>
  );
}

/** D204 "Gợi ý tuần này": buy the next open week (0036 buy_weekly_slot) at the staff price; the grid below shows all 4. */
function WeeklyPresetSummary({ id, st, exp, bal }: { id: string; st: PromotionSettings; exp: string; bal: number | null }) {
  const p = usePromotionStrings();
  const sb = getSupabase()!;
  const qc = useQueryClient();
  const grid = useQuery({ queryKey: ["promo-weekly", id, exp], queryFn: () => weeklyGrid(sb, id, exp) });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const est = weeklyEstimate(st, bal);
  const next = nextOpenWeek(grid.data);
  const buy = async (week: string) => {
    setMsg(null);
    try {
      await buyWeeklySlot(sb, id, exp, week);
      setMsg({ ok: true, text: p.saved });
      await Promise.all(["promo-weekly", "promo-balance", "promo-ledger", "promo-stats"].map((k) => qc.invalidateQueries({ queryKey: [k, id] })));
    } catch (e) { setMsg({ ok: false, text: errText(p, e) }); }
  };
  return (
    <div className="space-y-3 rounded-xl border border-line bg-white p-3 text-sm" data-testid="promo-preset-summary" data-preset="weekly_pick">
      {est ? (
        <div className="rounded-lg bg-[#F6FBF9] p-2 text-xs" data-testid="promo-preset-estimate" data-unit={est.unit} data-from-balance={est.fromBalance ?? ""}>
          <p className="font-medium">{p.presetPays.weekly} · {fillP(p.presetUnitWeek, { price: vnd(est.unit) })}</p>
          {est.fromBalance != null && <p>{fillP(p.presetWeekFromBalance, { n: est.fromBalance })}</p>}
        </div>
      ) : <p className="text-xs text-[#8a3f26]" data-testid="promo-preset-no-price">{p.presetNoPrice}</p>}
      <p className="text-xs text-muted">{p.presetWeekNote}</p>
      {grid.isLoading ? <p className="text-muted">…</p> : next
        ? <Button onClick={() => buy(next.week_start)} disabled={!est} data-testid="promo-preset-week-buy" data-week={next.week_start}>{fillP(p.presetWeekBuy, { from: dm(next.week_start), to: dm(addDays(next.week_start, 6)) })}</Button>
        : <p className="text-xs text-muted" data-testid="promo-preset-week-none">{p.presetWeekNone}</p>}
      <Msg m={msg} />
    </div>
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
