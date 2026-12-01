import { expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Counts derived from the bundled data, so imports (new dishes) do not break hard-coded numbers. */
const readData = (f: string) => JSON.parse(readFileSync(path.join(__dirname, "..", "data", f), "utf8"));
const catalogue = readData("vietnamese-dishes.json") as { dishes: { origins: { provinceId?: string }[] }[] };
export const DISH_COUNT = catalogue.dishes.length;
const provincesRaw = readData("provinces.json");
const provinces = (Array.isArray(provincesRaw) ? provincesRaw : provincesRaw.provinces) as { id: string; nameVi: string }[];
const usedProvinces = new Set(catalogue.dishes.flatMap((d) => d.origins.map((o) => o.provinceId)));
type CatDish = { id: string; nameVi: string; category: string; regionIds: string[]; origins: { provinceId?: string; role?: string }[] };
const restaurantsData = readData("hcmc-restaurants.json").restaurants as { id: string; isSample?: boolean; closure?: unknown }[];
/** Open real venues and closed ones kept as records (D67) — what Admin → Overview must show. */
export const OPEN_VENUES = restaurantsData.filter((r) => !r.isSample && !r.closure).length;
export const CLOSED_VENUES = restaurantsData.filter((r) => !r.isSample && r.closure).length;
const realVenue = new Set(restaurantsData.filter((r) => !r.isSample).map((r) => r.id));
const linksData = readData("dish-restaurant-mapping.json").links as { dishId: string; restaurantId: string; status: string }[];
const dishesWithVenue = new Set(linksData.filter((l) => l.status !== "candidate" && realVenue.has(l.restaurantId)).map((l) => l.dishId));
/** A dish of this region + category that has no real HCMC venue yet (data-driven, so venue imports do not break tests). */
export function dishWithoutVenue(regionId: string, category: string) {
  const d = (catalogue.dishes as unknown as CatDish[]).find((x) => x.regionIds.includes(regionId) && x.category === category && !dishesWithVenue.has(x.id));
  if (!d) throw new Error(`no ${category} dish from ${regionId} without a venue — pick another region/category for this test`);
  const prov = provinces.find((p) => p.id === (d.origins.find((o) => o.role === "primary") ?? d.origins[0])?.provinceId);
  return { id: d.id, nameVi: d.nameVi, provinceVi: prov?.nameVi };
}
const sampleLinks = readData("samples/dish-restaurant-mapping.sample.json").links as { dishId: string }[];
/** A dish whose only venue is a fictional sample (no real venue yet) — data-driven, so imports do not break tests. */
export function sampleOnlyDish() {
  const d = (catalogue.dishes as unknown as CatDish[]).find((x) => !dishesWithVenue.has(x.id) && sampleLinks.some((l) => l.dishId === x.id));
  if (!d) throw new Error("no dish left whose only venue is a sample");
  return { id: d.id, nameVi: d.nameVi };
}
const searchTerms = readData("maps-search-terms.json").terms as Record<string, string>;
/** A dish with no real HCMC venue and no shorter Maps search term (its Maps search uses "<name>, Hồ Chí Minh"). */
export function dishWithoutVenueOrTerm() {
  const d = (catalogue.dishes as unknown as CatDish[]).find((x) => !dishesWithVenue.has(x.id) && !searchTerms[x.id] && !sampleLinks.some((l) => l.dishId === x.id));
  if (!d) throw new Error("every dish has a venue or a search term — pick another way to test the Maps search fallback");
  return { id: d.id, nameVi: d.nameVi };
}
/** Dishes with no real, open HCMC venue (docs/food-coverage.json, the same rule as Admin → Data Quality). */
export const DISHES_WITHOUT_VENUE = (readData("../docs/food-coverage.json").dishes as { venues: number }[]).filter((d) => d.venues === 0).length;
/** Provinces no dish names as an origin (Admin → Quality → Review). */
export const PROVINCES_WITHOUT_DISHES = provinces.filter((p) => !usedProvinces.has(p.id)).map((p) => p.nameVi);

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1000) < 1024;

export async function waitForMap(page: Page) {
  await expect(page.locator('[data-testid="vietnam-map"][data-ready="1"]')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => (window as unknown as { __ksxMap?: { loaded(): boolean } }).__ksxMap?.loaded());
  await page.waitForTimeout(600);
}

/** Waits until the camera has stopped moving and markers have been re-rendered. */
export async function waitForIdle(page: Page) {
  await page.waitForFunction(() => {
    const m = (window as unknown as { __ksxMap?: { isMoving(): boolean; isZooming(): boolean } }).__ksxMap;
    return m && !m.isMoving() && !m.isZooming();
  }, undefined, { timeout: 20_000 });
  await page.waitForTimeout(500);
}

/** The visible instance of a test id (desktop and mobile layouts both render some controls). */
export const visible = (page: Page, testId: string) => page.getByTestId(testId).filter({ visible: true }).first();

export async function markerCount(page: Page) {
  return page.evaluate(() => document.querySelectorAll('[data-testid="dish-marker"], [data-testid="dish-cluster"]').length);
}

export async function dishesShownOnMap(page: Page) {
  // Single markers + leaves inside clusters (count badge).
  return page.evaluate(() => {
    const singles = document.querySelectorAll('[data-testid="dish-marker"]').length;
    const clusters = [...document.querySelectorAll('[data-testid="dish-cluster"]')].reduce((a, el) => a + Number(el.textContent?.match(/\d+$/)?.[0] ?? 0), 0);
    return singles + clusters;
  });
}

/** Clicks the map at a geographic coordinate. */
export async function clickLngLat(page: Page, lng: number, lat: number) {
  const pt = await page.evaluate(([x, y]) => {
    const m = (window as unknown as { __ksxMap: { project(l: [number, number]): { x: number; y: number }; getCanvas(): HTMLCanvasElement } }).__ksxMap;
    const p = m.project([x, y]);
    const r = m.getCanvas().getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y };
  }, [lng, lat]);
  await page.mouse.click(pt.x, pt.y);
}

export async function enableSamples(page: Page) {
  // Sample data diagnostics live in Admin → System Health (dev/test builds only; never in customer Settings).
  await page.goto("/admin/#system");
  const box = page.getByTestId("toggle-samples");
  await box.check();
  await expect(page.getByTestId("data-banner")).toContainText("Sample");
}

/** Serve a tiny placeholder for Wikimedia Commons photos so tests are deterministic and offline. */
export async function stubCommonsPhotos(page: Page) {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64");
  await page.route(/commons\.wikimedia\.org|upload\.wikimedia\.org/, (route) => route.fulfill({ status: 200, contentType: "image/png", body: png }));
}
