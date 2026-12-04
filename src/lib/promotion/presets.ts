/**
 * Promotion campaign presets (D204, PO 04/12/2026). A preset is a ready-made answer to the campaign form: the owner
 * picks one instead of filling every field. Each preset only builds the same save_campaign payload the full form
 * sends; the database (0036) still validates every field, so a preset can never do more than the form.
 *
 *   new_customers — "Khách mới · Lên đầu Gần đây": per booking, Nearby, own area + 2 km, promotes the class with the
 *                   first-visit offer (or else the trial class) when one exists.
 *   trial_list    — "Lớp thử · Danh sách Pilates": per booking, category list, promotes the trial class (needs one).
 *   more_views    — "Tăng lượt xem": per tap, Nearby + category list, the whole venue.
 *   weekly_pick   — "Gợi ý tuần này": buy the next open weekly slot (0036 buy_weekly_slot) — the place then shows in the
 *                   customer-side weekly block (D203, 0040). Fixed staff price per week, paid from the balance.
 *   custom        — "Tự chọn": the full form.
 *
 * Estimates come ONLY from the staff-set prices in promotion_settings — never invented. If a price is null the preset
 * is shown as "price not set" and cannot be started. The daily cap starts from the staff default (null → the owner
 * must type one).
 */
import type { Campaign, CampaignInput, PayModel, PromotionSettings, WeekCell } from "./api";
import type { Placement } from "./sponsored";

/** Presets that build a campaign (save_campaign). */
export type ReadyPresetId = "new_customers" | "trial_list" | "more_views";
export type PresetId = ReadyPresetId | "weekly_pick" | "custom";

export interface PresetSpec {
  id: ReadyPresetId;
  pay_model: PayModel;
  placements: Placement[];
  radius_km: number;
  /** which offer the preset promotes: the first-visit class (else trial), the trial class, or the whole venue */
  offer: "first_visit_or_trial" | "trial" | "venue";
  /** true when the preset makes no sense without that offer (trial_list without a trial class) */
  needsOffer: boolean;
}

export const PRESETS: readonly PresetSpec[] = [
  { id: "new_customers", pay_model: "per_booking", placements: ["nearby"], radius_km: 2, offer: "first_visit_or_trial", needsOffer: false },
  { id: "trial_list", pay_model: "per_booking", placements: ["category_list"], radius_km: 3, offer: "trial", needsOffer: true },
  { id: "more_views", pay_model: "per_tap", placements: ["nearby", "category_list"], radius_km: 3, offer: "venue", needsOffer: false },
];
export const PRESET_IDS: readonly PresetId[] = [...PRESETS.map((p) => p.id), "weekly_pick", "custom"];
export const presetSpec = (id: ReadyPresetId): PresetSpec => PRESETS.find((p) => p.id === id)!;

/** What the business has published, as the preset needs it. Titles are the published offer titles (campaign offer_key). */
export interface PresetContext {
  offers: { title: string; kind?: string }[];
  /** title of the class the business's live first-visit offer is on, if any */
  firstVisitTitle: string | null;
}

export function presetOffer(spec: PresetSpec, ctx: PresetContext): string | null {
  const trial = ctx.offers.find((o) => o.kind === "trial" && o.title.trim())?.title ?? null;
  if (spec.offer === "first_visit_or_trial") return ctx.firstVisitTitle ?? trial;
  if (spec.offer === "trial") return trial;
  return null;
}

export type PresetBlock = "promotion_off" | "price_not_set" | "needs_trial";

/** Why a preset cannot be started right now, or null when it can. */
export function presetBlock(id: Exclude<PresetId, "custom">, st: PromotionSettings | null | undefined, ctx: PresetContext): PresetBlock | null {
  if (!st?.enabled) return "promotion_off";
  if (id === "weekly_pick") return st.weekly_slot_price == null ? "price_not_set" : null;
  const spec = presetSpec(id);
  if (presetUnitPrice(st, spec.pay_model) == null) return "price_not_set";
  if (spec.needsOffer && presetOffer(spec, ctx) == null) return "needs_trial";
  return null;
}

export function presetUnitPrice(st: PromotionSettings | null | undefined, m: PayModel): number | null {
  return (m === "per_booking" ? st?.price_per_booking : st?.price_per_tap) ?? null;
}

/** The daily cap a preset starts from: the staff default, raised to one charge if staff set it below the unit price. */
export function defaultDailyCap(st: PromotionSettings | null | undefined, m: PayModel): number | null {
  const d = st?.default_daily_cap ?? null;
  const unit = presetUnitPrice(st, m);
  if (d == null || unit == null) return null;
  return Math.max(d, unit);
}

/** The save_campaign payload for a preset. dailyCap is the owner's (or the staff default) — never made up here. */
export function presetCampaign(id: ReadyPresetId, ctx: PresetContext, dailyCap: number): CampaignInput {
  const spec = presetSpec(id);
  return { pay_model: spec.pay_model, placements: [...spec.placements], radius_km: spec.radius_km, daily_cap: dailyCap, offer_key: presetOffer(spec, ctx) };
}

export interface PresetEstimate {
  pay_model: PayModel;
  unit: number;
  /** most charges per day the cap allows */
  perDay: number | null;
  /** charges the current balance pays for */
  fromBalance: number | null;
}

/** Arithmetic on staff-set prices only; null when the price is not set (then nothing is estimated). */
export function presetEstimate(st: PromotionSettings | null | undefined, m: PayModel, dailyCap: number | null, balance: number | null): PresetEstimate | null {
  const unit = presetUnitPrice(st, m);
  if (unit == null || unit <= 0) return null;
  return {
    pay_model: m, unit,
    perDay: dailyCap != null && dailyCap >= unit ? Math.floor(dailyCap / unit) : null,
    fromBalance: balance != null ? Math.floor(balance / unit) : null,
  };
}

/** Which preset a saved campaign is (same pay model, placements, radius and offer), else custom. */
export function matchPreset(c: Pick<Campaign, "pay_model" | "placements" | "radius_km" | "offer_key"> | null | undefined, ctx: PresetContext): PresetId {
  if (!c) return "custom";
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  for (const spec of PRESETS) {
    if (spec.pay_model === c.pay_model && same(spec.placements, c.placements) && Number(c.radius_km) === spec.radius_km && (c.offer_key ?? null) === presetOffer(spec, ctx)) return spec.id;
  }
  return "custom";
}

/** "Gợi ý tuần này": the weekly price (staff-set) and how many weeks the balance pays for; null when no price. */
export function weeklyEstimate(st: PromotionSettings | null | undefined, balance: number | null): { unit: number; fromBalance: number | null } | null {
  const unit = st?.weekly_slot_price ?? null;
  if (unit == null || unit <= 0) return null;
  return { unit, fromBalance: balance != null ? Math.floor(balance / unit) : null };
}

/** The first of the upcoming weeks (promotion_weekly_grid) this business does not hold and that still has a place. */
export function nextOpenWeek(grid: readonly WeekCell[] | null | undefined): WeekCell | null {
  return (grid ?? []).find((w) => !w.mine && w.taken < w.capacity) ?? null;
}
