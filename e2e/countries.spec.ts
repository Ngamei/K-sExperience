/** D183 — Thailand (Bangkok) and Malaysia (Kuala Lumpur) next to Vietnam: one switch, and the whole Food app follows. */
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DISH_COUNT, visible, waitForIdle, waitForMap } from "./helpers";

const read = (f: string) => JSON.parse(readFileSync(path.join(__dirname, "..", "data", f), "utf8"));
const TH = read("countries/th/dishes.json").dishes as { id: string; nameVi: string; category: string }[];
const MY = read("countries/my/dishes.json").dishes as { id: string; nameVi: string; category: string }[];
const BKK = read("countries/th/restaurants.json").restaurants as { id: string; name: string }[];
const KL = read("countries/my/restaurants.json").restaurants as { id: string; name: string }[];

const pick = async (page: Page, id: "vn-hcmc" | "th-bkk" | "my-kl") => {
  await visible(page, "country-switch").click();
  await page.getByTestId(`country-${id}`).click();
  await expect(visible(page, "country-switch")).toHaveAttribute("data-destination", id);
};
const markerIds = (page: Page) => page.locator('[data-testid="dish-marker"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.dishId ?? ""));

test("header switch: the Food Map shows Thai dishes for Thailand, Malaysian for Malaysia, Vietnamese again for Vietnam", async ({ page }) => {
  await page.goto("/");
  await waitForMap(page);
  await expect(visible(page, "country-switch")).toHaveAttribute("data-destination", "vn-hcmc");

  await pick(page, "th-bkk");
  await waitForMap(page);
  await waitForIdle(page);
  await expect(visible(page, "region-all")).toContainText("All Thailand");
  await expect.poll(async () => (await markerIds(page)).length).toBeGreaterThan(0);
  for (const id of await markerIds(page)) expect(TH.some((d) => d.id === id), `${id} is Thai`).toBe(true);

  await pick(page, "my-kl");
  await waitForMap(page);
  await waitForIdle(page);
  await expect(visible(page, "region-all")).toContainText("All Malaysia");
  await expect.poll(async () => (await markerIds(page)).length).toBeGreaterThan(0);
  for (const id of await markerIds(page)) expect(MY.some((d) => d.id === id), `${id} is Malaysian`).toBe(true);

  await pick(page, "vn-hcmc");
  await waitForMap(page);
  await expect(visible(page, "region-all")).toContainText("All Vietnam");
});

test("the catalogue lists the chosen country's dishes, with Drinks", async ({ page }) => {
  await page.goto("/catalogue/");
  const count = visible(page, "result-count");
  await expect(count).toHaveText(`${DISH_COUNT} dishes`);
  await pick(page, "th-bkk");
  await expect(visible(page, "result-count")).toHaveText(`${TH.length} dishes`);
  await visible(page, "cat-drink").click();
  await expect(visible(page, "result-count")).toHaveText(`${TH.filter((d) => d.category === "drink").length} of ${TH.length} dishes`);
  await pick(page, "my-kl");
  await expect(visible(page, "result-count")).toHaveText(`${MY.length} dishes`);
});

test("a Thai dish link opens in Thailand: local name, Thai script, nationwide origin, Bangkok places", async ({ page }) => {
  await page.goto("/dishes/pad-thai/");
  await expect(page.getByTestId("dish-title")).toHaveText("Pad thai");
  await expect(page.getByTestId("dish-name-script")).toHaveText("ผัดไทย");
  await expect(page.getByTestId("dish-nationwide")).toContainText("Eaten across Thailand");
  await expect(page.getByTestId("hcmc-block")).toContainText("Bangkok");
  await expect(page.getByTestId("hcmc-block").getByTestId("venue-row").first()).toBeVisible();
  await expect(visible(page, "country-switch")).toHaveAttribute("data-destination", "th-bkk");
});

test("a Malaysian dish shows its halal note; bak kut teh is traditionally pork", async ({ page }) => {
  await page.goto("/dishes/bak-kut-teh/");
  await expect(page.getByTestId("dish-title")).toHaveText(/Bak kut teh/i);
  await expect(page.getByTestId("dish-halal")).toContainText("pork");
  await page.goto("/dishes/nasi-lemak/");
  await expect(page.getByTestId("dish-halal")).toContainText("Usually halal");
});

test("Nearby lists Bangkok places in Thailand and KL places in Malaysia, never Ho Chi Minh City's", async ({ page }) => {
  await page.goto("/nearby/");
  await pick(page, "th-bkk");
  const rows = page.locator("li[data-venue-id]");
  await expect(rows.first()).toBeVisible();
  const bkk = new Set(BKK.map((r) => r.id));
  for (const id of await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-venue-id") ?? ""))) expect(bkk.has(id), id).toBe(true);
  await expect(page.getByTestId("nearby-origin-input").first()).toContainText("Siam");

  await pick(page, "my-kl");
  await expect(rows.first()).toBeVisible();
  const kl = new Set(KL.map((r) => r.id));
  for (const id of await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-venue-id") ?? ""))) expect(kl.has(id), id).toBe(true);
});

test("the choice is remembered and the Passport counts the chosen country", async ({ page }) => {
  await page.goto("/catalogue/");
  await pick(page, "my-kl");
  await page.reload();
  await expect(visible(page, "country-switch")).toHaveAttribute("data-destination", "my-kl");
  await expect(visible(page, "result-count")).toHaveText(`${MY.length} dishes`);
  await page.goto("/passport/");
  await expect(page.getByTestId("passport-tried").first()).toContainText(`/${MY.length}`);
});

test("signature drinks carry a Signature badge (Thai iced tea, teh tarik); other drinks do not", async ({ page }) => {
  await page.goto("/dishes/cha-yen/");
  await expect(page.getByTestId("signature-badge")).toContainText("Signature");
  await page.goto("/dishes/oliang/"); // D192: a published (has a Bangkok venue) drink that is not a signature drink
  await expect(page.getByTestId("dish-title")).toBeVisible();
  await expect(page.getByTestId("signature-badge")).toHaveCount(0);
  await page.goto("/dishes/teh-tarik/");
  await expect(page.getByTestId("signature-badge")).toContainText("Signature");
});

test("a nationwide dish links to the whole country; the dish-type filter lists only the country's types", async ({ page }) => {
  await page.goto("/dishes/nasi-lemak/");
  // D186: Malaysia's wide origin map must not widen the page on phones.
  await expect(page.getByTestId("origin-locator")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await expect(page.getByTestId("more-from-origin")).toContainText("More from Malaysia");
  await page.getByTestId("more-from-origin").click();
  await expect(page).toHaveURL(/\/catalogue\/$/);
  await expect(visible(page, "result-count")).toHaveText(`${MY.length} dishes`);
  const types = new Set(MY.map((d) => (d as unknown as { dishType: string }).dishType));
  for (const vnOnly of ["banh", "che"]) expect(types.has(vnOnly)).toBe(false);
  await expect(page.getByText("Bánh (cakes & dumplings)")).toHaveCount(0);
});
