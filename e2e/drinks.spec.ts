/** D176: Coffee folded into Vietnamese Food — drinks on the Food Map, in the catalogue, never in Eat today; old Coffee links redirect. */
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DISH_COUNT, dishesShownOnMap, visible, waitForIdle, waitForMap } from "./helpers";

const dishes = JSON.parse(readFileSync(path.join(__dirname, "..", "data", "vietnamese-dishes.json"), "utf8")).dishes as { id: string; category: string; dishType: string }[];
const DRINKS = dishes.filter((d) => d.category === "drink").map((d) => d.id);
const isDrink = (id: string | null) => !!id && DRINKS.includes(id);
// D178: the Food Map splits drinks into Coffee & tea and Beer.
const COFFEE = dishes.filter((d) => d.category === "drink" && d.dishType !== "beer").map((d) => d.id);
const BEER = dishes.filter((d) => d.dishType === "beer").map((d) => d.id);

const markerIds = (page: Page) => page.locator('[data-testid="dish-marker"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.dishId ?? null));

test("D176: the data holds the 8 Vietnamese drinks moved from Coffee", () => {
  expect([...COFFEE].sort()).toEqual(["bac-xiu", "ca-phe-cot-dua", "ca-phe-den-da", "ca-phe-muoi", "ca-phe-sua-da", "ca-phe-trung", "ca-phe-vot", "tra-sen"]);
  // D178: Vietnamese beers
  expect([...BEER].sort()).toEqual(["bia-333", "bia-ha-noi", "bia-hoi", "bia-sai-gon", "bia-thu-cong", "bia-truc-bach", "huda", "larue"]);
});

test("D176/D178: Food Map — Food shows no drinks, Coffee & tea only coffee/tea, Beer only beer, back to Food restores dishes", async ({ page }) => {
  await page.goto("/");
  await waitForMap(page);
  const kind = visible(page, "map-kind");
  await expect(kind).toBeVisible();
  await expect(kind.getByTestId("map-kind-food")).toHaveAttribute("aria-checked", "true");
  await expect(kind.getByTestId("map-kind-coffee")).toHaveAttribute("aria-checked", "false");
  await waitForIdle(page);
  let ids = await markerIds(page);
  expect(ids.length).toBeGreaterThan(0);
  expect(ids.filter(isDrink), "no drinks in Food mode").toEqual([]);
  // All Vietnam, zoomed in on Hà Nội (where ca-phe-trung comes from): still no drinks.
  await visible(page, "region-all").click();
  await waitForIdle(page);
  expect((await markerIds(page)).filter(isDrink)).toEqual([]);
  const foodShown = await dishesShownOnMap(page);

  await kind.getByTestId("map-kind-coffee").click();
  await expect(kind.getByTestId("map-kind-coffee")).toHaveAttribute("aria-checked", "true");
  await expect(kind.getByTestId("map-kind-food")).toHaveAttribute("aria-checked", "false");
  await waitForIdle(page);
  await expect.poll(() => dishesShownOnMap(page), { message: "every coffee/tea drink is on the map (markers + clusters)" }).toBe(COFFEE.length);
  ids = await markerIds(page);
  for (const id of ids) expect(COFFEE.includes(id!), `${id} is coffee or tea`).toBe(true);
  // Zoom to Hà Nội so its drinks separate: Cà phê trứng has its own marker.
  await page.evaluate(() => (window as unknown as { __ksxMap: { jumpTo(o: object): void } }).__ksxMap.jumpTo({ center: [105.8053, 20.9754], zoom: 9.5 }));
  await waitForIdle(page);
  await expect(page.locator('[data-testid="dish-marker"][data-dish-id="ca-phe-trung"]')).toBeAttached();
  for (const id of await markerIds(page)) expect(COFFEE.includes(id!), `${id} is coffee or tea`).toBe(true);
  // D178: Beer shows only beers (all of Vietnam)
  await kind.getByTestId("map-kind-beer").click();
  await expect(kind.getByTestId("map-kind-beer")).toHaveAttribute("aria-checked", "true");
  await waitForIdle(page);
  await expect.poll(() => dishesShownOnMap(page), { message: "every beer is on the map" }).toBe(BEER.length);
  for (const id of await markerIds(page)) expect(BEER.includes(id!), `${id} is a beer`).toBe(true);

  await kind.getByTestId("map-kind-food").click();
  await expect(kind.getByTestId("map-kind-food")).toHaveAttribute("aria-checked", "true");
  await waitForIdle(page);
  await expect.poll(async () => (await markerIds(page)).length).toBeGreaterThan(0);
  expect((await markerIds(page)).filter(isDrink)).toEqual([]);
  await visible(page, "region-all").click();
  await waitForIdle(page);
  await expect.poll(() => dishesShownOnMap(page)).toBe(foodShown);
});

test("D176: catalogue Drinks chip lists the 8 drinks; Cà phê trứng lists HCMC cafés", async ({ page }) => {
  await page.goto("/catalogue/");
  const count = visible(page, "result-count");
  await expect(count).toHaveText(`${DISH_COUNT} dishes`);
  const chip = visible(page, "cat-drink");
  await expect(chip).toContainText("Drinks");
  await chip.click();
  await expect(count).toHaveText(`${DRINKS.length} of ${DISH_COUNT} dishes`);
  const cards = page.getByTestId("catalogue-results").getByTestId("dish-card").filter({ visible: true });
  await expect(cards).toHaveCount(DRINKS.length);
  const ids = await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-dish-id")));
  expect([...ids].sort()).toEqual([...DRINKS].sort());

  await page.goto("/dishes/ca-phe-trung/");
  await expect(page.getByTestId("dish-title")).toHaveText("Cà phê trứng");
  const rows = page.getByTestId("hcmc-block").getByTestId("venue-row");
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId("hcmc-block")).toContainText("Góc Hà Nội");
});

test("D176: old Coffee links open the matching Food page; Settings has no Coffee", async ({ page }) => {
  await page.goto("/coffee/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page).not.toHaveURL(/\/coffee\//);
  await expect(page.locator("html")).toHaveAttribute("data-experience", "food");
  await page.goto("/coffee/nearby/");
  await expect(page).toHaveURL(/\/nearby\/$/);
  await expect(page).not.toHaveURL(/\/coffee\//);
  await page.goto("/settings/");
  await expect(page.getByTestId("experience-food")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("experience-coffee")).toHaveCount(0);
  await expect(page.getByTestId("settings")).not.toContainText(/Coffee|Cà phê/);
});

test.describe("D176: Eat today never suggests drinks", () => {
  // Breakfast: the meal most drinks are tagged with.
  test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date("2026-11-27T08:00:00+07:00")); });

  test("no drink in the suggestions (breakfast, afternoon snack, show all) or in Surprise me", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const cardIds = async () => { await page.getByTestId("wte-card").first().waitFor(); return page.getByTestId("wte-card").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-dish-id"))); };
    expect((await cardIds()).filter(isDrink)).toEqual([]);
    for (const meal of ["breakfast", "snack"]) {
      await page.getByTestId("wte-filters-open").click();
      const pill = page.getByTestId(`wte-meal-${meal}`);
      if ((await pill.getAttribute("aria-pressed")) !== "true") await pill.click();
      await expect(pill).toHaveAttribute("aria-pressed", "true");
      await page.getByTestId("wte-apply").click();
      await expect(page.getByTestId("wte-controls")).toHaveCount(0);
      const all = page.getByTestId("wte-show-all");
      if (await all.count()) {
        if ((await all.getAttribute("aria-expanded")) !== "true") await all.click();
        await expect(all).toHaveAttribute("aria-expanded", "true");
      }
      const ids = await cardIds();
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.filter(isDrink), `no drinks for ${meal}`).toEqual([]);
    }
    await page.goto("/what-to-eat/");
    await page.getByTestId("eat-surprise").click();
    const surprise = page.getByTestId("eat-surprise-card");
    await expect(surprise.first()).toBeAttached();
    const deck = await surprise.evaluateAll((els) => els.map((e) => [e.getAttribute("data-dish-id"), e.getAttribute("data-category")]));
    expect(deck.length).toBeGreaterThan(0);
    for (const [id, cat] of deck) {
      expect(isDrink(id), `${id} in Surprise me`).toBe(false);
      expect(cat).not.toBe("drink");
    }
  });
});

test("D178: a beer page says 18+ and drink responsibly; bia hơi lists Bia Saigon 73; craft beer lists Pasteur Street", async ({ page }) => {
  await page.goto("/dishes/bia-hoi/");
  await expect(page.getByTestId("alcohol-note")).toContainText("18+");
  await expect(page.getByTestId("hcmc-block")).toContainText("Bia Saigon 73");
  await page.goto("/dishes/bia-thu-cong/");
  await expect(page.getByTestId("hcmc-block")).toContainText("Pasteur Street");
  await page.goto("/dishes/ca-phe-trung/");
  await expect(page.getByTestId("alcohol-note")).toHaveCount(0);
});
