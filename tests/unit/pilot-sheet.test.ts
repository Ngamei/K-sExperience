/** S6-02 — the pilot research sheet → enrichment batch (pins, hours, prices; nothing guessed). Real data where it matters. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyEnrichment, type EnrichableRecord, type EnrichVenue } from "@/lib/data/enrich";
import { BatchSchema, validateVenues } from "@/lib/data/exchange";
import { parseHours, sheetToBatch, SHEET_COLUMNS } from "@/lib/data/pilot-sheet";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const food = read("data/vietnamese-dishes.json");
const restaurants = read("data/hcmc-restaurants.json").restaurants as { id: string; name: string; address: string; coordinates: [number, number]; coordinatePrecision?: string; isSample?: boolean }[];
const links = read("data/dish-restaurant-mapping.json").links as { dishId: string; restaurantId: string }[];
const ctx = {
  dishIds: new Set<string>(food.dishes.map((d: { id: string }) => d.id)), moduleItems: {},
  establishments: restaurants.map((r) => ({ ...r, experience: "food" })) as never,
  hcmc: read("data/hcmc-boundary.geojson").features.map((f: { geometry: unknown }) => f.geometry),
};
const PAGE = "https://maps.app.goo.gl/Xy12Ab34Cd";
const MENU = "https://food.grab.com/vn/en/restaurant/example-menu";

describe("parseHours", () => {
  it("reads per-day ranges, split shifts, closed days and 'daily'", () => {
    expect(parseHours("daily 06:00-22:00").hours?.sun).toEqual([["06:00", "22:00"]]);
    const h = parseHours("mon 06:00-14:00,17:00-22:00; tue closed; wed 06:00-22:00; thu 06:00-22:00; fri 06:00-22:00; sat 06:00-23:00; sun 07:00-21:00").hours!;
    expect(h.mon).toEqual([["06:00", "14:00"], ["17:00", "22:00"]]);
    expect(h.tue).toEqual([]);
  });
  it("never assumes a missing day; rejects malformed ranges", () => {
    expect(parseHours("mon 06:00-22:00").error).toMatch(/missing tue/);
    expect(parseHours("daily 6am-10pm").error).toMatch(/HH:MM-HH:MM/);
    expect(parseHours("funday 06:00-22:00").error).toMatch(/unknown day/);
  });
});

describe("sheetToBatch (S6-02)", () => {
  const street = restaurants.find((r) => r.coordinatePrecision === "street" && !r.isSample && links.some((l) => l.restaurantId === r.id))!;
  const dish = links.find((l) => l.restaurantId === street.id)!.dishId;
  const filled = {
    area: "District 1 – CBD", id: street.id, name: street.name, address: street.address, missing: "pin hours price",
    share_link: PAGE, lat: String(street.coordinates[1] + 0.0004), lon: String(street.coordinates[0]), pin_precision: "exact", pin_source: PAGE,
    hours: "daily 07:00-21:00", hours_source: PAGE, dish_id: dish, price_min: "45.000", price_max: "55000", price_unit: "bowl", price_source: MENU,
    checked_on: "2026-12-03", notes: "",
  };

  it("the sheet has one source column per fact", () => {
    expect(SHEET_COLUMNS).toEqual(expect.arrayContaining(["pin_source", "hours_source", "price_source"]));
  });

  it("a fully filled row becomes one valid enrichment venue that intake accepts", () => {
    const { batch, problems } = sheetToBatch([filled], { batchId: "GPT-ENRICH-S6PILOT-901" });
    expect(problems).toEqual([]);
    const parsed = BatchSchema.parse(batch);
    expect(parsed.venues![0]).toMatchObject({ id: street.id, enrich: true, coordinatePrecision: "exact", coordinateSource: PAGE, googleMapsUrl: PAGE,
      fieldSources: { openingHours: PAGE }, dishes: [{ dishId: dish, priceVnd: { min: 45000, max: 55000 }, priceUnit: "bowl", url: MENU }] });
    expect(validateVenues(parsed, ctx)[0]).toMatchObject({ decision: "accept", action: "enrich", priced: 1 });
  });

  it("…and the importer's enrichment turns that street-level venue into a pilot-ready one (pin + hours + price)", () => {
    const { batch } = sheetToBatch([filled], { batchId: "GPT-ENRICH-S6PILOT-901" });
    const rec = { id: street.id, sources: [], dishes: [{ dishId: dish }], coordinates: street.coordinates, coordinatePrecision: "street" } as unknown as EnrichableRecord;
    const changes = applyEnrichment(rec, batch.venues[0] as EnrichVenue, batch.researchedOn);
    expect(changes).toEqual(expect.arrayContaining(["pin", "mapsLink", "openingHours", `price:${dish}`]));
    expect(rec.coordinatePrecision).toBe("exact");
  });

  it("nothing is guessed: incomplete facts are skipped with a reason; a second row adds another dish", () => {
    const { batch, problems } = sheetToBatch([
      { ...filled, pin_source: "", hours: "mon 07:00-21:00", price_source: "" },
      { id: street.id, dish_id: "pho-sai-gon", price_min: "60000", price_source: MENU, checked_on: "2026-12-03" },
      { id: "some-other-venue", checked_on: "2026-12-03" },
      { id: "bad-date", lat: "10.77", lon: "106.7", checked_on: "3/12" },
    ], { batchId: "GPT-ENRICH-S6PILOT-902" });
    expect(problems.join("\n")).toMatch(/pin needs pin_precision .* and pin_source/);
    expect(problems.join("\n")).toMatch(/missing tue/);
    expect(problems.join("\n")).toMatch(/a price needs dish_id and price_source/);
    expect(problems.join("\n")).toMatch(/some-other-venue: nothing filled in/);
    expect(problems.join("\n")).toMatch(/checked_on must be YYYY-MM-DD/);
    expect(batch.venues).toHaveLength(1);
    const v = batch.venues[0] as { lat?: number; openingHours?: unknown; dishes: unknown[]; googleMapsUrl?: string };
    expect(v.lat).toBeUndefined();
    expect(v.openingHours).toBeUndefined();
    expect(v.googleMapsUrl).toBe(PAGE); // the share link stands on its own
    expect(v.dishes).toEqual([{ dishId: "pho-sai-gon", priceVnd: { min: 60000, max: 60000 }, url: MENU }]);
  });
});
