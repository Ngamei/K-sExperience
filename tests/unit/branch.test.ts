/** Sprint 5 C1 — coherent branch card: every fact on a lunch option comes from one branch (real bundled data). */
import { describe, expect, it } from "vitest";
import { getFoodData } from "@/lib/data/catalogue";
import { buildAvailabilityIndex } from "@/lib/food/availability";
import { NEARBY_BAND_KM, actionability, branchFacts, confirmFirst, pickBranch, type BranchCandidate } from "@/lib/food/branch";
import { HCMC_CENTER } from "@/lib/food/hcmc";
import { DEFAULT_WTE, evaluate, type WteContext } from "@/lib/food/what-to-eat";
import { isGoogleMapsPlaceUrl } from "@/lib/geo/maps-link";

const data = getFoodData();
const availability = buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: false });
const NOW = new Date("2026-11-27T12:00:00+07:00"); // Friday lunch
const ctx: WteContext = { availability, origin: HCMC_CENTER, now: NOW, dishById: new Map(data.dishes.map((d) => [d.id, d])), history: { tried: {}, saved: [], ratings: {}, notInterested: new Set() } };
const rest = (id: string) => data.restaurants.find((r) => r.id === id)!;

describe("coherent branch card (C1)", () => {
  it("regression: bánh mì Sài Gòn never shows Huỳnh Hoa's price next to Như Lan's name", () => {
    const rec = evaluate(data.dishes.find((d) => d.id === "banh-mi-sai-gon")!, DEFAULT_WTE, ctx)!;
    const b = pickBranch(rec.venues)!;
    const f = branchFacts(b, NOW);
    const link = data.links.find((l) => l.dishId === "banh-mi-sai-gon" && l.restaurantId === f.restaurant.id)!;
    // the price shown is this branch's own link price (or none) — never another branch's
    expect(f.price && { min: f.price.min, max: f.price.max }).toEqual(link.priceVnd ?? null);
    expect(f.checkedOn).toBe(link.lastVerified ?? null);
  });

  it("every branch fact belongs to the picked branch, for every dish with places", () => {
    for (const d of data.dishes) {
      const rec = evaluate(d, DEFAULT_WTE, ctx);
      const b = rec && pickBranch(rec.venues);
      if (!b) continue;
      const f = branchFacts(b, NOW);
      const link = data.links.find((l) => !l.isSample && l.dishId === d.id && l.restaurantId === f.restaurant.id)!;
      expect(link, `${d.id} @ ${f.restaurant.id}`).toBeTruthy();
      expect(f.price ? { min: f.price.min, max: f.price.max } : null).toEqual(link.priceVnd ?? null);
      expect(f.price?.unit ?? null).toBe(link.priceUnit ?? null);
      expect(f.hoursToday).toEqual(f.restaurant.openingHours ? f.restaurant.openingHours.fri : null);
      expect(f.maps.exact).toBe(isGoogleMapsPlaceUrl(f.restaurant.googleMapsUrl));
      expect(f.maps.url).toMatch(/^https:\/\/(www\.google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.com)/);
    }
  });

  it("picks the most actionable branch within the walking band, never a far one", () => {
    const [a, b] = data.restaurants.filter((r) => !r.isSample && r.openingHours).slice(0, 2);
    const bare = { ...b, openingHours: undefined, googleMapsUrl: undefined, coordinatePrecision: "street" as const };
    const near: BranchCandidate = { restaurant: bare, km: 0.4, status: "source-listed" };
    const rich: BranchCandidate = { restaurant: a, km: 0.4 + NEARBY_BAND_KM - 0.1, status: "source-listed", priceVnd: { min: 40000, max: 40000 }, priceUnit: "bowl" };
    const far: BranchCandidate = { ...rich, km: 0.4 + NEARBY_BAND_KM + 0.5 };
    expect(actionability(rich)).toBeGreaterThan(actionability(near));
    expect(pickBranch([near, rich])).toBe(rich);
    expect(pickBranch([near, far])).toBe(near);
    expect(pickBranch([])).toBeUndefined();
  });

  it("unknown stays unknown: no price, no hours → null (shown as 'not recorded'), unit only with its price", () => {
    const r = { ...rest(data.links.find((l) => !l.isSample)!.restaurantId), openingHours: undefined };
    const f = branchFacts({ restaurant: r, km: 1, status: "source-listed" }, NOW);
    expect(f.price).toBeNull();
    expect(f.hoursToday).toBeNull();
    expect(f.openNow).toBeNull();
    expect(branchFacts({ restaurant: r, km: 1, status: "source-listed", priceVnd: { min: 45000, max: 45000 }, priceUnit: "bowl" }, NOW).price).toEqual({ min: 45000, max: 45000, unit: "bowl" });
  });
});

describe("Confirm first (C4)", () => {
  const known = data.restaurants.find((r) => !r.isSample && r.openingHours && r.coordinatePrecision === "exact")!;
  it("lists allergen status first, then only this branch's unknowns — never a known fact", () => {
    const full = branchFacts({ restaurant: known, km: 1, status: "source-listed", priceVnd: { min: 40000, max: 40000 } }, NOW);
    expect(confirmFirst(full, [])).toEqual([]);
    expect(confirmFirst(full, ["peanut"])).toEqual([{ kind: "allergen", allergens: ["peanut"] }]);
    const bare = branchFacts({ restaurant: { ...known, openingHours: undefined, coordinatePrecision: "street", googleMapsUrl: undefined }, km: 1, status: "source-listed" }, NOW);
    expect(confirmFirst(bare, ["peanut"]).map((i) => i.kind)).toEqual(["allergen", "price", "hours", "location"]);
    expect(confirmFirst(null, [])).toEqual([]);
  });
  it("an approximate pin with a researched place link is not an unknown location", () => {
    const f = branchFacts({ restaurant: { ...known, coordinatePrecision: "street", googleMapsUrl: "https://maps.app.goo.gl/abc" }, km: 1, status: "source-listed", priceVnd: { min: 1000, max: 1000 } }, NOW);
    expect(confirmFirst(f, []).map((i) => i.kind)).not.toContain("location");
  });
});
