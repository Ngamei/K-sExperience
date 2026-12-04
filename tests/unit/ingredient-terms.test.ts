/** D207: "Exclude ingredients" understands Vietnamese words (dish ingredients are recorded in English). */
import { describe, expect, it } from "vitest";
import { getFoodData } from "@/lib/data/catalogue";
import { buildAvailabilityIndex } from "@/lib/food/availability";
import { HCMC_CENTER } from "@/lib/food/hcmc";
import { excludeTerms, hasTerm } from "@/lib/food/ingredient-terms";
import { DEFAULT_WTE, dishBlocker, type WteContext } from "@/lib/food/what-to-eat";

const data = getFoodData();
const ctx: WteContext = { availability: buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: false }), origin: HCMC_CENTER, now: new Date("2026-12-04T12:00:00+07:00"), dishById: new Map(data.dishes.map((d) => [d.id, d])), history: { tried: {}, saved: [], ratings: {}, notInterested: new Set() } };
const excluded = (w: string) => new Set(data.dishes.filter((d) => dishBlocker(d, { ...DEFAULT_WTE, excludeIngredients: w }, ctx) === "excludeIngredients").map((d) => d.id));

describe("exclude ingredients in Vietnamese (D207)", () => {
  it("maps accented and unaccented words; accents decide bò vs bơ", () => {
    expect(excludeTerms("thịt heo")).toContain("pork");
    expect(excludeTerms("tom")).toContain("shrimp");
    expect(excludeTerms("bò")).toEqual(["bo", "beef"]);
    expect(excludeTerms("bơ")).toContain("avocado");
    expect(excludeTerms("Nghêu")).toContain("clam");
  });
  it("matches whole words only, plurals allowed", () => {
    expect(hasTerm("tomato | basil", "tom")).toBe(false);
    expect(hasTerm("quail eggs", "egg")).toBe(true);
    expect(hasTerm("grilled pork chop", "pork")).toBe(true);
  });
  it("a Vietnamese word excludes what its English word excludes", () => {
    const pork = excluded("pork");
    expect(pork.size).toBeGreaterThan(20);
    for (const id of pork) expect(excluded("thịt heo").has(id), id).toBe(true);
    expect(excluded("heo").has("com-tam-sai-gon")).toBe(true); // 'grilled pork chop'
    for (const id of excluded("shrimp")) expect(excluded("tôm").has(id), id).toBe(true);
    expect(excluded("nghêu").size).toBeGreaterThan(0);
  });
});
