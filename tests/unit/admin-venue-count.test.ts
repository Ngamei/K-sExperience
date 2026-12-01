/** Admin → Data Quality counts venues per dish with the same rule as docs/food-coverage.json (D67: closed venues do not count). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildAvailabilityIndex, venueCountsByDish } from "@/lib/food/availability";
import { getFoodData } from "@/lib/data/catalogue";
import { foodStats, moduleStats, uniqueEstablishments } from "@/lib/data/platform-stats";
import { ExperienceDataSchema } from "@/engine/schema";

const data = getFoodData();
const coverage: { dishes: { id: string; venues: number }[] } = JSON.parse(readFileSync(path.resolve(__dirname, "../../docs/food-coverage.json"), "utf8"));
const counts = venueCountsByDish(buildAvailabilityIndex(data.restaurants, data.links, { includeSamples: false }));

describe("venueCountsByDish", () => {
  it("matches the generated coverage report for every dish", () => {
    for (const d of coverage.dishes) expect(counts.get(d.id) ?? 0, d.id).toBe(d.venues);
  });
  it("a dish whose only venue is closed has no venue", () => {
    const closed = data.restaurants.find((r) => !r.isSample && r.closure)!;
    expect(closed, "no closed venue in the data").toBeDefined();
    const links = [{ dishId: "test-dish", restaurantId: closed.id, status: "source-listed" as const, isSample: false, menuEvidence: { type: "published-source" as const, note: "test" } }];
    expect(venueCountsByDish(buildAvailabilityIndex(data.restaurants, links, { includeSamples: false })).get("test-dish")).toBeUndefined();
  });
  it("samples, candidates and temporarily-unavailable links never count", () => {
    const open = data.restaurants.find((r) => !r.isSample && !r.closure)!;
    const sample = data.restaurants.find((r) => r.isSample)!;
    const base = { isSample: false, menuEvidence: { type: "published-source" as const, note: "test" } };
    const links = [
      { ...base, dishId: "a", restaurantId: open.id, status: "candidate" as const },
      { ...base, dishId: "b", restaurantId: open.id, status: "temporarily-unavailable" as const },
      { dishId: "c", restaurantId: sample.id, status: "menu-confirmed" as const, isSample: true, menuEvidence: { type: "sample" as const, note: "x" } },
    ];
    expect(venueCountsByDish(buildAvailabilityIndex(data.restaurants, links, { includeSamples: false })).size).toBe(0);
  });
});

describe("admin KPIs follow the public rule (D67: closed venues are records, not places)", () => {
  it("Food: open venues, dishes with places and public links match the coverage report", () => {
    const s = foodStats(data as never);
    const open = data.restaurants.filter((r) => !r.isSample && !r.closure);
    expect(s.establishments).toBe(open.length);
    expect(s.itemsWithEstablishments).toBe(coverage.dishes.filter((d) => d.venues > 0).length);
    expect(uniqueEstablishments([data.restaurants])).toBe(open.length);
  });
  it("modules: a closed establishment is not counted", () => {
    for (const id of ["coffee", "spa"]) {
      const d = ExperienceDataSchema.parse(JSON.parse(readFileSync(path.resolve(__dirname, `../../data/experiences/${id}.json`), "utf8")));
      const open = d.establishments.filter((e) => !e.isSample && !e.closure);
      expect(d.establishments.some((e) => !e.isSample && e.closure), `${id} has no closed establishment to test`).toBe(true);
      expect(moduleStats(d).establishments, id).toBe(open.length);
      expect(uniqueEstablishments([d.establishments]), id).toBe(open.length);
    }
  });
});
