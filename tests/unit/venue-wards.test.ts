/**
 * 2026-12-03 — every Food venue with an exact pin carries its ward as the neighbourhood. 130 venues (mostly from
 * Google Maps place-link batches) showed the city name "TP. Hồ Chí Minh" instead; their wards now come from a
 * Nominatim reverse lookup of the stored point (`wardSource` in data/source/venue-research/geocoded.json).
 * Street-level pins may still say the city: a reverse lookup of an approximate point could name the wrong ward.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Venue = { id: string; neighbourhood?: string; coordinatePrecision?: string };
const root = path.resolve(__dirname, "../..");
const venues = JSON.parse(readFileSync(path.join(root, "data/hcmc-restaurants.json"), "utf8")).restaurants as Venue[];

describe("Food venue neighbourhoods", () => {
  it("no exact-pin venue shows the city instead of its ward", () => {
    const cityOnly = venues.filter((v) => v.neighbourhood === "TP. Hồ Chí Minh" && v.coordinatePrecision !== "street");
    expect(cityOnly.map((v) => v.id)).toEqual([]);
  });
});
