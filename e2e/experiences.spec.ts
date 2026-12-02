import { expect, test } from "@playwright/test";
import { DISH_COUNT } from "./helpers";

test("Settings lists six experience modes in order (D103 Nail & beauty; D180 Coffee retired into Food); Sport is a pilot with Pickleball and Pilates", async ({ page }) => {
  await page.goto("/settings/");
  await expect(page.getByTestId("experience-sport")).toBeVisible();
  const ids = await page.locator('[data-testid^="experience-"][aria-pressed]').evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
  expect(ids).toEqual(["experience-food", "experience-bars", "experience-spa", "experience-beauty", "experience-shopping", "experience-sport"]);
  await expect(page.getByTestId("experience-coffee")).toHaveCount(0); // D180: Coffee is part of Vietnamese Food (Drinks)
  await expect(page.getByTestId("experience-food")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("experience-food")).toContainText("Ẩm thực Việt Nam");
  const sport = page.getByTestId("experience-sport");
  // PO decisions: every non-Food module is an open pilot, labelled "Pilot" (Nail & beauty D109, Shopping D110).
  for (const id of ["bars", "spa", "beauty", "shopping", "sport"]) {
    await expect(page.getByTestId(`experience-${id}`)).toBeEnabled();
    await expect(page.getByTestId(`pilot-badge-${id}`)).toHaveText("Pilot");
  }
  await expect(sport).toContainText("Sport");
  await expect(sport).toContainText("Thể thao");
  await expect(page.getByTestId("pilots-sport")).toHaveText(/Pickleball.*Pilates/);
  await expect(page.getByTestId("experience-shopping")).toContainText("Shopping");
  await expect(page.getByTestId("experience-beauty")).toContainText("Nail & beauty");
  await expect(page.getByTestId("experience-spa")).toContainText("Spa & wellness");

  await page.getByTestId("locale-vi").click();
  await expect(page.getByTestId("experience-beauty")).toContainText("Làm móng & làm đẹp");
  await expect(page.getByTestId("pilot-badge-sport")).toHaveText("Thí điểm");
  await expect(page.getByTestId("experience-shopping")).toContainText("Mua sắm");
});

test("S6-06: the public status feed says what Settings shows — one release state per module (D180: retired Coffee not listed)", async ({ page, request }) => {
  const feed = await (await request.get("/hub/snapshot.json")).json();
  expect(feed.schema).toBe("ks-experience.hub-snapshot/2");
  await page.goto("/settings/");
  await expect(page.getByTestId("experience-sport")).toBeVisible();
  // D180: Coffee is retired (folded into Vietnamese Food) — Settings no longer lists it at all.
  const retired = ["coffee"];
  for (const m of feed.metrics.modules as { id: string; status: string }[]) {
    const row = page.getByTestId(`experience-${m.id}`);
    if (retired.includes(m.id)) {
      expect(m.status, m.id).not.toMatch(/^(live|pilot)$/);
      await expect(row, m.id).toHaveCount(0);
      continue;
    }
    if (m.status === "live" || m.status === "pilot") await expect(row, m.id).toBeEnabled();
    else await expect(row, m.id).toBeDisabled();
    await expect(page.getByTestId(`pilot-badge-${m.id}`), m.id).toHaveCount(m.status === "pilot" ? 1 : 0);
  }
  expect(feed.metrics.modules.find((m: { id: string }) => m.id === "shopping").status).toBe("pilot"); // audit 30 Nov: was "coming-soon"
});

test("Food navigation and passport are unchanged; six passports listed (D180: no Coffee Passport)", async ({ page, isMobile }) => {
  await page.goto("/catalogue/");
  if (!isMobile) {
    const nav = page.getByRole("navigation", { name: "Main" });
    // D126: laptop widths show short labels with icons; each link keeps its full name for screen readers.
    const names = ["Food Map", "Inspo", "Nearby", "Food Passport", "Saved"];
    await expect(nav.getByRole("link")).toHaveCount(names.length);
    for (const [i, n] of names.entries()) await expect(nav.getByRole("link").nth(i)).toHaveAccessibleName(n);
  }
  await expect(page.getByTestId("result-count").filter({ visible: true }).first()).toHaveText(`${DISH_COUNT} dishes`);
  await page.goto("/passport/");
  const mods = page.getByTestId("experience-passports");
  await expect(mods.locator('[data-testid^="passport-module-"]')).toHaveCount(6);
  await expect(page.getByTestId("passport-module-coffee")).toHaveCount(0);
  await expect(page.getByTestId("passport-module-sport")).toContainText("Sport Passport");
  await expect(page.getByTestId("passport-module-food")).toHaveClass(/border-forest/);
  await expect(page.getByTestId("passport-module-sport")).toHaveClass(/border-forest/);
  await expect(page.getByTestId("passport-module-shopping")).toContainText("Shopping Passport");
});

test("open pilots work from Settings without any flag; Shopping has pages (D110)", async ({ page, request }) => {
  await page.goto("/settings/");
  await page.getByTestId("experience-bars").click();
  await expect(page).toHaveURL(/\/bars\/$/);
  await page.goto("/bars/catalogue/");
  await expect(page.getByTestId("item-card").first()).toBeVisible();
  expect((await request.get("/shopping/")).status()).toBe(200); // D110: Shopping built
});
