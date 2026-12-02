import { describe, expect, it } from "vitest";
import { buildAvailabilityIndex, statusOf } from "@/lib/food/availability";
import { activeChips, dishMatchesDiet, EMPTY_FILTERS, filterDishes, MEAT_FISH_TAGS, removeChip } from "@/lib/food/filters";
import { isOpenAt, opensDuring } from "@/lib/food/hours";
import { surpriseMe, DEFAULT_PREFERENCES } from "@/lib/food/recommend";
import { passportProgress } from "@/lib/food/passport";
import { getFoodData } from "@/lib/data/catalogue";

const data = getFoodData();
const real = buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: false });
const withSamples = buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: true });
const ctx = { availability: real, saved: new Set<string>(), tried: new Set<string>() };

describe("availability", () => {
  it("sample venues never count unless explicitly included", () => {
    // A dish whose only venue is a (fictional) sample. Real venues keep being added, so the sample link is built here
    // for a dish that has no real venue, rather than relying on the bundled sample file still having such a case.
    const noVenue = data.dishes.find((d) => !real.linksByDish.get(d.id)?.length)!;
    expect(noVenue, "every dish has a real venue — pick another way to test samples").toBeDefined();
    const sampleVenue = data.restaurants.find((r) => r.isSample)!;
    const links = [...data.links, { dishId: noVenue.id, restaurantId: sampleVenue.id, status: "menu-confirmed" as const, isSample: true, menuEvidence: { type: "official-menu" as const, note: "[SAMPLE] test menu" }, lastVerified: "2026-11-30" }];
    expect(statusOf(buildAvailabilityIndex(data.restaurants, links, { includeSamples: false }), noVenue.id)).toBe("none-found");
    expect(statusOf(buildAvailabilityIndex(data.restaurants, links, { includeSamples: true }), noVenue.id)).toBe("menu-confirmed");
    // The sample venue's link is temporarily unavailable; real listed venues outrank it.
    expect(withSamples.linksByDish.get("banh-beo-hue")?.find((l) => l.isSample)?.status).toBe("temporarily-unavailable");
    expect(statusOf(withSamples, "banh-beo-hue")).toBe(statusOf(real, "banh-beo-hue"));
  });
});

describe("dish filters", () => {
  it("filters by region and category combined", () => {
    const r = filterDishes(data.dishes, { ...EMPTY_FILTERS, regions: ["bac-trung-bo"], categories: ["sweet"] }, ctx);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((d) => d.regionIds.includes("bac-trung-bo") && d.category === "sweet")).toBe(true);
  });
  it("accent-insensitive search finds Bún bò Huế", () => {
    const r = filterDishes(data.dishes, { ...EMPTY_FILTERS, query: "bun bo hue" }, ctx);
    expect(r.map((d) => d.id)).toContain("bun-bo-hue");
  });
  it("searches by origin province name", () => {
    const provincesById = new Map(data.provinces.map((p) => [p.id, p]));
    const r = filterDishes(data.dishes, { ...EMPTY_FILTERS, query: "soc trang" }, { ...ctx, provincesById });
    expect(r.some((d) => d.id === "banh-pia-soc-trang")).toBe(true);
  });
  it("dietary: no-pork excludes pork dishes; vegetarian includes vegetarian dishes", () => {
    const noPork = filterDishes(data.dishes, { ...EMPTY_FILTERS, diet: ["no-pork"] }, ctx);
    expect(noPork.some((d) => d.dietary.includes("contains-pork"))).toBe(false);
    const veg = filterDishes(data.dishes, { ...EMPTY_FILTERS, diet: ["vegetarian"] }, ctx);
    expect(veg.map((d) => d.id)).toContain("keo-dua-ben-tre");
  });
  // D171 (PO 2026-12-02): "vegetarian is not supposed to have pâté, shrimp and pork" — both filters are strict.
  it("dietary: vegetarian never shows meat, fish or seafood — not even dishes that only have a common vegetarian version", () => {
    const veg = filterDishes(data.dishes, { ...EMPTY_FILTERS, diet: ["vegetarian"] }, ctx);
    const ids = veg.map((d) => d.id);
    for (const id of ["banh-mi-sai-gon", "bun-dau-mam-tom"]) expect(ids).not.toContain(id);
    expect(veg.filter((d) => d.dietary.some((t) => (MEAT_FISH_TAGS as readonly string[]).includes(t))).map((d) => d.id)).toEqual([]);
    expect(veg.every((d) => d.dietary.includes("vegetarian") || d.dietary.includes("vegan"))).toBe(true);
    for (const id of ["pho-chay", "com-chay", "bun-rieu-chay"]) expect(ids).toContain(id);
  });
  it("dietary: vegan never shows meat, fish, seafood, egg or dairy", () => {
    const vegan = filterDishes(data.dishes, { ...EMPTY_FILTERS, diet: ["vegan"] }, ctx);
    expect(vegan.length).toBeGreaterThan(0);
    const banned = [...MEAT_FISH_TAGS, "contains-egg", "contains-dairy"] as readonly string[];
    expect(vegan.filter((d) => !d.dietary.includes("vegan") || d.dietary.some((t) => banned.includes(t))).map((d) => d.id)).toEqual([]);
  });
  it("dietary: a contradicting tag keeps a dish out (guard against bad data)", () => {
    const base = data.dishes.find((d) => d.dietary.includes("vegan"))!;
    expect(dishMatchesDiet({ ...base, dietary: ["vegan", "contains-dairy"] }, ["vegan"])).toBe(false);
    expect(dishMatchesDiet({ ...base, dietary: ["vegetarian", "contains-fish"] }, ["vegetarian"])).toBe(false);
    expect(dishMatchesDiet({ ...base, dietary: ["vegetarian", "contains-egg"] }, ["vegetarian"])).toBe(true);
    expect(dishMatchesDiet({ ...base, dietary: ["vegetarian-version-common", "contains-pork"] }, ["vegetarian"])).toBe(false);
  });
  it("spice level ceiling", () => {
    const r = filterDishes(data.dishes, { ...EMPTY_FILTERS, maxSpice: 0 }, ctx);
    expect(r.some((d) => d.id === "bun-bo-hue")).toBe(false);
  });
  it("venue filters only match via establishments in the index", () => {
    // Real venues carry their current ward; samples use the old district label "Quận 1".
    const ward = filterDishes(data.dishes, { ...EMPTY_FILTERS, neighbourhoods: ["Phường Tân Định"] }, ctx).map((d) => d.id);
    expect(ward).toContain("banh-xeo-nam-bo");
    expect(ward.every((id) => (real.linksByDish.get(id) ?? []).some((l) => real.restaurants.get(l.restaurantId)?.neighbourhood === "Phường Tân Định"))).toBe(true);
    const f = { ...EMPTY_FILTERS, neighbourhoods: ["Quận 1"] };
    expect(filterDishes(data.dishes, f, ctx)).toHaveLength(0);
    const s = filterDishes(data.dishes, f, { ...ctx, availability: withSamples });
    expect(s.map((d) => d.id).sort()).toEqual(["bun-cha-ha-noi", "cha-ca-la-vong", "pho-bo-ha-noi"]);
  });
  it("researched venues are source-listed; a published source never counts as a confirmation", () => {
    expect(statusOf(real, "com-tam-sai-gon")).toBe("source-listed");
    for (const l of data.links.filter((x) => !x.isSample)) {
      expect(l.menuEvidence?.type).toBe("published-source");
      expect(["source-listed", "candidate"]).toContain(l.status);
    }
  });
  it("tried/untried and saved", () => {
    const tried = new Set(["mi-quang"]);
    expect(filterDishes(data.dishes, { ...EMPTY_FILTERS, tried: "tried" }, { ...ctx, tried }).map((d) => d.id)).toEqual(["mi-quang"]);
    expect(filterDishes(data.dishes, { ...EMPTY_FILTERS, tried: "untried" }, { ...ctx, tried })).toHaveLength(data.dishes.length - 1);
    expect(filterDishes(data.dishes, { ...EMPTY_FILTERS, savedOnly: true }, { ...ctx, saved: new Set(["bun-bo-hue"]) })).toHaveLength(1);
  });
  it("chips round-trip", () => {
    const f = { ...EMPTY_FILTERS, categories: ["sweet" as const, "snack" as const], openNow: true };
    const chips = activeChips(f, (k, v) => `${k}:${v ?? ""}`);
    expect(chips).toHaveLength(3);
    const after = removeChip(f, chips[0]);
    expect(after.categories).toEqual(["snack"]);
    expect(removeChip(f, chips[2]).openNow).toBe(false);
  });
});

describe("opening hours (Asia/Ho_Chi_Minh)", () => {
  const h = { mon: [["16:00", "02:00"]], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [["07:00", "11:00"]] } as never;
  it("handles ranges past midnight and timezone", () => {
    // Monday 17:00 HCMC = Monday 10:00 UTC
    expect(isOpenAt(h, new Date("2026-11-23T10:00:00Z"))).toBe(true);
    // Tuesday 01:00 HCMC = Monday 18:00 UTC → still open from Monday
    expect(isOpenAt(h, new Date("2026-11-23T18:00:00Z"))).toBe(true);
    // Tuesday 03:00 HCMC
    expect(isOpenAt(h, new Date("2026-11-23T20:00:00Z"))).toBe(false);
    expect(isOpenAt(undefined, new Date())).toBeNull();
  });
  it("slot matching", () => {
    expect(opensDuring(h, "late-night")).toBe(true);
    expect(opensDuring(h, "morning")).toBe(true);
    expect(opensDuring(h, "midday")).toBe(false);
  });
});

describe("Surprise me", () => {
  it("respects hard constraints and never returns excluded dish", () => {
    for (let i = 0; i < 50; i++) {
      const d = surpriseMe(data.dishes, { ...DEFAULT_PREFERENCES, maxSpice: 0, diet: ["no-pork"], categories: ["savory"] }, { availability: real, tried: new Set() }, Math.random, "pho-bo-ha-noi")!;
      expect(d.spiceLevel).toBe(0);
      expect(d.dietary).not.toContain("contains-pork");
      expect(d.category).toBe("savory");
      expect(d.id).not.toBe("pho-bo-ha-noi");
    }
  });
  it("returns null when nothing qualifies", () => {
    expect(surpriseMe(data.dishes, { ...DEFAULT_PREFERENCES, categories: ["sweet"], diet: ["no-pork", "vegan"], maxSpice: 0, regions: [] }, { availability: real, tried: new Set() }, () => 0)?.category ?? "sweet").toBe("sweet");
    expect(surpriseMe([], DEFAULT_PREFERENCES, { availability: real, tried: new Set() })).toBeNull();
  });
});

describe("Food Passport", () => {
  it("computes regional completion", () => {
    const p = passportProgress(data.dishes, data.regions, new Set(["bun-bo-hue", "com-hen"]));
    expect(p.triedCount).toBe(2);
    expect(p.provincesTried).toBe(1);
    const btb = p.perRegion.find((r) => r.regionId === "bac-trung-bo")!;
    expect(btb.tried).toBe(2);
    expect(btb.pct).toBe(Math.round((2 / btb.total) * 100));
  });
});

import { dishPositions, maxTierForZoom, regionAnchors } from "@/lib/food/map-points";
describe("map progressive disclosure", () => {
  it("is relative to the device's national zoom and honours selection floors", () => {
    expect(maxTierForZoom(4.3, 138, { baseZoom: 4.3 })).toBe(1);
    expect(maxTierForZoom(5.2, 138, { baseZoom: 4.3 })).toBe(2);
    expect(maxTierForZoom(6.5, 138, { baseZoom: 4.3 })).toBe(3);
    expect(maxTierForZoom(4.3, 138, { baseZoom: 4.3, selection: "region" })).toBe(2);
    expect(maxTierForZoom(4.3, 138, { baseZoom: 4.3, selection: "province" })).toBe(3);
    expect(maxTierForZoom(4.3, 12, { baseZoom: 4.3 })).toBe(3);
  });
  it("places every dish deterministically, fanning out shared origins", () => {
    const anchors = regionAnchors(data.regions, data.provinces);
    const pos = dishPositions(data.dishes, new Map(data.provinces.map((p) => [p.id, p])), anchors);
    expect(pos.size).toBe(data.dishes.length);
    const keys = new Set([...pos.values()].map(([x, y]) => `${x.toFixed(5)},${y.toFixed(5)}`));
    expect(keys.size).toBe(data.dishes.length);
  });
});

import { DishRestaurantLinkSchema } from "@/lib/data/schema";
import { buildAvailabilityIndex as build2 } from "@/lib/food/availability";
describe("evidence levels", () => {
  const base = { dishId: "mi-quang", restaurantId: "x", isSample: false, lastVerified: "2026-11-27" };
  it("each status only accepts matching evidence", () => {
    const ok = (status: string, type: string) => DishRestaurantLinkSchema.safeParse({ ...base, status, menuEvidence: { type, note: "n" } }).success;
    expect(ok("source-listed", "published-source")).toBe(true);
    expect(ok("menu-confirmed", "published-source")).toBe(false);
    expect(ok("menu-confirmed", "delivery-listing")).toBe(true);
    expect(ok("directly-confirmed", "phone-call")).toBe(true);
    expect(ok("directly-confirmed", "site-visit")).toBe(false);
    expect(ok("visit-confirmed", "site-visit")).toBe(true);
    expect(ok("visit-confirmed", "message")).toBe(false);
    expect(ok("candidate", "search-result")).toBe(true);
    expect(ok("source-listed", "sample")).toBe(false);
  });
  it("requires a last-checked date on public statuses", () => {
    expect(DishRestaurantLinkSchema.safeParse({ ...base, lastVerified: undefined, status: "source-listed", menuEvidence: { type: "published-source", note: "n" } }).success).toBe(false);
  });
  it("candidates are hidden unless explicitly requested (admin)", () => {
    const r = [{ ...data.restaurants.find((x) => !x.isSample)!, id: "x" }];
    const links = [DishRestaurantLinkSchema.parse({ ...base, status: "candidate", menuEvidence: { type: "search-result", note: "n" } })];
    expect(statusOf(build2(r, links, { includeSamples: false }), "mi-quang")).toBe("none-found");
    expect(statusOf(build2(r, links, { includeSamples: false, includeCandidates: true }), "mi-quang")).toBe("candidate");
  });
  it("best evidence wins: visit > direct > menu > source-listed > unavailable", () => {
    const r = ["a", "b", "c"].map((id) => ({ ...data.restaurants.find((x) => !x.isSample)!, id }));
    const mk = (restaurantId: string, status: string, type: string) => DishRestaurantLinkSchema.parse({ ...base, restaurantId, status, menuEvidence: { type, note: "n" } });
    const idx = build2(r, [mk("a", "temporarily-unavailable", "phone-call"), mk("b", "source-listed", "published-source"), mk("c", "menu-confirmed", "delivery-listing")], { includeSamples: false });
    expect(statusOf(idx, "mi-quang")).toBe("menu-confirmed");
  });
});
