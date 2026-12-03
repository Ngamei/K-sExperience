/**
 * PM/QA checkpoint priority journey:
 * Explore Vietnam → filter by region and Savory/Sweet/Snack → dish detail → HCMC-only availability → Settings.
 */
import { expect, test } from "@playwright/test";
import { dishWithoutVenue, enableSamples, sampleOnlyDish, isMobile, visible, waitForIdle, waitForMap } from "./helpers";

test("priority journey: explore → region + category → dish → HCMC availability → settings", async ({ page }) => {
  // The culinary map is the home page.
  await page.goto("/");
  await expect(page.getByTestId("data-banner")).toHaveCount(0); // no development/seed banner in the consumer UI
  await waitForMap(page);

  // Region filter (Bắc Trung Bộ) + category (Sweet)
  await visible(page, "region-bac-trung-bo").click();
  await visible(page, "cat-sweet").click();
  await waitForIdle(page);

  if (isMobile(page)) {
    await page.getByTestId("open-list").click();
  } else {
    await expect(page.getByTestId("explore-heading")).toHaveText("Bắc Trung Bộ");
  }
  const count = page.getByTestId("result-count").last();
  await expect(count).toHaveText(/^\d+ dishes$/);
  const n = Number((await count.textContent())!.split(" ")[0]);
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(20);
  await expect(page.getByTestId("active-chip").filter({ hasText: "Bắc Trung Bộ" }).last()).toBeVisible();
  await expect(page.getByTestId("active-chip").filter({ hasText: "Sweet" }).last()).toBeVisible();

  const cards = page.getByTestId("explore-list").last().getByTestId("dish-card");
  await expect(cards).toHaveCount(n);
  for (const c of await cards.all()) await expect(c).toContainText("Sweet");

  // Open a dish from the filtered list — one that still has no real HCMC venue (picked from the data)
  const pick = dishWithoutVenue("bac-trung-bo", "sweet");
  const target = cards.filter({ hasText: pick.nameVi });
  await target.click(); // D134: selects the dish (larger card on top), the page opens from "View dish"
  await page.getByTestId("dish-preview").filter({ visible: true }).getByTestId("preview-view-dish").click();
  await expect(page).toHaveURL(new RegExp(`/dishes/${pick.id}/?$`));
  await expect(page.getByTestId("dish-title")).toHaveText(pick.nameVi);
  if (pick.provinceVi) await expect(page.getByTestId("origin-block")).toContainText(pick.provinceVi);
  await expect(page.getByTestId("sources-block")).toHaveCount(0); // D125: no Sources & verification block

  // HCMC-only availability: no real venues are verified → honest "none found", samples hidden by default
  const hcmc = page.getByTestId("hcmc-block");
  await expect(hcmc.getByTestId("availability-status")).toHaveAttribute("data-status", "none-found");
  await expect(hcmc).toContainText("No verified HCMC establishment found");
  await expect(hcmc.getByTestId("sample-venues")).toHaveCount(0);

  // Settings
  await page.getByTestId("nav-settings").click();
  await expect(page).toHaveURL(/\/settings\/?$/);
  await expect(page.getByTestId("experience-food")).toHaveAttribute("aria-pressed", "true");
  for (const id of ["bars", "spa", "sport"]) await expect(page.getByTestId(`pilot-badge-${id}`)).toHaveText("Pilot");
  await expect(page.getByTestId("experience-coffee")).toHaveCount(0); // D180: Coffee retired into Food
  await expect(page.getByTestId("experience-shopping")).toBeEnabled(); // D110: Shopping is an open pilot
});

test("sample venues are opt-in, always labelled, and never verified-real", async ({ page }) => {
  // A dish with no real venue yet, only a fictional sample one (picked from the data).
  const { id } = sampleOnlyDish();
  await page.goto(`/dishes/${id}/`);
  await expect(page.getByTestId("hcmc-block")).toContainText("No verified HCMC establishment found");
  await enableSamples(page);
  await page.goto(`/dishes/${id}/`);
  const samples = page.getByTestId("sample-venues");
  await expect(samples).toBeVisible();
  await expect(samples.getByTestId("sample-badge").first()).toBeVisible();
  // The real-availability status stays "none found" even with samples visible.
  await expect(page.getByTestId("none-found")).toBeVisible();
  await samples.getByTestId("venue-row").first().getByRole("link").first().click();
  await expect(page.getByTestId("sample-warning")).toBeVisible();
  await expect(page.getByRole("button", { name: /Directions/ })).toBeDisabled();
});

test("Google Maps search uses the shorter search term when a dish has one (PO 2026-11-29)", async ({ page }) => {
  await page.goto("/dishes/ba-khia-muoi-rach-goc/");
  const link = page.getByTestId("search-elsewhere").getByTestId("google-maps-search"); // D124: own panel under the first row
  await expect(link).toHaveAttribute("href", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Ba khía, Hồ Chí Minh")}`);
  await page.goto("/dishes/bun-bo-hue/");
  await expect(page.getByTestId("search-elsewhere").getByTestId("google-maps-search")).toHaveAttribute("href", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Bún bò Huế, Hồ Chí Minh")}`);
});
