/**
 * S6-01 (audit 30 Nov): "Under 50k" must be actionable. The live Bến Thành office-lunch shortlist showed
 * Bánh mì Huỳnh Hoa at 38,000–78,000 ₫ as if it fitted a 50k cap. A branch counts as "within budget" only when its
 * own recorded price sits inside the budget; a range that crosses the cap, or no dish price, is "Confirm first".
 * Real bundled data; the engine never edits it.
 */
import { describe, expect, it } from "vitest";
import { getFoodData } from "@/lib/data/catalogue";
import { buildAvailabilityIndex } from "@/lib/food/availability";
import { branchFacts, confirmFirst, pickBranch } from "@/lib/food/branch";
import { HCMC_CENTER } from "@/lib/food/hcmc";
import { DEFAULT_WTE, evaluate, plannedMealAt, recommend, type VenueMatch, type WhatToEatFilters, type WteContext } from "@/lib/food/what-to-eat";
import { applyPreset, PRESETS } from "@/lib/food/what-to-eat-presets";

const data = getFoodData();
const availability = buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: false });
const NOW = new Date("2026-11-30T11:15:00+07:00"); // Monday, before lunch, at the Bến Thành anchor
const ctx: WteContext = { availability, origin: HCMC_CENTER, now: NOW, dishById: new Map(data.dishes.map((d) => [d.id, d])), history: { tried: {}, saved: [], ratings: {}, notInterested: new Set() } };
const dish = (id: string) => data.dishes.find((d) => d.id === id)!;
const officeLunch = PRESETS.find((p) => p.filters.occasion === "office-lunch")!;
/** The audit's flow: office lunch, under 50k, within 2 km, open now. */
const AUDIT: WhatToEatFilters = { ...applyPreset(officeLunch), budgetMaxVnd: 50_000, maxDistanceKm: 2, openNow: true };
const huynhHoa = (venues: VenueMatch[]) => venues.find((v) => v.restaurant.id === "banh-mi-huynh-hoa");

describe("budget shortlist is actionable (S6-01)", () => {
  it("fixture check: Huỳnh Hoa's own recorded bánh mì price is the 38,000–78,000 ₫ range from the audit", () => {
    const link = data.links.find((l) => l.dishId === "banh-mi-sai-gon" && l.restaurantId === "banh-mi-huynh-hoa")!;
    expect(link.priceVnd).toEqual({ min: 38_000, max: 78_000 });
  });

  it("regression: 38,000–78,000 ₫ under a 50k cap is 'confirm price first', never 'within budget'", () => {
    const rec = evaluate(dish("banh-mi-sai-gon"), AUDIT, ctx)!;
    const v = huynhHoa(rec.venues)!;
    expect(v, "a range that crosses the cap is kept, not hidden").toBeTruthy();
    expect(v.priceFit).toBe("crosses");
    const facts = branchFacts(v, NOW);
    expect(facts.priceFit).toBe("crosses");
    expect(confirmFirst(facts, [])).toContainEqual({ kind: "price", overBudget: true });
    if (pickBranch(rec.venues)!.restaurant.id === "banh-mi-huynh-hoa") {
      expect(rec.reasons.map((r) => r.en).join(" ")).not.toMatch(/Within your budget/);
      expect(rec.cautions.map((r) => r.en).join(" ")).toMatch(/goes over your budget — confirm price first/);
    }
  });

  it("the same range fits once the whole of it is inside the budget (under 100k)", () => {
    const rec = evaluate(dish("banh-mi-sai-gon"), { ...AUDIT, budgetMaxVnd: 100_000 }, ctx)!;
    expect(huynhHoa(rec.venues)!.priceFit).toBe("fits");
    expect(confirmFirst(branchFacts(huynhHoa(rec.venues)!, NOW), []).some((i) => i.kind === "price")).toBe(false);
  });

  it("across the whole audit shortlist, 'within budget' appears only when the shown branch's own price fits", () => {
    const res = recommend(data.dishes, AUDIT, ctx);
    for (const x of [...res.results, ...res.alternatives]) {
      const b = pickBranch(x.venues)!;
      const inBudget = x.reasons.some((r) => /Within your budget/.test(r.en));
      if (inBudget) expect(b.priceFit, x.dish.id).toBe("fits"); // never claimed without a fit (the card's price row shows the fit itself)
      if (b.priceFit === "fits") expect(b.priceVnd!.max).toBeLessThanOrEqual(50_000);
      if (b.priceFit !== "fits") expect(confirmFirst(branchFacts(b, NOW), []).some((i) => i.kind === "price"), x.dish.id).toBe(true);
    }
  });

  it("a venue price tier is not a dish price: it never makes a branch 'within budget'", () => {
    for (const d of data.dishes) {
      const rec = evaluate(d, { ...DEFAULT_WTE, budgetMaxVnd: 50_000 }, ctx);
      for (const v of rec?.venues ?? []) if (!v.priceVnd) expect(v.priceFit, `${d.id} @ ${v.restaurant.id}`).toBe("unknown");
    }
  });

  it("with a fitting and a crossing branch in walking distance, the fitting one is shown", () => {
    const base = { restaurant: data.restaurants[0], status: "source-listed" };
    const near = { ...base, km: 0.2, priceVnd: { min: 38_000, max: 78_000 }, priceFit: "crosses" as const };
    const fit = { ...base, km: 0.7, priceVnd: { min: 35_000, max: 45_000 }, priceFit: "fits" as const };
    expect(pickBranch([near, fit])).toBe(fit);
    // …but never one outside the 1 km walking band (D95)
    expect(pickBranch([near, { ...fit, km: 1.5 }])).toBe(near);
  });

  it("office lunch says whether the branch is open at 12:00 today, and prefers one that is", () => {
    expect(plannedMealAt("lunch", NOW).toISOString()).toBe("2026-11-30T05:00:00.000Z"); // 12:00 HCMC
    const rec = evaluate(dish("banh-mi-sai-gon"), AUDIT, ctx)!;
    const v = huynhHoa(rec.venues)!;
    expect(v.mealOpen).toBe(true); // 06:00–22:00 recorded
    const f = branchFacts(v, NOW);
    expect(f.mealTime).toBe("12:00");
    const base = { restaurant: data.restaurants[0], status: "source-listed", km: 0.2 };
    const closed = { ...base, mealOpen: false };
    const open = { ...base, km: 0.9, mealOpen: true };
    expect(pickBranch([closed, open])).toBe(open);
  });

  it("no budget and no meal planned → no budget or meal-time verdicts are attached", () => {
    const rec = evaluate(dish("banh-mi-sai-gon"), DEFAULT_WTE, ctx)!;
    for (const v of rec.venues) { expect(v.priceFit).toBeUndefined(); expect(v.mealOpen).toBeUndefined(); }
  });
});
