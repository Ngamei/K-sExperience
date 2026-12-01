/** Sprint 5 C6 (KEX-06) — venues that share a map pin are grouped so each one can still be chosen. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ExperienceDataSchema } from "@/engine/schema";
import { getFoodData } from "@/lib/data/catalogue";
import { SHARED_PIN_KM, fanOffsets, fansOut, groupSharedPins } from "@/lib/geo/pin-groups";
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
  it("D119: street-level pins on one point (144 vs 109 Ký Con) are spread out, not merged behind a count", () => {
    const food = getFoodData().restaurants.filter((r) => !r.isSample);
    const g = groupSharedPins(food).find((x) => x.venues.some((v) => v.id.startsWith("diem-tam-134")))!;
    expect(g.venues.length).toBeGreaterThan(1);
    expect(fansOut(g)).toBe(true);
  });
  it("D119: PickoLand (188A6) and Bang Bang (247 Nguyễn Văn Hưởng) are street-level pins, so both get their own marker", () => {
    const g = groupSharedPins(sport.establishments).find((x) => x.venues.some((v) => v.id === "pickoland-thao-dien"))!;
    expect(fansOut(g)).toBe(true);
  });
  it("D119: only exact pins at one point still merge into one marker with a picker", () => {
    const pin: [number, number] = [106.7, 10.77];
    expect(fansOut({ coordinates: pin, venues: [{ coordinatePrecision: "exact" }, { coordinatePrecision: "building" }, {}] })).toBe(false);
    expect(fansOut({ coordinates: pin, venues: [{ coordinatePrecision: "exact" }, { coordinatePrecision: "street" }] })).toBe(true);
  });
  it("D119: fan offsets are distinct and far enough apart that markers don't overlap", () => {
    expect(fanOffsets(1)).toEqual([[0, 0]]);
    for (const n of [2, 3, 5, 9]) {
      const o = fanOffsets(n);
      expect(new Set(o.map((p) => p.join())).size).toBe(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) expect(Math.hypot(o[i][0] - o[j][0], o[i][1] - o[j][1])).toBeGreaterThanOrEqual(44);
    }
  });
});
