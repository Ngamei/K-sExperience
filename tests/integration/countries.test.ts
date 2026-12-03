/**
 * D183 — Thailand (Bangkok) and Malaysia (Kuala Lumpur): the same integrity rules as Vietnam, per country, plus ids
 * that are unique across countries (a /dishes/<id> or /places/<id> URL resolves to exactly one country).
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DishCatalogueSchema, MappingFileSchema, ProvinceSchema, RegionSchema, RestaurantFileSchema } from "@/lib/data/schema";
import { pointInGeometry, type GeoJsonGeometry } from "@/lib/geo/geo";
import { DESTINATIONS } from "@/lib/places/destinations";

const read = (p: string) => JSON.parse(readFileSync(path.join(__dirname, "../../", p), "utf8"));
const COUNTRIES = [
  { cc: "th", provinces: 77, regions: ["th-north", "th-northeast", "th-central", "th-south"], capital: "th-bangkok", outside: [100.5018, 13.8621] /* Nonthaburi */ },
  { cc: "my", provinces: 16, regions: ["my-northern", "my-central", "my-southern", "my-east-coast", "my-borneo"], capital: "my-kuala-lumpur", outside: [101.6067, 3.1073] /* Petaling Jaya */ },
] as const;

for (const c of COUNTRIES) {
  describe(`${c.cc.toUpperCase()} data`, () => {
    const dir = `data/countries/${c.cc}`;
    const provinces = read(`${dir}/provinces.json`).provinces.map((p: unknown) => ProvinceSchema.parse(p));
    const regions = read(`${dir}/regions.json`).regions.map((r: unknown) => RegionSchema.parse(r));
    const cat = DishCatalogueSchema.parse(read(`${dir}/dishes.json`));
    const restaurants = RestaurantFileSchema.parse(read(`${dir}/restaurants.json`)).restaurants;
    const links = MappingFileSchema.parse(read(`${dir}/mapping.json`)).links;
    const city = read(`${dir}/city-boundary.geojson`).features.map((f: { geometry: GeoJsonGeometry }) => f.geometry);
    const country = read(`${dir}/country.geojson`);
    const provinceIds = new Set(provinces.map((p: { id: string }) => p.id));

    it("has every province/state, each in one region and with geometry; label points inside", () => {
      expect(provinces).toHaveLength(c.provinces);
      expect(regions.map((r: { id: string }) => r.id)).toEqual([...c.regions]);
      expect(regions.reduce((n: number, r: { provinceIds: string[] }) => n + r.provinceIds.length, 0)).toBe(c.provinces);
      for (const p of provinces) {
        const f = country.features.find((x: { properties: { id: string } }) => x.properties.id === p.id);
        expect(f, p.id).toBeTruthy();
        expect(c.regions).toContain(p.regionId);
        expect(pointInGeometry(p.labelPoint, f.geometry), p.id).toBe(true);
      }
      expect(provinceIds.has(c.capital)).toBe(true);
    });

    it("D189: a dish is in the app only together with a sourced venue + link; the rest wait in the researched catalogue", () => {
      const full = DishCatalogueSchema.parse(read(`data/source/countries/${c.cc}-catalogue.json`));
      expect(full.dishes.length).toBeGreaterThanOrEqual(50);
      const linked = new Set(links.filter((l: { isSample?: boolean }) => !l.isSample).map((l: { dishId: string }) => l.dishId));
      for (const d of cat.dishes) expect(linked.has(d.id), `${d.id} is published without a venue`).toBe(true);
      for (const id of linked) expect(cat.dishes.some((d: { id: string }) => d.id === id), `${id} has a venue but is not published`).toBe(true);
      // nothing is lost: published + waiting = the researched catalogue
      const fullIds = new Set(full.dishes.map((d: { id: string }) => d.id));
      for (const d of cat.dishes) expect(fullIds.has(d.id)).toBe(true);
      expect(full.dishes.filter((d: { id: string }) => !linked.has(d.id)).length + cat.dishes.length).toBe(full.dishes.length);
    });

    it("dishes: valid, sourced, origins point at real provinces of the right region; nationwide = every region", () => {
      expect(cat.dishes.length).toBeGreaterThan(0);
      expect(cat.metadata.recordCount).toBe(cat.dishes.length);
      for (const d of cat.dishes) {
        expect(d.country, d.id).toBe(c.cc);
        expect(d.sources.length, d.id).toBeGreaterThan(0);
        for (const s of d.sources) expect(s.url, d.id).toMatch(/^https:\/\//);
        for (const o of d.origins) {
          expect(c.regions as readonly string[], d.id).toContain(o.regionId);
          if (o.provinceId) {
            expect(provinceIds.has(o.provinceId), `${d.id} → ${o.provinceId}`).toBe(true);
            expect(provinces.find((p: { id: string }) => p.id === o.provinceId).regionId).toBe(o.regionId);
          }
        }
        if (d.nationwide) expect([...d.regionIds].sort()).toEqual([...c.regions].sort());
        // D185: the PO's AI-generated images — self-hosted, one per dish, labelled as AI (same rule as Vietnam, D175).
        for (const p of d.photos) {
          expect(p.url, d.id).toBe(`/images/dishes/${d.id}.webp`);
          expect(p.credit, d.id).toMatch(/AI-generated/);
          expect(p.license, d.id).toMatch(/AI-generated/);
          expect(existsSync(path.join(__dirname, "../../public", p.url)), p.url).toBe(true);
        }
      }
      expect(new Set(cat.dishes.map((d) => d.category))).toEqual(new Set(["savory", "sweet", "snack", "drink"]));
    });

    it(`venues are real, sourced and inside ${c.capital}; links point at existing dishes and venues with evidence`, () => {
      const dishIds = new Set(cat.dishes.map((d) => d.id));
      const ids = new Set(restaurants.map((r) => r.id));
      expect(ids.size).toBe(restaurants.length);
      for (const r of restaurants) {
        expect(r.isSample).toBe(false);
        expect(r.sources.some((s) => s.url), r.id).toBe(true);
        expect(r.lastVerified, r.id).toBeTruthy();
        expect(r.googleMapsUrl, r.id).toMatch(/^https:\/\/www\.google\.com\/maps\//);
        expect(city.some((g: GeoJsonGeometry) => pointInGeometry(r.coordinates, g)), r.id).toBe(true);
      }
      for (const l of links) {
        expect(dishIds.has(l.dishId), l.dishId).toBe(true);
        expect(ids.has(l.restaurantId), l.restaurantId).toBe(true);
        expect(l.menuEvidence?.note, `${l.dishId}@${l.restaurantId}`).toBeTruthy();
      }
      for (const r of restaurants) expect(links.some((l) => l.restaurantId === r.id), `${r.id} serves a catalogue dish`).toBe(true);
    });

    it("the city boundary rejects a point in the neighbouring city", () => {
      expect(city.some((g: GeoJsonGeometry) => pointInGeometry(c.outside as unknown as [number, number], g))).toBe(false);
    });
  });
}

describe("across countries", () => {
  it("dish and venue ids are unique across Vietnam, Thailand and Malaysia", () => {
    const dishes = [read("data/vietnamese-dishes.json"), ...COUNTRIES.map((c) => read(`data/countries/${c.cc}/dishes.json`))].flatMap((f) => f.dishes.map((d: { id: string }) => d.id));
    expect(new Set(dishes).size).toBe(dishes.length);
    const venues = [read("data/hcmc-restaurants.json"), ...COUNTRIES.map((c) => read(`data/countries/${c.cc}/restaurants.json`))].flatMap((f) => f.restaurants.map((r: { id: string }) => r.id));
    expect(new Set(venues).size).toBe(venues.length);
  });
  it("every destination is configured with its origins inside its own city", () => {
    for (const d of DESTINATIONS.filter((x) => x.cc !== "vn")) {
      const city = read(`data/countries/${d.cc}/city-boundary.geojson`).features.map((f: { geometry: GeoJsonGeometry }) => f.geometry);
      for (const o of d.origins) expect(city.some((g: GeoJsonGeometry) => pointInGeometry(o.center, g)), `${d.id} ${o.name}`).toBe(true);
      expect(city.some((g: GeoJsonGeometry) => pointInGeometry(d.cityCenter, g))).toBe(true);
    }
  });
});
