import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** KEX-SET-01 — customer Settings structure, Privacy & Data (guest), Membership, localisation; Admin Portal modules. */
test.describe("customer Settings", () => {
  test("sections in order; no infrastructure, admin or completeness diagnostics", async ({ page }) => {
    await page.goto("/settings/");
    await expect(page.getByTestId("help-information")).toBeVisible();
    const order = await page.locator("[data-testid=account-section], [data-testid=membership-card], [data-testid=your-experience], [data-testid=app-preferences], [data-testid=help-information]")
      .evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
    expect(order).toEqual(["account-section", "membership-card", "your-experience", "app-preferences", "help-information"]);
    for (const id of ["admin-link", "data-mode", "platform-summary", "toggle-samples", "stat-food-items"]) await expect(page.getByTestId(id)).toHaveCount(0);
    const text = await page.getByTestId("settings").innerText();
    for (const t of ["Supabase", "Data mode", "Local mode", "Catalogue administration", "Items with places", "59/63", "Admin"]) expect(text, t).not.toContain(t);
    // Unbuilt features are labelled, not interactive.
    for (const id of ["settings-home-work", "settings-notifications", "settings-help", "settings-feedback", "settings-report", "settings-terms"]) {
      const row = page.getByTestId(id);
      await expect(row).toHaveAttribute("data-soon", "true");
      await expect(row).toContainText("Coming soon");
      await expect(row.locator("a, button")).toHaveCount(0);
    }
  });

  test("rows navigate to Passport, Saved, Preferences, Privacy, About and Membership", async ({ page }) => {
    for (const [id, url] of [["settings-passport", /\/passport\/$/], ["settings-saved", /\/saved\/$/], ["settings-preferences", /\/settings\/preferences\/$/], ["settings-privacy", /\/settings\/privacy\/$/], ["settings-about", /\/about\/$/], ["membership-card", /\/membership\/$/]] as const) {
      await page.goto("/settings/");
      await page.getByTestId(id).click();
      await expect(page).toHaveURL(url);
    }
    await expect(page.getByTestId("membership-plan-plus")).toContainText("$1.99");
    await expect(page.getByTestId("membership-plan-plus")).toContainText("$19.99");
    await expect(page.getByTestId("membership-plan-premium")).toContainText("$3.99");
    await expect(page.getByTestId("membership-plan-premium")).toContainText("$39.99");
    await expect(page.getByTestId("membership-not-on-sale")).toBeVisible();
    await expect(page.getByTestId("membership-yearly-plus")).toContainText("save 16.3%");
    await expect(page.getByTestId("membership-yearly-premium")).toContainText("save 16.5%");
    await expect(page.getByTestId("membership-plan-free")).toContainText("Free forever");
    await expect(page.getByTestId("benefit-free-favourites")).toHaveText("20 favourites per experience");
    await expect(page.getByTestId("benefit-plus-favourites")).toHaveText("150 favourites per experience");
    await expect(page.getByTestId("benefit-premium-favourites")).toHaveText("Unlimited favourites");
    // Unbuilt benefits are labelled "Coming", never shown as available.
    for (const id of ["free-menuUnlocks", "plus-nutrition", "plus-advancedPrefs", "plus-menuUnlocks", "premium-menuPrices", "premium-priceCompare"]) {
      await expect(page.getByTestId(`benefit-${id}`)).toHaveAttribute("data-available", "false");
      await expect(page.getByTestId(`benefit-${id}`)).toContainText("Coming");
    }
    await expect(page.getByTestId("benefit-free-menuUnlocks")).toContainText("5 complete establishment menu unlocks per month");
    await expect(page.getByTestId("benefit-plus-menuUnlocks")).toContainText("30 complete establishment menu unlocks per month");
    // Founding Member programme (PO-approved) is shown by default; without accounts nobody can claim; guests have no unlock meter.
    await expect(page.getByTestId("founding-programme")).toContainText("K's Founding Member");
    await expect(page.getByTestId("founding-no-charge")).toContainText("No automatic charge afterwards");
    await expect(page.getByTestId("founding-no-accounts")).toBeVisible();
    await expect(page.getByTestId("founding-join")).toHaveCount(0);
    await expect(page.getByTestId("usage-menu-unlocks")).toHaveCount(0);
    await expect(page.getByTestId("membership-currency-note")).toContainText("US dollars");
    await expect(page.getByRole("button", { name: /subscribe|buy|checkout/i })).toHaveCount(0);
  });

  test("D179: Appearance — Light, Dark and Neon in one row; Neon colours; the choice survives a reload without a cream flash", async ({ page }) => {
    await page.goto("/settings/");
    const html = page.locator("html");
    const v = (name: string) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase(), name);
    await expect(page.getByTestId("appearance-light")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("neon-colours")).toHaveCount(0);
    await page.getByTestId("appearance-dark").click();
    await expect(html).toHaveAttribute("data-appearance", "dark");
    expect(await v("--ivory")).toBe("#161917");
    await page.getByTestId("appearance-neon").click();
    await expect(page.getByTestId("neon-colours").getByRole("button")).toHaveCount(6);
    await page.getByTestId("neon-sunset").click();
    await expect(page.getByTestId("neon-sunset")).toHaveAttribute("aria-pressed", "true");
    await expect(html).toHaveAttribute("data-neon", "sunset");
    expect(await v("--forest")).toBe("#ffb02e");
    // Reload: the early script paints Neon before React hydrates (no cream flash).
    await page.reload({ waitUntil: "commit" });
    await expect(html).toHaveAttribute("data-appearance", "neon");
    await expect(page.getByTestId("appearance-neon")).toHaveAttribute("aria-checked", "true");
    expect(await v("--ivory")).toBe("#07070d");
    await page.getByTestId("appearance-light").click();
    await expect(html).toHaveAttribute("data-appearance", "light");
    expect(await v("--charcoal")).toBe("#292d29");
  });

  test("D179: phone menu is rimless and icon-only, each icon named for screen readers", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone menu");
    await page.goto("/passport/");
    const nav = page.getByRole("navigation", { name: "Main mobile" });
    const style = await nav.evaluate((el) => { const c = getComputedStyle(el); return { border: c.borderTopWidth, bg: c.backgroundColor }; });
    expect(style.border).toBe("0px");
    expect(style.bg).toBe("rgba(0, 0, 0, 0)"); // only a fade image, no bar colour
    await expect(page.getByTestId("tab-passport")).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("tab-passport")).toHaveAttribute("aria-label", "Passport");
    await expect(page.getByTestId("tab-passport")).toHaveText("");
  });

  test("Vietnamese Settings", async ({ page }) => {
    await page.goto("/settings/");
    await page.getByTestId("locale-vi").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cài đặt");
    await expect(page.getByTestId("help-information")).toContainText("Quyền riêng tư & Dữ liệu");
    await expect(page.getByTestId("settings-notifications")).toContainText("Sắp ra mắt");
    await page.goto("/settings/privacy/");
    await expect(page.getByTestId("privacy-clear-device")).toContainText("Xóa dữ liệu trên thiết bị này");
    await page.goto("/membership/");
    await expect(page.getByTestId("membership-not-on-sale")).toContainText("không thu bất kỳ khoản phí nào");
    await expect(page.getByTestId("benefit-plus-nutrition")).toContainText("Calo & dinh dưỡng");
    await expect(page.getByTestId("membership-yearly-plus")).toContainText("tiết kiệm 16.3%");
  });
});

test.describe("Privacy & Data (guest)", () => {
  test("reset preferences keeps the Passport; clear device removes guest data after confirmation, language kept", async ({ page }) => {
    await page.goto("/dishes/pho-bo-ha-noi/");
    await page.getByTestId("save-dish").click();
    await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true");
    await page.goto("/membership/");
    await expect(page.getByTestId("usage-food-refs")).toHaveText("1 / 20"); // guest = Free quota, counted on this device
    await expect(page.getByTestId("usage-food")).toContainText("Collections: 0 / 2");
    await page.goto("/settings/preferences/");
    await page.getByTestId("pref-spice-1").click();
    await expect(page.getByTestId("pref-spice-1")).toHaveAttribute("aria-pressed", "true");

    await page.goto("/settings/privacy/");
    await expect(page.getByTestId("privacy-storage-mode")).toHaveAttribute("data-mode", "device");
    await page.getByTestId("reset-preferences").click();
    await page.getByTestId("reset-preferences-confirm").click();
    await expect(page.getByTestId("privacy-message")).toContainText("preferences were reset");
    await page.goto("/settings/preferences/");
    await expect(page.getByTestId("pref-spice-3")).toHaveAttribute("aria-pressed", "true"); // default
    await page.goto("/dishes/pho-bo-ha-noi/");
    await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true"); // Passport kept

    await page.goto("/settings/");
    await page.getByTestId("locale-vi").click();
    await page.goto("/settings/privacy/");
    await page.getByTestId("clear-device").click();
    await page.getByTestId("clear-device-cancel").click(); // cancel = nothing happens
    await page.goto("/dishes/pho-bo-ha-noi/");
    await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "true");
    await page.goto("/settings/privacy/");
    await page.getByTestId("clear-device").click();
    await page.getByTestId("clear-device-confirm").click();
    await expect(page.getByTestId("privacy-message")).toBeVisible();
    await page.goto("/dishes/pho-bo-ha-noi/");
    await expect(page.getByTestId("save-dish")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("lang", "vi"); // language kept
    await page.goto("/settings/privacy/");
    await expect(page.getByTestId("privacy-delete-account")).not.toContainText("DELETE");
  });
});

test.describe("Admin Portal (local mode)", () => {
  test("all twelve modules render; overview shows live coverage (D176: no Coffee tile); deep links work", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/admin/");
    await expect(page.getByTestId("admin-restricted")).toBeVisible();
    // D115: Admin opens on All experiences — one tile per experience, each opens that experience
    for (const id of ["food", "bars", "spa", "beauty", "shopping", "sport"]) await expect(page.getByTestId(`coverage-${id}`)).toContainText(/\d+\/\d+/);
    await expect(page.getByTestId("coverage-coffee")).toHaveCount(0); // D176: Coffee retired into Food
    await expect(page.getByTestId("admin-context")).toHaveText("All experiences › Overview");
    await page.getByTestId("coverage-beauty").click();
    await expect(page.getByTestId("admin-context")).toHaveText("Nail & beauty › Overview");
    // The experience's own counts, read from the canonical data (BEAUTY-03 added the first salons): empty note only at 0.
    const beautyPlaces = (JSON.parse(readFileSync("data/experiences/beauty.json", "utf8")).establishments as { isSample?: boolean }[]).filter((e) => !e.isSample).length;
    await expect(page.getByTestId("kpi-module-places")).toContainText(String(beautyPlaces));
    await expect(page.getByTestId("admin-next-empty")).toHaveCount(beautyPlaces === 0 ? 1 : 0);
    await expect(page.getByTestId("admin-section-nutrition")).toBeDisabled();
    await page.getByTestId("admin-mode-food").click();
    await expect(page.getByTestId("kpi-provinces")).toContainText(/\d+\/63/);
    await expect(page.getByTestId("kpi-dishes-with-places")).toContainText(/\d+(\.\d)?%/);
    const expected: Record<string, string> = { business: "restaurant-name", catalogue: "dish-editor-select", menus: "evidence-status", nutrition: "admin-nutrition", research: "import-tool", quality: "admin-review", reports: "admin-reports-local", users: "admin-users", billing: "admin-billing", system: "admin-system", audit: "admin" };
    for (const [s, id] of Object.entries(expected)) {
      await page.getByTestId(`admin-section-${s}`).click();
      await expect(page).toHaveURL(new RegExp(`#${s}$`));
      if (s === "business") await page.getByTestId("new-restaurant").click();
      await expect(page.getByTestId(id).first()).toBeVisible();
    }
    await page.getByTestId("admin-section-catalogue").click();
    await page.getByTestId("admin-mode-coffee").click();
    await expect(page.getByTestId("module-admin")).toHaveAttribute("data-experience", "coffee");
    await expect(page.getByTestId("admin-context")).toHaveText("Coffee › Catalogue Management");
    await page.goto("/admin/#billing");
    await expect(page.getByTestId("proj-mrr")).toHaveText("$2,789.00");
    await expect(page.getByTestId("proj-arr")).toHaveText("$33,468.00");
    await expect(page.getByTestId("proj-free-users")).toHaveText("8,900");
    await expect(page.getByTestId("billing-prices")).toContainText("16.3%");
    await page.getByTestId("proj-users").fill("20000");
    await expect(page.getByTestId("proj-mrr")).toHaveText("$5,578.00");
    await page.goto("/admin/#system");
    await expect(page.getByTestId("system-data-mode")).toContainText("Local mode");
    await expect(page.getByTestId("toggle-samples")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
