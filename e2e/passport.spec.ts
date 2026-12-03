import { expect, test } from "@playwright/test";

test.describe("Guest passport (local mode)", () => {
  test("tasting notes and ratings persist on this device", async ({ page }) => {
    await page.goto("/dishes/bun-bo-hue/");
    await page.getByTestId("rate-4").click();
    await page.getByTestId("note-text").fill("Cay, thơm sả — chợ Đông Ba style");
    await page.getByTestId("note-text").blur();
    await page.reload();
    await expect(page.getByTestId("rate-4")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("note-text")).toHaveValue("Cay, thơm sả — chợ Đông Ba style");
    await page.goto("/passport/");
    await expect(page.getByTestId("passport-notes")).toHaveText("1");
  });

  test("visited establishments count towards the passport; passport modules show Food active (D180: no Coffee Passport)", async ({ page }) => {
    await page.goto("/places/pho-hoa-pasteur/");
    // D150: "I tried here" asks which dish you had (at least one), then stamps the dish and the restaurant.
    await page.getByTestId("visited-venue").click();
    await expect(page.getByTestId("place-stamp-confirm")).toBeDisabled();
    await page.getByTestId("place-pick-dish").first().click();
    await page.getByTestId("place-stamp-confirm").click();
    await expect(page.getByTestId("visited-venue")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("place-detail").getByTestId("place-stamp")).toBeVisible();
    await page.goto("/passport/");
    await expect(page.getByTestId("passport-visited")).toHaveText("1");
    await expect(page.getByTestId("passport-tried")).toHaveText(/^1\//);
    await expect(page.getByTestId("passport-module-food")).toContainText("Food Passport");
    await expect(page.getByTestId("passport-module-bars")).toContainText("Bar Passport");
    await expect(page.getByTestId("passport-module-coffee")).toHaveCount(0); // D180: Coffee retired into Food
    await expect(page.getByTestId("passport-guest-cta")).toContainText("Make this passport yours");
  });

  test("D150: I tried stamps a dish; a tap on the stamp only explains; press and hold removes it", async ({ page }) => {
    await page.goto("/dishes/bun-bo-hue/");
    const btn = page.getByTestId("tried-dish");
    await expect(btn).toHaveText(/I tried/);
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("dish-detail").getByTestId("dish-stamp")).toBeVisible();
    await expect(page.getByTestId("stamp-collected")).toContainText("Bắc Trung Bộ");
    await btn.click(); // a tap never removes
    await expect(page.getByTestId("stamp-hint")).toBeVisible();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("stamp-hint")).toBeHidden({ timeout: 5000 }); // the hint is gone, nothing moves under the pointer
    const box = (await btn.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1500); // well past the 700 ms hold
    await page.mouse.up();
    await expect(btn).toHaveAttribute("aria-pressed", "false");
    await btn.click();
    await btn.focus();
    await page.keyboard.press("Delete"); // keyboard users remove with Delete
    await expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  test("D150: press and hold still removes the stamp when the page layout shifts during the hold (late photo load)", async ({ page }) => {
    await page.goto("/dishes/bun-bo-hue/");
    const btn = page.getByTestId("tried-dish");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await btn.hover();
    await page.mouse.down();
    // Simulate the dish photo arriving mid-hold: everything moves down under a still mouse.
    await page.evaluate(() => { const d = document.createElement("div"); d.style.height = "120px"; document.querySelector('[data-testid="dish-detail"]')!.prepend(d); });
    await page.waitForTimeout(1000);
    await page.mouse.up();
    await expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  test("D150: a full hold still removes the stamp when the page is busy as the hold ends (release handled before the timer)", async ({ page }) => {
    // CI flake on the layout-shift test (2026-12-02): with the main thread busy around the 700 ms mark, the browser handled
    // the release before the overdue hold timer, and the release cancelled it. Here the page is blocked from 600 ms to 1200 ms.
    await page.goto("/dishes/bun-bo-hue/");
    const btn = page.getByTestId("tried-dish");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    await btn.hover();
    await page.evaluate(() => {
      document.querySelector('[data-testid="tried-dish"]')!.addEventListener("pointerdown", () => {
        setTimeout(() => { const end = performance.now() + 600; while (performance.now() < end) { /* busy page */ } }, 600);
      }, { once: true });
    });
    await page.mouse.down();
    await page.waitForTimeout(1000);
    await page.mouse.up();
    await expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  test("D150: sliding the pointer away during the hold cancels it (the stamp stays)", async ({ page }) => {
    await page.goto("/dishes/bun-bo-hue/");
    const btn = page.getByTestId("tried-dish");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
    const box = (await btn.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 40, { steps: 4 });
    await page.waitForTimeout(1000);
    await page.mouse.up();
    await expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  test("D150: the Food Passport is a booklet — cover, identity, region stamp pages, visa, memories", async ({ page }) => {
    await page.goto("/dishes/mi-quang/");
    await page.getByTestId("tried-dish").click();
    await page.goto("/passport/");
    const book = page.getByTestId("passport-book");
    await expect(book.getByTestId("passport-cover")).toBeVisible();
    await book.getByTestId("passport-cover").click();
    await expect(book).toHaveAttribute("data-page", "identity");
    await expect(page.getByTestId("passport-page-label")).toContainText("2/10");
    await expect(page.getByTestId("passport-identity")).toBeVisible();
    for (let i = 0; i < 3; i++) await page.getByTestId("passport-next").click();
    await expect(book).toHaveAttribute("data-page", "nam-trung-bo");
    await expect(page.getByTestId("passport-region-nam-trung-bo").getByTestId("dish-stamp")).toHaveCount(1);
    await expect(page.getByTestId("passport-region-nam-trung-bo").getByTestId("empty-stamp").first()).toBeVisible();
    await page.getByTestId("passport-prev").click();
    await expect(book).toHaveAttribute("data-page", "bac-trung-bo");
  });

  test("account pages explain accounts are not enabled in local mode; Settings shows Account", async ({ page }) => {
    for (const path of ["/login/", "/signup/", "/forgot-password/", "/reset-password/", "/profile/"]) {
      await page.goto(path);
      await expect(page.getByTestId("auth-disabled")).toBeVisible();
    }
    await page.goto("/settings/");
    await expect(page.getByTestId("account-section")).toContainText("Accounts are coming soon");
  });
});
