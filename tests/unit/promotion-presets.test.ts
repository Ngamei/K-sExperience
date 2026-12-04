import { describe, expect, it } from "vitest";
import type { PromotionSettings } from "@/lib/promotion/api";
import { defaultDailyCap, matchPreset, PRESET_IDS, presetBlock, presetCampaign, presetEstimate, presetOffer, presetSpec, type PresetContext } from "@/lib/promotion/presets";
import { offerPriceProblem } from "@/lib/booking/payment";

// TEST VALUES only — the PO / staff set the real prices in Admin.
const st = (over: Partial<PromotionSettings> = {}): PromotionSettings => ({
  enabled: true, price_per_booking: 50000, price_per_tap: 2000, weekly_slot_price: null, max_weekly_slots_per_area: 2, default_daily_cap: 200000,
  topup_amounts: [], bank_bin: null, bank_account_no: null, bank_account_name: null, ...over,
});
const withTrial: PresetContext = { offers: [{ title: "Reformer nhóm nhỏ", kind: "class" }, { title: "Buổi tập thử", kind: "trial" }], firstVisitTitle: null };
const withFirstVisit: PresetContext = { ...withTrial, firstVisitTitle: "Reformer nhóm nhỏ" };
const bare: PresetContext = { offers: [{ title: "Gói 10 buổi", kind: "package" }], firstVisitTitle: null };

describe("promotion presets → save_campaign payload (D201)", () => {
  it("lists the three ready-made presets and Custom; no weekly preset until the weekly block is on main", () => {
    expect(PRESET_IDS).toEqual(["new_customers", "trial_list", "more_views", "custom"]);
  });

  it("Khách mới: per booking, Nearby, own area + 2 km, the first-visit class first, else the trial, else the whole venue", () => {
    expect(presetCampaign("new_customers", withFirstVisit, 200000)).toEqual({ pay_model: "per_booking", placements: ["nearby"], radius_km: 2, daily_cap: 200000, offer_key: "Reformer nhóm nhỏ" });
    expect(presetCampaign("new_customers", withTrial, 200000).offer_key).toBe("Buổi tập thử");
    expect(presetCampaign("new_customers", bare, 200000).offer_key).toBeNull();
  });

  it("Lớp thử: per booking, category list, the trial class — and needs one", () => {
    expect(presetCampaign("trial_list", withTrial, 150000)).toEqual({ pay_model: "per_booking", placements: ["category_list"], radius_km: 3, daily_cap: 150000, offer_key: "Buổi tập thử" });
    expect(presetBlock("trial_list", st(), bare)).toBe("needs_trial");
    expect(presetBlock("trial_list", st(), withTrial)).toBeNull();
  });

  it("Tăng lượt xem: per tap, Nearby + category list, whole venue", () => {
    expect(presetCampaign("more_views", withFirstVisit, 20000)).toEqual({ pay_model: "per_tap", placements: ["nearby", "category_list"], radius_km: 3, daily_cap: 20000, offer_key: null });
  });

  it("is blocked while promotion is off or the staff price for its pay model is not set (never an invented price)", () => {
    expect(presetBlock("new_customers", st({ enabled: false }), withTrial)).toBe("promotion_off");
    expect(presetBlock("new_customers", st({ price_per_booking: null }), withTrial)).toBe("price_not_set");
    expect(presetBlock("more_views", st({ price_per_tap: null }), withTrial)).toBe("price_not_set");
    expect(presetBlock("more_views", st(), withTrial)).toBeNull();
    expect(presetEstimate(st({ price_per_tap: null }), "per_tap", 20000, 100000)).toBeNull();
  });

  it("daily cap starts from the staff default (null → the owner chooses), never below one charge", () => {
    expect(defaultDailyCap(st(), "per_booking")).toBe(200000);
    expect(defaultDailyCap(st({ default_daily_cap: null }), "per_booking")).toBeNull();
    expect(defaultDailyCap(st({ default_daily_cap: 10000 }), "per_booking")).toBe(50000);
    expect(defaultDailyCap(st({ price_per_booking: null }), "per_booking")).toBeNull();
  });

  it("estimates are arithmetic on staff prices only", () => {
    expect(presetEstimate(st(), "per_booking", 200000, 500000)).toEqual({ pay_model: "per_booking", unit: 50000, perDay: 4, fromBalance: 10 });
    expect(presetEstimate(st(), "per_tap", 20000, null)).toEqual({ pay_model: "per_tap", unit: 2000, perDay: 10, fromBalance: null });
    expect(presetEstimate(st(), "per_booking", 10000, 0)).toMatchObject({ perDay: null, fromBalance: 0 }); // cap below one charge
  });

  it("a saved campaign is recognised as its preset, anything else as Custom", () => {
    const c = { ...presetCampaign("new_customers", withFirstVisit, 200000) };
    expect(matchPreset(c, withFirstVisit)).toBe("new_customers");
    expect(matchPreset({ ...presetCampaign("more_views", bare, 20000), placements: ["category_list", "nearby"] }, bare)).toBe("more_views");
    expect(matchPreset({ ...c, radius_km: 5 }, withFirstVisit)).toBe("custom");
    expect(matchPreset(null, bare)).toBe("custom");
    expect(presetOffer(presetSpec("more_views"), withFirstVisit)).toBeNull();
  });
});

describe("first-visit discount cap = 90 % (PO, D201)", () => {
  it("90 % off is allowed, 91 % is refused", () => {
    expect(offerPriceProblem(45000, 450000, 90)).toBeNull();
    expect(offerPriceProblem(40500, 450000, 90)).toBe("discount_over_cap");
  });
});
