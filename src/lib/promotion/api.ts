"use client";
/**
 * Promotion data access (D190, migration 0036). Every write is an RPC; the database checks partner access, admin role,
 * balance (never below 0), eligibility and idempotency. Reads go through RLS (owners: own business; staff: all).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Placement, SponsoredPick } from "./sponsored";

export class PromotionError extends Error {}
const fail = (e: { message: string } | null) => { if (e) throw new PromotionError(e.message); };

export interface PromotionSettings {
  enabled: boolean; price_per_booking: number | null; price_per_tap: number | null; weekly_slot_price: number | null; max_weekly_slots_per_area: number;
  /** D204 · daily cap a preset starts from; null = the owner chooses */ default_daily_cap?: number | null;
  topup_amounts: number[]; bank_bin: string | null; bank_account_no: string | null; bank_account_name: string | null; updated_at?: string;
}
export type PayModel = "per_booking" | "per_tap";
export interface Campaign {
  id: string; establishment_id: string; pay_model: PayModel; placements: Placement[]; neighbourhood: string; radius_km: number; daily_cap: number;
  offer_key: string | null; status: "active" | "paused" | "stopped_auto"; stop_reason: "owner" | "staff" | "no_shows" | "reports" | null; stop_note: string | null; updated_at: string;
}
export interface LedgerRow { id: number; establishment_id: string; amount: number; kind: "topup" | "booking" | "tap" | "weekly_slot" | "refund" | "adjustment"; ref: string | null; note: string | null; created_at: string }
export interface Topup { id: string; establishment_id: string; amount: number; reference: string; status: "pending" | "credited" | "cancelled"; created_at: string; decided_at: string | null; note: string | null }
export interface WeekCell { week_start: string; capacity: number; price: number | null; taken: number; mine: boolean }
export interface PromotionStats { views: number; taps: number; bookings: number; spent: number; balance: number }
export interface CampaignInput { pay_model: PayModel; placements: Placement[]; radius_km: number; daily_cap: number; offer_key: string | null }

/** "promotion_refused:week_full" → "week_full"; also the generic not_partner / not_admin codes. */
export function promotionErrorCode(message: string | undefined): string {
  const m = message ?? "";
  const r = m.match(/promotion_refused:([a-z_]+)/);
  if (r) return r[1];
  for (const c of ["not_partner", "not_admin", "not_staff"]) if (m.includes(c)) return c;
  return "unknown";
}

/** Prices + K's bank account are set by the PO; until then the matching feature stays closed. */
export const topupOpen = (s: PromotionSettings | null | undefined) => Boolean(s?.enabled && s.bank_bin && s.bank_account_no && s.bank_account_name);
export const unitPrice = (s: PromotionSettings | null | undefined, m: PayModel) => (m === "per_booking" ? s?.price_per_booking : s?.price_per_tap) ?? null;
export const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)}₫`;

export async function getSettings(sb: SupabaseClient): Promise<PromotionSettings | null> {
  const { data, error } = await sb.from("promotion_settings").select("enabled,price_per_booking,price_per_tap,weekly_slot_price,max_weekly_slots_per_area,default_daily_cap,topup_amounts,bank_bin,bank_account_no,bank_account_name,updated_at").maybeSingle(); fail(error);
  return (data as PromotionSettings | null) ?? null;
}
export async function saveSettings(sb: SupabaseClient, v: Partial<PromotionSettings>) { const { error } = await sb.rpc("staff_save_promotion_settings", { v }); fail(error); }

export async function balance(sb: SupabaseClient, est: string): Promise<number> { const { data, error } = await sb.rpc("promotion_my_balance", { est }); fail(error); return Number(data ?? 0); }
export async function stats(sb: SupabaseClient, est: string): Promise<PromotionStats> { const { data, error } = await sb.rpc("promotion_stats", { est }); fail(error); return data as PromotionStats; }
export async function ledger(sb: SupabaseClient, est?: string, limit = 50): Promise<LedgerRow[]> {
  let q = sb.from("promotion_ledger").select("id,establishment_id,amount,kind,ref,note,created_at").order("created_at", { ascending: false }).limit(limit);
  if (est) q = q.eq("establishment_id", est);
  const { data, error } = await q; fail(error); return (data ?? []) as LedgerRow[];
}
export async function topups(sb: SupabaseClient, opts: { est?: string; status?: Topup["status"] } = {}): Promise<Topup[]> {
  let q = sb.from("promotion_topups").select("id,establishment_id,amount,reference,status,created_at,decided_at,note").order("created_at", { ascending: false }).limit(100);
  if (opts.est) q = q.eq("establishment_id", opts.est);
  if (opts.status) q = q.eq("status", opts.status);
  const { data, error } = await q; fail(error); return (data ?? []) as Topup[];
}
export async function createTopup(sb: SupabaseClient, est: string, amt: number): Promise<{ id: string; reference: string; amount: number }> {
  const { data, error } = await sb.rpc("create_topup", { est, amt }); fail(error); return data;
}
export async function cancelTopup(sb: SupabaseClient, tid: string) { const { error } = await sb.rpc("cancel_topup", { tid }); fail(error); }
export async function creditTopup(sb: SupabaseClient, tid: string, note?: string) { const { error } = await sb.rpc("staff_credit_topup", { tid, credit_note: note ?? null }); fail(error); }
export async function adjustBalance(sb: SupabaseClient, est: string, amt: number, reason: string) { const { error } = await sb.rpc("staff_adjust_balance", { est, amt, reason }); fail(error); }

export async function campaigns(sb: SupabaseClient, est?: string): Promise<Campaign[]> {
  let q = sb.from("promotion_campaigns").select("id,establishment_id,pay_model,placements,neighbourhood,radius_km,daily_cap,offer_key,status,stop_reason,stop_note,updated_at").order("updated_at", { ascending: false });
  if (est) q = q.eq("establishment_id", est);
  const { data, error } = await q; fail(error);
  return ((data ?? []) as Campaign[]).map((c) => ({ ...c, radius_km: Number(c.radius_km) }));
}
export async function saveCampaign(sb: SupabaseClient, est: string, details: CampaignInput) { const { error } = await sb.rpc("save_campaign", { est, details }); fail(error); }
export async function pauseCampaign(sb: SupabaseClient, est: string, pause: boolean, note?: string) { const { error } = await sb.rpc("pause_campaign", { est, pause, note: note ?? null }); fail(error); }

export async function weeklyGrid(sb: SupabaseClient, est: string, exp: string): Promise<WeekCell[]> { const { data, error } = await sb.rpc("promotion_weekly_grid", { est, exp }); fail(error); return (data ?? []) as WeekCell[]; }
export async function buyWeeklySlot(sb: SupabaseClient, est: string, exp: string, week: string) { const { error } = await sb.rpc("buy_weekly_slot", { est, exp, week }); fail(error); }

export async function getSponsored(sb: SupabaseClient, placement: Placement, exp: string, point: { lat: number; lon: number } | null, viewer: string): Promise<SponsoredPick | null> {
  const { data, error } = await sb.rpc("get_sponsored", { placement, exp, lat: point?.lat ?? null, lon: point?.lon ?? null, viewer });
  if (error) return null; // an ad is never worth an error on the customer's screen
  return (data as SponsoredPick | null) ?? null;
}
/** PROMO-06 (D203, migration 0040): this week's weekly-slot holders for the "Gợi ý tuần này" block, minus `exclude`. */
export async function getWeeklyPicks(sb: SupabaseClient, placement: Placement, exp: string, point: { lat: number; lon: number } | null, viewer: string, exclude: string | null): Promise<SponsoredPick[]> {
  const { data, error } = await sb.rpc("get_weekly_picks", { placement, exp, lat: point?.lat ?? null, lon: point?.lon ?? null, viewer, exclude });
  if (error || !Array.isArray(data)) return []; // never an error on the customer's screen
  return data as SponsoredPick[];
}
export async function recordAdTap(sb: SupabaseClient, target: string, viewer: string, placement: Placement) {
  await sb.rpc("record_ad_tap", { target, viewer, placement });
}
