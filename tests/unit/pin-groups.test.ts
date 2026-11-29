/** Sprint 5 C6 (KEX-06) — venues that share a map pin are grouped so each one can still be chosen. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ExperienceDataSchema } from "@/engine/schema";
import { getFoodData } from "@/lib/data/catalogue";
import { SHARED_PIN_KM, groupSharedPins } from "@/lib/geo/pin-groups";
import { haversineKm } from "@/lib/geo/geo";

const sport = ExperienceDataSchema.parse(JSON.parse(readFileSync("data/experiences/sport.json", "utf8")));

describe("shared map pins (C6)", () => {
  it("regression KEX-06: PickoLand and Bang Bang Pickleball share one pin and both are offered", () => {
    const groups = groupSharedPins(sport.establishments);
    const g = groups.find((x) => x.venues.some((v) => v.id === "pickoland-thao-dien"))!;
    expect(g.venues.map((v) => v.id).sort()).toEqual(["bang-bang-pickleball-club", "pickoland-thao-dien"]);
  });
  it("every venue is in exactly one group, and grouped venues are within the shared-pin distance", () => {
    const food = getFoodData().restaurants.filter((r) => !r.isSample);
    const groups = groupSharedPins(food);
    expect(groups.flatMap((g) => g.venues.map((v) => v.id)).sort()).toEqual(food.map((r) => r.id).sort());
    for (const g of groups) for (const v of g.venues) expect(haversineKm(g.coordinates, v.coordinates)).toBeLessThanOrEqual(SHARED_PIN_KM);
    expect(groups.some((g) => g.venues.length > 1)).toBe(true);
  });
  it("is stable: same input, same groups", () => {
    const a = groupSharedPins(sport.establishments).map((g) => g.venues.map((v) => v.id));
    expect(groupSharedPins(sport.establishments).map((g) => g.venues.map((v) => v.id))).toEqual(a);
  });
});
