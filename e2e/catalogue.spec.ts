import { expect, test } from "@playwright/test";
import { DISH_COUNT, isMobile, visible } from "./helpers";

test("accent-insensitive search, combined filters, chips and counts", async ({ page }) => {
  await page.goto("/catalogue/");
  const count = visible(page, "result-count");
  await expect(count).toHaveText(`${DISH_COUNT} dishes`);
  await visible(page, "search-input").fill("bun bo hue");
  await expect(page.getByTestId("catalogue-results").getByTestId("dish-card").first()).toContainText("Bún bò Huế");

  await visible(page, "search-input").fill("");
  await visible(page, "cat-snack").click();
  const snackCount = Number((await count.textContent())!.split(" ")[0]);
  expect(snackCount).toBeGreaterThan(5);
  expect(snackCount).toBeLessThan(DISH_COUNT);

  if (isMobile(page)) await page.getByTestId("open-filters").click();
  const panel = page.getByTestId("filter-panel").filter({ visible: true });
  await panel.getByRole("button", { name: "Tây Nam Bộ" }).click();
  await expect(page.getByTestId("active-chip").filter({ hasText: "Tây Nam Bộ" }).first()).toBeAttached();
  if (isMobile(page)) await page.keyboard.press("Escape");
  const combined = Number((await count.textContent())!.split(" ")[0]);
  expect(combined).toBeLessThan(snackCount);

  await visible(page, "clear-filters").click();
  await expect(count).toHaveText(`${DISH_COUNT} dishes`);
});

test("saved dishes, tried dishes and passport progress", async ({ page }) => {
  await page.goto("/dishes/mi-quang/");
  await page.getByTestId("save-dish").click();
  await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("tried-dish").click();
  await page.goto("/saved/");
  await expect(page.getByTestId("saved-list")).toContainText("Mì Quảng");
  await page.goto("/passport/");
  await expect(page.getByTestId("passport-tried")).toContainText("1");
  await expect(page.getByTestId("passport-region-nam-trung-bo")).toContainText("1/");
  // Tried filter
  await page.goto("/catalogue/");
  if (isMobile(page)) await page.getByTestId("open-filters").click();
  await page.getByTestId("filter-panel").filter({ visible: true }).getByRole("button", { name: "Tried", exact: true }).click();
  await expect(visible(page, "result-count")).toHaveText(`1 of ${DISH_COUNT} dishes`);
});

test("dish pages (incl. D176 drinks) and every listed module's item pages have a Share button that copies the link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); });
  await page.goto("/dishes/mi-quang/");
  const share = page.getByTestId("share-dish");
  await expect(share).toBeVisible();
  await share.click();
  await expect(share).toContainText(/Link copied|Đã sao chép liên kết/);
  // D176: coffee drinks are Food dishes now.
  await page.goto("/dishes/ca-phe-sua-da/");
  await expect(page.getByTestId("share-dish")).toBeVisible();
  for (const [m, id] of [["bars", "espresso-martini"], ["spa", "goi-dau-duong-sinh"], ["beauty", "nails-manicure"], ["shopping", "ao-dai"], ["sport", "pickleball-court-rental"]]) {
    await page.goto(`/${m}/item/?id=${id}`);
    await expect(page.getByTestId("item-share"), `${m} item page`).toBeVisible();
  }
});
