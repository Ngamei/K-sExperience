import { expect, test } from "@playwright/test";

// D89: self-hosted dish photos (public/images/dishes/) load on the dish page with their credit and licence.
test("self-hosted dish photo renders with credit and licence", async ({ page }) => {
  await page.goto("/dishes/goi-cuon/");
  const hero = page.locator('[data-testid="dish-photo"]:visible').first();
  const img = hero.locator('img[src="/images/dishes/goi-cuon.webp"]');
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(hero).toContainText("Tran Hai Duong / Wikimedia Commons");
  await expect(hero.getByRole("link", { name: "CC0" })).toHaveAttribute("href", /commons\.wikimedia\.org/);
});
