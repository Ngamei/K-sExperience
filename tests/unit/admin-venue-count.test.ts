/** Admin → Data Quality counts venues per dish with the same rule as docs/food-coverage.json (D67: closed venues do not count). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildAvailabilityIndex, venueCountsByDish } from "@/lib/food/availability";
import { getFoodData } from "@/lib/data/catalogue";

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
