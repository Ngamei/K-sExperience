/** Hôm nay ăn gì? — runs against the real bundled catalogue and HCMC venues (desktop + Pixel 7). */
import { expect, test, type Page } from "@playwright/test";
import { DISH_COUNT } from "./helpers";

const setPrefs = async (page: Page, diet: string[], maxSpice = 3) => {
  await page.goto("/settings/");
  await page.evaluate(([d, s]) => {
    const raw = JSON.parse(localStorage.getItem("ks-experience-user") ?? '{"state":{},"version":1}');
    raw.state.preferences = { categories: [], regions: [], maxSpice: s, diet: d, mealTime: "any" };
    localStorage.setItem("ks-experience-user", JSON.stringify(raw));
  }, [diet, maxSpice] as const);
};
const cardIds = async (page: Page) => { await page.getByTestId("wte-card").first().waitFor(); return page.getByTestId("wte-card").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-dish-id"))); };

test.describe("Hôm nay ăn gì?", () => {
  // The default meal follows the HCMC clock; pin it to 12:00 (lunch).
  test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date("2026-11-27T12:00:00+07:00")); });

  test("D152: Surprise me gives one savory dish with places; Another one picks a different savory dish", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("eat-surprise-card")).toHaveCount(0);
    await page.getByTestId("eat-surprise").click();
    const card = page.getByTestId("eat-surprise-card");
    await expect(card).toHaveAttribute("data-category", "savory");
    await expect(card.getByTestId("eat-surprise-places")).toBeVisible();
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const id = (await card.getAttribute("data-dish-id"))!;
      expect(seen.has(id) && seen.size === 1, "never the same dish twice in a row").toBe(false);
      seen.add(id);
      await expect(card).toHaveAttribute("data-category", "savory");
      await page.getByTestId("eat-surprise-again").click();
      await expect(card).not.toHaveAttribute("data-dish-id", id);
    }
    const id = (await card.getAttribute("data-dish-id"))!;
    await page.getByTestId("eat-surprise-view").click();
    await expect(page).toHaveURL(new RegExp(`/dishes/${id}/`));
  });

  test("guest: nav entry, default lunch suggestions with reasons, primary action scrolls to results", async ({ page, isMobile }) => {
    await page.goto("/discover/");
    if (isMobile) await page.getByRole("link", { name: /Eat today/ }).first().click();
    else await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "What to eat" }).click();
    await expect(page).toHaveURL(/\/what-to-eat\/$/);
    await expect(page.getByTestId("eat-today-staging").getByRole("heading", { level: 1 })).toHaveText("Hôm nay ăn gì?"); // D152: staging-only filters
    await expect(page.getByTestId("wte-meal-lunch")).toHaveAttribute("aria-pressed", "true");
    await page.getByTestId("wte-find").click();
    await expect(page.getByTestId("wte-results-section")).toBeInViewport();
    const cards = page.getByTestId("wte-results").getByTestId("wte-card");
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(3);
    expect(await cards.count()).toBeLessThanOrEqual(6);
    const first = cards.first();
    await expect(first.getByTestId("wte-reasons").locator("li").first()).toContainText("Suits lunch");
    await expect(first.getByTestId("wte-tags")).toContainText("Lunch");
    await expect(first.getByTestId("wte-details")).toBeVisible();
    await expect(first.getByTestId("wte-nearest")).toBeVisible();
    await expect(page.getByTestId("wte-disclaimer")).toContainText("allergies");
    await expect(page.getByTestId("wte-collections").locator("button")).toHaveCount(12);
    // no horizontal page overflow (pill rows scroll inside the card)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("reported bug: saved Vegan + No pork → vegan suggestions, shown as saved, switchable for this meal only", async ({ page }) => {
    await setPrefs(page, ["vegan", "no-pork"]);
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("wte-saved-vegan")).toBeVisible();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // was: zero results, no explanation
    for (const card of await page.getByTestId("wte-card").all()) await expect(card.getByTestId("wte-tags")).toContainText(/Vegan|Thuần chay/);
    const veganCount = await page.getByTestId("wte-count-eligible").textContent();
    // switch Vegan off for this meal only
    await page.getByTestId("wte-diet-vegan").click();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("wte-prefs")).toContainText("still saved in Settings");
    await expect(page.getByTestId("wte-count-eligible")).not.toHaveText(veganCount!);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("ks-experience-user")!).state.preferences.diet);
    expect(stored).toEqual(["vegan", "no-pork"]); // Settings untouched
    // Reset restores saved preferences (temporary changes cleared)
    await page.getByTestId("wte-reset").click();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
  });

  test("zero results are explained and fixable without relaxing the diet", async ({ page }) => {
    await setPrefs(page, ["vegan"]);
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-meal-late-night").click();
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // meal time only ranks by default
    await page.getByTestId("wte-strict-meal").click(); // "Only late night" → explicit hard constraint
    await expect(page.getByTestId("wte-empty")).toBeVisible();
    await expect(page.getByTestId("wte-blockers")).toContainText("Only this meal");
    await expect(page.getByTestId("wte-blockers")).toContainText("Vegan");
    await page.getByTestId("wte-unblock-meal").click();
    await expect(page.getByTestId("wte-card").first()).toBeVisible();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
    for (const card of await page.getByTestId("wte-card").all()) await expect(card.getByTestId("wte-tags")).toContainText("Vegan");
  });

  test("budget presets, custom budget validation, group total; reset clears temporary filters", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-budget-u50").click();
    await expect(page.getByTestId("wte-budget-u50")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("wte-budget-note")).toBeVisible();
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // unknown prices don't hide dishes…
    // …every option either shows a recorded price inside the budget or is flagged (S6-01: fitting prices rank first)
    for (const card of await page.getByTestId("wte-card").all()) {
      if (await card.getByTestId("wte-branch-in-budget").count()) continue;
      // said once: under "Confirm first: price" for a branch, as a caution when no place is listed
      if (await card.getByTestId("wte-branch").count()) await expect(card.getByTestId("wte-confirm-price")).toBeVisible();
      else await expect(card.getByTestId("wte-cautions")).toContainText(/No price information/);
    }
    await page.getByTestId("wte-budget-custom").click();
    await page.getByTestId("wte-budget-input").fill("-5");
    await expect(page.getByTestId("wte-budget-note")).toHaveCount(0); // invalid input ignored
    await page.getByTestId("wte-budget-input").fill("400000");
    await page.getByTestId("wte-budget-mode").click();
    await expect(page.getByTestId("wte-budget-per")).toContainText("400.000");
    await page.getByTestId("wte-goal-protein").click();
    await page.getByTestId("wte-occasion-office-lunch").click();
    await page.getByTestId("wte-reset").click();
    for (const id of ["wte-goal-protein", "wte-occasion-office-lunch", "wte-budget-custom"]) await expect(page.getByTestId(id)).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("wte-budget-any")).toHaveAttribute("aria-pressed", "true");
  });

  test("goals change the ranking; special dining shows only dishes with a listed place", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const before = await cardIds(page);
    await page.getByTestId("wte-goal-weight").click();
    await expect.poll(() => cardIds(page)).not.toEqual(before);
    await expect(page.getByTestId("wte-card").first().getByTestId("wte-reasons")).toContainText(/vegetables|lighter cooking/);
    await page.getByTestId("wte-reset").click();
    await page.getByTestId("wte-occasion-special").click();
    await expect(page.getByTestId("wte-card").first()).toBeVisible();
    await expect(page.getByTestId("wte-no-place")).toHaveCount(0);
  });

  test("surprise picks a different eligible dish; not-today removes; alternatives differ", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const top = await cardIds(page);
    await page.getByTestId("wte-surprise").click();
    await expect(page.getByTestId("wte-card")).toHaveCount(1);
    const s1 = await page.getByTestId("wte-card").getAttribute("data-dish-id");
    expect(top).not.toContain(s1);
    await page.getByTestId("wte-surprise").click();
    await expect.poll(() => page.getByTestId("wte-card").getAttribute("data-dish-id")).not.toBe(s1);
    await page.getByRole("button", { name: "Back to top suggestions" }).click();
    const first = top[0]!;
    await page.locator(`[data-testid="wte-card"][data-dish-id="${first}"]`).getByTestId("wte-not-interested").click();
    await expect(page.locator(`[data-testid="wte-card"][data-dish-id="${first}"]`)).toHaveCount(0);
    const placed = async () => { await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor(); return page.getByTestId("wte-results").getByTestId("wte-card").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-dish-id"))); };
    const now = await placed();
    await page.getByTestId("wte-alternatives").click();
    await expect.poll(placed).not.toEqual(now);
    const alt = await placed();
    expect(alt.some((x) => now.includes(x))).toBe(false);
  });

  test("advanced filters, save, find nearby", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor(); // hydrated: a click before this is lost under load
    await page.getByTestId("wte-more").click();
    await page.getByTestId("wte-exclude").fill("zzzz-nothing");
    await page.getByTestId("wte-service-dine-in").click();
    await page.getByTestId("wte-apply").click();
    await expect(page.getByTestId("wte-advanced-count")).toHaveText("2");
    const card = page.getByTestId("wte-card").first();
    await card.getByTestId("wte-save").click();
    await expect(card.getByTestId("wte-save")).toHaveAttribute("aria-pressed", "true");
    const id = await card.getAttribute("data-dish-id");
    await card.getByTestId("wte-places").click();
    await expect(page).toHaveURL(new RegExp(`/dishes/${id}/#hcmc-block`));
    await expect(page.getByTestId("hcmc-block")).toBeVisible();
  });

  test("KEX-03: one peanut control; every card says unknown — confirm first, never fits", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor(); // hydrated: a click before this is lost under load
    await page.getByTestId("wte-more").click();
    await expect(page.getByTestId("wte-allergen-egg")).toBeVisible();
    await expect(page.getByTestId("wte-allergen-peanut")).toHaveCount(0); // peanut lives only in the Dietary row
    await page.getByTestId("wte-apply").click();
    await expect(page.getByTestId("wte-allergen-unknown")).toHaveCount(0);
    await page.getByTestId("wte-diet-no-peanut").click();
    await expect(page.getByTestId("wte-diet-no-peanut")).toHaveAttribute("aria-pressed", "true");
    const cards = page.getByTestId("wte-card");
    await cards.first().waitFor();
    const n = await cards.count();
    for (let i = 0; i < n; i++) {
      await expect(cards.nth(i).getByTestId("wte-allergen-unknown")).toHaveText("Peanut: unknown — confirm first");
      await expect(cards.nth(i).getByTestId("wte-reasons")).not.toContainText(/fits/i);
    }
  });

  test("KEX-10: closing a dialog with Escape returns focus to the control that opened it", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor();
    await page.getByTestId("wte-more").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("wte-filter-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("wte-filter-panel")).toHaveCount(0);
    await expect(page.getByTestId("wte-more")).toBeFocused();
    // the business report dialog behaves the same way
    await page.goto("/places/pho-hoa-pasteur/");
    await page.waitForLoadState("networkidle"); // keyboard input before hydration is lost under load
    await expect(page.getByTestId("fact-address")).toBeVisible();
    await page.getByTestId("action-report").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("report-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("report-dialog")).toHaveCount(0);
    await expect(page.getByTestId("action-report")).toBeFocused();
  });

  test("C1: each option is one coherent branch — its own price, today's hours and a Maps link", async ({ page, request }) => {
    const food = await (await request.get("/data/food.json")).json();
    const linkOf = (dish: string, rest: string) => food.links.find((x: { dishId: string; restaurantId: string }) => x.dishId === dish && x.restaurantId === rest);
    await page.goto("/what-to-eat/");
    const cards = page.getByTestId("wte-results").getByTestId("wte-card");
    await cards.first().waitFor();
    for (const card of await cards.all()) {
      const dish = (await card.getAttribute("data-dish-id"))!;
      const branch = card.getByTestId("wte-branch");
      const id = (await branch.getAttribute("data-restaurant-id"))!;
      await expect(branch.getByTestId("wte-branch-name")).toHaveAttribute("href", `/places/${id}/`);
      const link = linkOf(dish, id);
      expect(link, `${dish} @ ${id}`).toBeTruthy();
      // C4: a known fact is in the branch block; an unknown one is listed once under "Confirm first"
      const rest = food.restaurants.find((r: { id: string }) => r.id === id);
      if (link.priceVnd) {
        await expect(branch.getByTestId("wte-branch-price")).toContainText(link.priceVnd.min.toLocaleString("vi-VN"));
        await expect(card.getByTestId("wte-confirm-price")).toHaveCount(0);
      } else {
        await expect(branch.getByTestId("wte-branch-price")).toHaveCount(0);
        await expect(card.getByTestId("wte-confirm-price")).toHaveText("price here");
      }
      if (rest.openingHours) await expect(branch.getByTestId("wte-branch-hours")).not.toBeEmpty();
      else await expect(card.getByTestId("wte-confirm-hours")).toBeVisible();
      const maps = branch.getByTestId("wte-branch-maps");
      await expect(maps).toHaveAttribute("href", /^https:\/\//);
      await expect(maps).toHaveAttribute("target", "_blank");
    }
  });

  test("S6-01: Under 50k is actionable — a fitting price is marked, a range over the cap or no price is 'confirm first'; lunch hours at 12:00", async ({ page, request }) => {
    const food = await (await request.get("/data/food.json")).json();
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-card").first().waitFor();
    await page.getByTestId("wte-occasion-office-lunch").click();
    await page.getByTestId("wte-budget-u50").click();
    const cards = page.getByTestId("wte-results").getByTestId("wte-card");
    await cards.first().waitFor();
    let checked = 0;
    for (const card of await cards.all()) {
      const dish = (await card.getAttribute("data-dish-id"))!;
      const branch = card.getByTestId("wte-branch");
      const id = (await branch.getAttribute("data-restaurant-id"))!;
      const link = food.links.find((x: { dishId: string; restaurantId: string }) => x.dishId === dish && x.restaurantId === id);
      const rest = food.restaurants.find((r: { id: string }) => r.id === id);
      if (link.priceVnd && link.priceVnd.max <= 50_000) {
        await expect(branch.getByTestId("wte-branch-in-budget"), `${dish} @ ${id}`).toBeVisible();
        await expect(card.getByTestId("wte-confirm-price")).toHaveCount(0);
      } else {
        // the audit case: 38,000–78,000 ₫ under 50k must never read as within budget
        await expect(branch.getByTestId("wte-branch-in-budget"), `${dish} @ ${id}`).toHaveCount(0);
        await expect(card.getByTestId("wte-confirm-price")).toHaveText(link.priceVnd ? "price here (range goes over your budget)" : "price here");
      }
      if (rest.openingHours?.fri?.length) await expect(branch.getByTestId("wte-branch-hours")).toContainText(/(open|closed) at 12:00/);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("C2: the first screen shows actionable options — 2 on a phone, controls beside results on desktop", async ({ page, isMobile }) => {
    await page.goto("/what-to-eat/");
    const cards = page.getByTestId("wte-results").getByTestId("wte-card");
    await cards.first().waitFor();
    // D152: the filter screen is staging-only, under "Surprise me" — measure from where it starts.
    await page.getByTestId("eat-today-staging").evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY));
    if (isMobile) {
      // from the top of the filter screen: the first two options' Maps links sit above the bottom navigation
      const navTop = (await page.getByRole("navigation", { name: "Main mobile" }).boundingBox())!.y;
      for (const i of [0, 1]) {
        const maps = (await cards.nth(i).getByTestId("wte-branch-maps").boundingBox())!;
        expect(maps.y + maps.height, `card ${i + 1} Maps link above the nav`).toBeLessThanOrEqual(navTop);
      }
      // the other controls are one tap away and still work
      await page.getByTestId("wte-jump-filters").click();
      await expect(page.getByTestId("wte-occasion-office-lunch")).toBeInViewport();
    } else {
      const controls = (await page.getByTestId("wte-controls").boundingBox())!;
      const more = (await page.getByTestId("wte-controls-more").boundingBox())!;
      const results = (await page.getByTestId("wte-results-section").boundingBox())!;
      expect(results.x).toBeGreaterThan(controls.x + controls.width - 1); // results to the right
      expect(Math.abs(more.x - controls.x)).toBeLessThan(1); // both control cards in the left column
      expect(Math.abs(more.y - (controls.y + controls.height)), "the two control cards read as one (no gap)").toBeLessThan(2);
      await expect(page.getByTestId("wte-jump-filters")).toBeHidden();
    }
  });

  test("C3: distances say where they are measured from — Bến Thành by default, no GPS prompt; one shared origin", async ({ page, context }) => {
    let asked = false;
    await context.exposeFunction("__gpsAsked", () => { asked = true; });
    await context.addInitScript(() => {
      const g = navigator.geolocation;
      if (g) g.getCurrentPosition = () => { (window as unknown as { __gpsAsked: () => void }).__gpsAsked(); };
    });
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor();
    const origin = page.getByTestId("wte-origin");
    await expect(origin).toBeVisible();
    await expect(origin).toContainText("Distance from");
    await expect(page.getByTestId("wte-origin-input").locator("option:checked")).toHaveText("Bến Thành");
    // choosing another area changes the distances and is the same origin on Nearby
    const km = async () => (await page.getByTestId("wte-results").getByTestId("wte-card").first().getByTestId("wte-nearest").textContent())!;
    const before = await km();
    await page.getByTestId("wte-origin-input").selectOption("thao-dien");
    await expect.poll(km).not.toBe(before);
    await page.getByRole("link", { name: /Nearby/ }).first().click();
    await expect(page.getByTestId("nearby-origin-input").locator("option:checked")).toHaveText("Thảo Điền");
    expect(asked, "no GPS request without choosing My location").toBe(false);
  });

  test("C5: two separate doors — the Atlas leads to 'Find food near me', the lunch shortlist leads back", async ({ page, isMobile }) => {
    for (const path of ["/", "/discover/"]) {
      await page.goto(path);
      await expect(page.getByTestId("entry-near")).toContainText("Find food near me");
    }
    await page.getByTestId("entry-near").click();
    await expect(page).toHaveURL(/\/what-to-eat\/$/);
    await page.getByTestId("wte-results").getByTestId("wte-card").first().waitFor();
    await expect(page.getByTestId("entry-near")).toHaveCount(0); // not repeated on the shortlist itself
    if (isMobile) {
      await expect(page.getByTestId("entry-atlas")).toBeHidden(); // phones: the Explore tab is the way back; options keep the first screen
      await page.getByRole("navigation", { name: "Main mobile" }).getByRole("link", { name: /Explore/ }).click();
    } else {
      await expect(page.getByTestId("entry-atlas")).toContainText("Where does this dish come from?");
      await page.getByTestId("entry-atlas").click();
    }
    await expect(page).toHaveURL(/\/$/);
  });

  test("marking as eaten with skip-recent removes the dish", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const card = page.getByTestId("wte-card").first();
    const id = await card.getAttribute("data-dish-id");
    await card.getByTestId("wte-eaten").click();
    await page.getByTestId("wte-more").click();
    await page.getByTestId("wte-recent-7").click();
    await page.getByTestId("wte-apply").click();
    await expect(page.locator(`[data-testid="wte-card"][data-dish-id="${id}"]`)).toHaveCount(0);
  });

  test("results are split: places first, then dishes without listed places; counts are shown", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("wte-placed-heading")).toBeVisible();
    for (const c of await page.getByTestId("wte-results").getByTestId("wte-card").all()) await expect(c.getByTestId("wte-no-place")).toHaveCount(0);
    const unplaced = page.getByTestId("wte-unplaced");
    await expect(unplaced).toBeVisible();
    for (const c of await unplaced.getByTestId("wte-card").all()) await expect(c.getByTestId("wte-no-place")).toBeVisible();
    const n = async (id: string) => Number(await page.getByTestId(id).textContent());
    expect(await n("wte-count-placed") + await n("wte-count-unplaced")).toBe(await n("wte-count-eligible"));
    expect(await n("wte-count-places")).toBeGreaterThan(0);
  });

  test("Vietnamese", async ({ page }) => {
    await page.goto("/settings/");
    await page.getByTestId("locale-vi").click();
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("wte-find")).toContainText("Gợi ý món ăn");
    await expect(page.getByTestId("wte-card").first().getByTestId("wte-reasons")).toContainText("Hợp cho bữa trưa");
    // KEX-11: no raw English filter values or Passport labels in the Vietnamese UI
    await page.getByTestId("wte-more").click();
    await expect(page.getByTestId("wte-protein-poultry")).toHaveText("Gia cầm");
    await page.keyboard.press("Escape");
    await page.goto("/passport/");
    await expect(page.getByTestId("passport-more-stats")).toContainText("Ghi chú nếm thử");
    await expect(page.getByTestId("passport-cover")).toContainText("CHẠM ĐỂ MỞ"); // D150: the booklet
    await expect(page.getByTestId("passport-page-label")).toContainText("Bìa");
    await expect(page.locator("main")).not.toContainText(/\b(Stamps|Tasting notes|Venues visited)\b/);
  });

  test("Admin shows recommendation data completeness", async ({ page }) => {
    await page.goto("/admin/");
    await page.getByTestId("admin-section-quality").click();
    await page.getByTestId("admin-tab-recommendations").click();
    await expect(page.getByTestId("admin-recommendations")).toContainText("Allergen list complete");
    await expect(page.getByTestId("admin-presets").locator("tbody tr")).toHaveCount(18);
  });
});

test.describe("mobile navigation (PO decision: Discover inside Explore)", () => {
  test("Food: five tabs; Explore switches between Map and Discover; deep links keep working", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile bottom bar");
    await page.goto("/catalogue/");
    await expect(page.locator('[aria-label="Main mobile"] a')).toHaveText(["Explore", "Eat today", "Inspo", "Catalogue", "Nearby", "Passport"]);
    await page.getByTestId("tab-map").click();
    await expect(page.getByTestId("explore-switch")).toBeVisible();
    await expect(page.getByTestId("explore-map")).toHaveAttribute("aria-selected", "true");
    await page.getByTestId("explore-discover").click();
    await expect(page).toHaveURL(/\/discover\/$/);
    await expect(page.getByTestId("explore-discover")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("tab-map")).toHaveAttribute("aria-current", "page"); // Explore stays active on Discover
    await page.goto("/discover/"); // direct deep link
    await expect(page.getByTestId("explore-discover")).toHaveAttribute("aria-selected", "true");
  });
  test("pastel theme follows the experience", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-experience", "food");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ivory").trim().toLowerCase())).toBe("#f3f5ef");
  });
});

test.describe("live data counts", () => {
  test("catalogue shows discovery counts (no completeness fractions); Admin Overview summarises coverage", async ({ page }) => {
    await page.goto("/catalogue/");
    const coverage = page.getByTestId("catalogue-coverage").filter({ visible: true });
    await expect(coverage).toHaveText(new RegExp(`^${DISH_COUNT} dishes · \\d+ HCMC places$`));
    await expect(coverage).not.toContainText("/63");
    await expect(page.locator('[data-dish-id="bun-bo-hue"]').filter({ visible: true }).getByTestId("dish-places")).toContainText(/\d+ HCMC places/);
    await page.goto("/settings/");
    await expect(page.getByTestId("settings")).toBeVisible();
    await expect(page.getByTestId("stat-food-items")).toHaveCount(0);
    await page.goto("/admin/");
    await page.getByTestId("admin-mode-food").click(); // D115: Admin opens on All experiences
    await expect(page.getByTestId("kpi-dishes")).toContainText(String(DISH_COUNT));
    await expect(page.getByTestId("kpi-provinces")).toContainText(/\d+\/63/);
    await page.getByTestId("admin-mode-all").click();
    await expect(page.getByTestId("kpi-unique-places")).toContainText(/\d+/);
    await expect(page.getByTestId("coverage-coffee")).toContainText(/\d+\/\d+/);
    await expect(page.getByTestId("admin-coverage").getByTestId("stat-food-items")).toHaveText(String(DISH_COUNT));
    await expect(page.getByTestId("admin-coverage").getByTestId("stat-row-food")).toBeVisible();
  });
});
