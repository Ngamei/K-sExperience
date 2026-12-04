/** Hôm nay ăn gì? — runs against the real bundled catalogue and HCMC venues (desktop + Pixel 7). */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { DISH_COUNT } from "./helpers";

const setPrefs = async (page: Page, diet: string[], maxSpice = 3) => {
  await page.goto("/settings/");
  await page.evaluate(([d, s]) => {
    const raw = JSON.parse(localStorage.getItem("ks-experience-user") ?? '{"state":{},"version":1}');
    raw.state.preferences = { categories: [], regions: [], maxSpice: s, diet: d, mealTime: "any" };
    localStorage.setItem("ks-experience-user", JSON.stringify(raw));
  }, [diet, maxSpice] as const);
};
// D157: every filter lives in a side sheet opened from the toolbar; "Show suggestions (n)" applies and closes it.
const openFilters = async (page: Page) => { await page.getByTestId("wte-filters-open").click(); await expect(page.getByTestId("wte-controls")).toBeVisible(); };
const apply = async (page: Page) => { await page.getByTestId("wte-apply").click(); await expect(page.getByTestId("wte-controls")).toHaveCount(0); };
const eligible = async (page: Page) => Number((await page.getByTestId("wte-apply").textContent())!.match(/\((\d+)\)/)![1]);
const results = (page: Page) => page.getByTestId("wte-results").getByTestId("wte-card");
// D158: the card shows the dish description — no reasons, cautions or "Confirm first" box.
const REMOVED_CARD_UI = ["wte-reasons", "wte-cautions", "wte-confirm-first", "wte-confirm-price", "wte-confirm-hours", "wte-confirm-location", "wte-allergen-unknown"];
const expectD158Card = async (card: Locator) => {
  await expect(card.getByTestId("wte-description")).toBeVisible();
  await expect(card.getByTestId("wte-description")).not.toBeEmpty();
  for (const id of REMOVED_CARD_UI) await expect(card.getByTestId(id)).toHaveCount(0);
};
const cardIds = async (page: Page) => { await page.getByTestId("wte-card").first().waitFor(); return page.getByTestId("wte-card").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-dish-id"))); };

test.describe("Hôm nay ăn gì?", () => {
  // The default meal follows the HCMC clock; pin it to 12:00 (lunch).
  test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date("2026-11-27T12:00:00+07:00")); });

  test("D152/D160/D162: Surprise me opens an endless carousel of savory dishes with places; arrows, keys and swipe move between them", async ({ page, isMobile }) => {
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("eat-surprise-card")).toHaveCount(0);
    await page.getByTestId("eat-surprise").click();
    const cards = page.getByTestId("eat-surprise-card");
    const all = await cards.evaluateAll((els) => els.map((e) => [e.getAttribute("data-dish-id"), e.getAttribute("data-category"), e.getAttribute("data-index")]));
    const n = all.length / 3; // D162: laid out three times so it has no end
    expect(Number.isInteger(n) && n > 5).toBe(true);
    for (const [, cat] of all) expect(cat).toBe("savory");
    const deck = all.slice(0, n).map(([id]) => id);
    expect(new Set(deck).size, "no dish twice in the deck").toBe(n);
    const active = page.locator('[data-testid="eat-surprise-card"][data-active="1"]');
    const count = page.getByTestId("eat-surprise-count");
    await expect(active).toHaveAttribute("data-index", "0");
    await expect(active.getByTestId("eat-surprise-places")).toBeVisible();
    await expect(count).toHaveText(`1 / ${n}`);
    await expect(page.getByTestId("eat-surprise-again")).toHaveCount(0); // D162: no › button on the cards
    if (!isMobile) {
      await page.getByTestId("eat-surprise-prev").click(); // no start: back from the first is the last
      await expect(count).toHaveText(`${n} / ${n}`);
      await expect(active).toHaveAttribute("data-dish-id", deck[n - 1]!);
      await page.getByTestId("eat-surprise-next").click();
      await expect(count).toHaveText(`1 / ${n}`);
      await page.getByTestId("eat-surprise-next").click();
      await expect(count).toHaveText(`2 / ${n}`);
      await page.getByTestId("eat-surprise-track").focus();
      await page.keyboard.press("ArrowRight");
      await expect(count).toHaveText(`3 / ${n}`);
    } else {
      // swipe: bring the next cards to the middle of the track
      for (const i of [1, 2]) {
        await page.getByTestId("eat-surprise-track").evaluate((el, k) => {
          const c = el.querySelector<HTMLElement>(`[data-slide="${k}"]`)!;
          el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.clientWidth) / 2 });
        }, n + i);
        await expect(count).toHaveText(`${i + 1} / ${n}`);
      }
    }
    await expect(active).toHaveAttribute("data-dish-id", deck[2]!);
    const id = (await active.getAttribute("data-dish-id"))!;
    await active.getByTestId("eat-surprise-view").click();
    await expect(page).toHaveURL(new RegExp(`/dishes/${id}/`));
  });

  test("D201: Surprise me follows the chosen filters — its deck is the savory matches of the suggestions, places within the distance, re-dealt when a filter changes", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const deck = async () => { const ids = await page.getByTestId("eat-surprise-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-dish-id")!)); return ids.slice(0, ids.length / 3); };
    await page.getByTestId("eat-surprise").click();
    const before = await deck();
    await page.getByTestId("wte-filters-open").click();
    for (const id of ["wte-occasion-office-lunch", "wte-budget-u100", "wte-km-2"]) await page.getByTestId(id).evaluate((e: HTMLElement) => e.click());
    await page.keyboard.press("Escape");
    await expect.poll(async () => (await deck()).length).toBeLessThan(before.length); // a new, smaller deck
    const after = await deck();
    expect(after.length).toBeGreaterThan(0);
    for (const t of await page.getByTestId("eat-surprise-km").allTextContents()) expect(parseFloat(t)).toBeLessThanOrEqual(2);
    const all = page.getByTestId("wte-show-all");
    if (await all.count()) await all.click();
    const results = await page.getByTestId("wte-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-dish-id")));
    for (const id of after) expect(results, `${id} is one of the filtered suggestions`).toContain(id);
    // nothing savory matches → no cards, the button is off and says why
    await page.getByTestId("wte-filters-open").click();
    await page.getByTestId("wte-diet-vegan").evaluate((e: HTMLElement) => e.click());
    await page.keyboard.press("Escape");
    if (await page.getByTestId("eat-surprise-none").count()) {
      await expect(page.getByTestId("eat-surprise-card")).toHaveCount(0);
      await expect(page.getByTestId("eat-surprise")).toBeDisabled();
    }
  });

  test("D208: filters with no data behind them say so — Takeaway, Delivery, Atmosphere", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor();
    await openFilters(page);
    for (const v of ["takeaway", "delivery"]) await expect(page.getByTestId(`wte-service-${v}`)).toContainText("not enough data yet");
    for (const v of ["any", "dine-in", "home-cooking"]) await expect(page.getByTestId(`wte-service-${v}`)).not.toContainText("not enough data");
    await expect(page.locator('[data-filter="atmosphere"]')).toContainText("Not enough data yet");
  });

  test("guest: entry from Find food near me (D154: not in the menu); D157: no page heading, three lunch suggestions, filters in a sheet; D158: cards show the description", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: /Main/ }).filter({ visible: true }).getByRole("link", { name: /Eat today|What to eat/ })).toHaveCount(0);
    await page.getByTestId("entry-near").filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/what-to-eat\/$/);
    const full = page.getByTestId("eat-today-full");
    await expect(full.getByRole("heading", { level: 1 })).toHaveCount(0); // D157: no "Hôm nay ăn gì?" heading under Surprise me
    for (const id of ["wte-find", "wte-surprise", "wte-more", "wte-jump-filters", "wte-counts"]) await expect(page.getByTestId(id)).toHaveCount(0);
    const cards = results(page);
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(3); // D157: three suggestions
    const first = cards.first();
    for (const c of await cards.all()) await expectD158Card(c);
    await expect(first.getByTestId("wte-tags")).toContainText("Lunch");
    await expect(first.getByTestId("wte-details")).toBeVisible();
    await expect(first.getByTestId("wte-nearest")).toBeVisible();
    await expect(page.getByTestId("wte-disclaimer")).toContainText("allergies");
    await expect(page.getByTestId("wte-collections").locator("button")).toHaveCount(12);
    // the meal defaults to lunch (HCMC clock); applying from the sheet brings the results into view
    await openFilters(page);
    await expect(page.getByTestId("wte-meal-lunch")).toHaveAttribute("aria-pressed", "true");
    await apply(page);
    await expect(page.getByTestId("wte-results-section")).toBeInViewport();
    // no horizontal page overflow (pill rows scroll inside the card)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("reported bug: saved Vegan + No pork → vegan suggestions, shown as saved, switchable for this meal only", async ({ page }) => {
    await setPrefs(page, ["vegan", "no-pork"]);
    await page.goto("/what-to-eat/");
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // was: zero results, no explanation
    for (const card of await page.getByTestId("wte-card").all()) await expect(card.getByTestId("wte-tags")).toContainText(/Vegan|Thuần chay/);
    await expect(page.getByTestId("wte-filter-count")).toHaveText("2"); // the saved diet counts as active filters
    await openFilters(page);
    await expect(page.getByTestId("wte-saved-vegan")).toBeVisible();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
    const veganCount = await eligible(page);
    // switch Vegan off for this meal only
    await page.getByTestId("wte-diet-vegan").click();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("wte-prefs")).toContainText("still saved in Settings");
    await expect.poll(() => eligible(page)).not.toBe(veganCount);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("ks-experience-user")!).state.preferences.diet);
    expect(stored).toEqual(["vegan", "no-pork"]); // Settings untouched
    // Reset restores saved preferences (temporary changes cleared)
    await page.getByTestId("wte-reset").click();
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => eligible(page)).toBe(veganCount);
  });

  test("zero results are explained and fixable without relaxing the diet", async ({ page }) => {
    await setPrefs(page, ["vegan"]);
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-card").first().waitFor();
    await openFilters(page);
    await page.getByTestId("wte-meal-late-night").click();
    await apply(page);
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // meal time only ranks by default
    await openFilters(page);
    await page.getByTestId("wte-strict-meal").click(); // "Only late night" → explicit hard constraint
    await expect(page.getByTestId("wte-apply")).toContainText("(0)");
    await apply(page);
    await expect(page.getByTestId("wte-empty")).toBeVisible();
    await expect(page.getByTestId("wte-blockers")).toContainText("Only this meal");
    await expect(page.getByTestId("wte-blockers")).toContainText("Vegan");
    await page.getByTestId("wte-unblock-meal").click();
    await expect(page.getByTestId("wte-card").first()).toBeVisible();
    for (const card of await page.getByTestId("wte-card").all()) await expect(card.getByTestId("wte-tags")).toContainText("Vegan");
    await openFilters(page);
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "true");
  });

  test("budget presets (D158: price facts in the branch block), custom budget validation, group total; reset clears temporary filters", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-card").first().waitFor();
    await openFilters(page);
    await page.getByTestId("wte-budget-u50").click();
    await expect(page.getByTestId("wte-budget-u50")).toHaveAttribute("aria-pressed", "true");
    await apply(page);
    await expect(page.getByTestId("wte-budget-note")).toBeVisible();
    await expect(page.getByTestId("wte-filter-count")).toHaveText("1");
    await expect(page.getByTestId("wte-card").first()).toBeVisible(); // unknown prices don't hide dishes…
    // …every option either shows a recorded price marked inside the budget, or is never marked as fitting (S6-01: fitting prices rank first)
    for (const card of await page.getByTestId("wte-card").all()) {
      await expectD158Card(card);
      const price = card.getByTestId("wte-branch-price");
      if (await card.getByTestId("wte-branch-in-budget").count()) { await expect(price).toHaveAttribute("data-fit", "fits"); continue; }
      if (await price.count()) await expect(price).not.toHaveAttribute("data-fit", "fits");
    }
    await openFilters(page);
    await page.getByTestId("wte-budget-custom").click();
    await page.getByTestId("wte-budget-input").fill("-5");
    await expect(page.getByTestId("wte-budget-note")).toHaveCount(0); // invalid input ignored
    await expect(page.getByTestId("wte-budget-per")).toHaveCount(0);
    await page.getByTestId("wte-budget-input").fill("400000");
    await page.getByTestId("wte-budget-mode").click();
    await expect(page.getByTestId("wte-budget-per")).toContainText("400.000");
    await page.getByTestId("wte-goal-protein").click();
    await page.getByTestId("wte-occasion-office-lunch").click();
    await page.getByTestId("wte-reset").click();
    for (const id of ["wte-goal-protein", "wte-occasion-office-lunch", "wte-budget-custom"]) await expect(page.getByTestId(id)).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("wte-budget-any")).toHaveAttribute("aria-pressed", "true");
    await apply(page);
    await expect(page.getByTestId("wte-filter-count")).toHaveCount(0);
  });

  test("goals change the ranking (D158: no reasons shown); special dining shows only dishes with a listed place", async ({ page }) => {
    await page.goto("/what-to-eat/");
    // D157/D163: three cards show at a time — compare the top six from "Show all"
    const top6 = async () => {
      const shown = await cardIds(page);
      await page.getByTestId("wte-show-all").click();
      await expect.poll(async () => (await cardIds(page)).length).toBeGreaterThan(3);
      const all = await cardIds(page);
      expect(all.slice(0, 3)).toEqual(shown); // the top picks come first
      await page.getByTestId("wte-show-all").click(); // "Show fewer"
      await expect.poll(() => cardIds(page)).toEqual(shown);
      return all.slice(0, 6);
    };
    const before = await top6();
    await openFilters(page);
    await page.getByTestId("wte-goal-weight").click();
    await apply(page);
    expect(await top6()).not.toEqual(before);
    await expectD158Card(page.getByTestId("wte-card").first()); // D158: no reasons list on the card any more
    await openFilters(page);
    await page.getByTestId("wte-reset").click();
    await page.getByTestId("wte-occasion-special").click();
    await apply(page);
    await expect(page.getByTestId("wte-card").first()).toBeVisible();
    await expect(page.getByTestId("wte-no-place")).toHaveCount(0);
  });

  test("D157/D163: not-today removes a suggestion; Show all lists every match with the first three on top (no in-page surprise button)", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const top = await cardIds(page);
    await expect(page.getByTestId("wte-surprise")).toHaveCount(0); // D157: "Surprise me" lives only at the top (eat-surprise)
    const first = top[0]!;
    await page.locator(`[data-testid="wte-card"][data-dish-id="${first}"]`).getByTestId("wte-not-interested").click();
    await expect(page.locator(`[data-testid="wte-card"][data-dish-id="${first}"]`)).toHaveCount(0);
    const placed = async () => { await results(page).first().waitFor(); return results(page).evaluateAll((xs) => xs.map((x) => x.getAttribute("data-dish-id"))); };
    const now = await placed();
    expect(now).not.toContain(first);
    expect(now.length).toBeLessThanOrEqual(3);
    const showAll = page.getByTestId("wte-show-all");
    await expect(showAll).toContainText(/Show all \(\d+\)/);
    const total = Number((await showAll.textContent())!.match(/\((\d+)\)/)![1]);
    await showAll.click();
    await expect(results(page)).toHaveCount(total);
    const all = await placed();
    // D202: savoury dishes first, then sweets & snacks; within each group the top picks stay on top.
    const cats = await results(page).evaluateAll((xs) => xs.map((x) => x.getAttribute("data-category")));
    const firstSweet = cats.findIndex((c) => c !== "savory");
    if (firstSweet >= 0) expect(cats.slice(firstSweet).every((c) => c !== "savory"), "no savoury dish after the sweets").toBe(true);
    const savory = all.slice(0, firstSweet < 0 ? all.length : firstSweet), sweet = firstSweet < 0 ? [] : all.slice(firstSweet);
    const nowSavory = now.filter((id) => savory.includes(id)), nowSweet = now.filter((id) => sweet.includes(id));
    expect(savory.slice(0, nowSavory.length)).toEqual(nowSavory);
    expect(sweet.slice(0, nowSweet.length)).toEqual(nowSweet);
    if (firstSweet > 0) await expect(page.getByTestId("wte-group-title")).toHaveText(["Savoury dishes", "Sweets & snacks"]);
    expect(all).not.toContain(first);
    expect(new Set(all).size).toBe(all.length);
    await expect(page.getByTestId("wte-no-place")).toHaveCount(0); // every listed match has a place
    await showAll.click(); // "Show fewer"
    await expect.poll(placed).toEqual(now);
  });

  test("advanced filters (D157: in the filter sheet, counted on the Filters button), save, find nearby", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor(); // hydrated: a click before this is lost under load
    await expect(page.getByTestId("wte-filter-count")).toHaveCount(0);
    await openFilters(page);
    await page.getByTestId("wte-exclude").fill("zzzz-nothing");
    await page.getByTestId("wte-service-dine-in").click();
    await apply(page);
    await expect(page.getByTestId("wte-filter-count")).toHaveText("2");
    const card = page.getByTestId("wte-card").first();
    await card.getByTestId("wte-save").click();
    await expect(card.getByTestId("wte-save")).toHaveAttribute("aria-pressed", "true");
    const id = await card.getAttribute("data-dish-id");
    await card.getByTestId("wte-places").click();
    await expect(page).toHaveURL(new RegExp(`/dishes/${id}/#hcmc-block`));
    await expect(page.getByTestId("hcmc-block")).toBeVisible();
  });

  test("KEX-03 (D158): one peanut control; No peanuts keeps unknown dishes listed and never marks anything as fitting", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor(); // hydrated: a click before this is lost under load
    await openFilters(page);
    await expect(page.getByTestId("wte-allergen-egg")).toBeVisible();
    await expect(page.getByTestId("wte-allergen-peanut")).toHaveCount(0); // peanut lives only in the Dietary row
    const all = await eligible(page);
    await page.getByTestId("wte-diet-no-peanut").click();
    await expect(page.getByTestId("wte-diet-no-peanut")).toHaveAttribute("aria-pressed", "true");
    // only dishes KNOWN to contain peanut drop out: most dishes (allergens unknown) stay eligible
    await expect.poll(() => eligible(page)).toBeLessThanOrEqual(all);
    expect(await eligible(page)).toBeGreaterThanOrEqual(3);
    await apply(page);
    await expect(page.getByTestId("wte-filter-count")).toHaveText("1");
    const cards = results(page);
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      await expectD158Card(card); // D158: no "Peanut: unknown — confirm first" line on the card
      await expect(card).not.toContainText(/\bfits\b|peanut[- ]free|no peanuts|safe/i); // never claims the dish fits the allergy
      await expect(card.getByTestId("wte-branch-in-budget")).toHaveCount(0);
    }
  });

  test("KEX-10: closing a dialog with Escape returns focus to the control that opened it", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor();
    await page.getByTestId("wte-filters-open").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("wte-filter-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("wte-filter-panel")).toHaveCount(0);
    await expect(page.getByTestId("wte-filters-open")).toBeFocused();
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

  test("C1 (D158): each option is one coherent branch — its own price, today's hours and a Maps link; no Confirm-first box", async ({ page, request }) => {
    const food = await (await request.get("/data/food.json")).json();
    const linkOf = (dish: string, rest: string) => food.links.find((x: { dishId: string; restaurantId: string }) => x.dishId === dish && x.restaurantId === rest);
    await page.goto("/what-to-eat/");
    const cards = results(page);
    await cards.first().waitFor();
    for (const card of await cards.all()) {
      const dish = (await card.getAttribute("data-dish-id"))!;
      const branch = card.getByTestId("wte-branch");
      const id = (await branch.getAttribute("data-restaurant-id"))!;
      await expect(branch.getByTestId("wte-branch-name")).toHaveAttribute("href", `/places/${id}/`);
      const link = linkOf(dish, id);
      expect(link, `${dish} @ ${id}`).toBeTruthy();
      // C4: a known fact is in the branch block; D158: an unknown one is simply not shown (no "Confirm first" box)
      await expectD158Card(card);
      const rest = food.restaurants.find((r: { id: string }) => r.id === id);
      if (link.priceVnd) {
        await expect(branch.getByTestId("wte-branch-price")).toContainText(link.priceVnd.min.toLocaleString("vi-VN"));
      } else {
        await expect(branch.getByTestId("wte-branch-price")).toHaveCount(0);
      }
      if (rest.openingHours) await expect(branch.getByTestId("wte-branch-hours")).not.toBeEmpty();
      else await expect(branch.getByTestId("wte-branch-hours")).toHaveCount(0);
      const maps = branch.getByTestId("wte-branch-maps");
      await expect(maps).toHaveAttribute("href", /^https:\/\//);
      await expect(maps).toHaveAttribute("target", "_blank");
    }
  });

  test("S6-01 (D158): Under 50k is actionable — a fitting price is marked, a range over the cap or no price is never marked; lunch hours at 12:00", async ({ page, request }) => {
    const food = await (await request.get("/data/food.json")).json();
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-card").first().waitFor();
    await openFilters(page);
    await page.getByTestId("wte-occasion-office-lunch").click();
    await page.getByTestId("wte-budget-u50").click();
    await apply(page);
    const cards = results(page);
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
        await expect(branch.getByTestId("wte-branch-price")).toHaveAttribute("data-fit", "fits");
      } else {
        // the audit case: 38,000–78,000 ₫ under 50k must never read as within budget
        await expect(branch.getByTestId("wte-branch-in-budget"), `${dish} @ ${id}`).toHaveCount(0);
        if (link.priceVnd) await expect(branch.getByTestId("wte-branch-price")).not.toHaveAttribute("data-fit", "fits");
        else await expect(branch.getByTestId("wte-branch-price")).toHaveCount(0);
      }
      await expectD158Card(card);
      if (rest.openingHours?.fri?.length) await expect(branch.getByTestId("wte-branch-hours")).toContainText(/(open|closed) at 12:00/);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("D157: the first screen shows the Filters button and three actionable options — 2 above the phone nav, one row on desktop; filters open in a sheet", async ({ page, isMobile }) => {
    await page.goto("/what-to-eat/");
    const cards = results(page);
    await cards.first().waitFor();
    await expect(cards).toHaveCount(3);
    await expect(page.getByTestId("wte-controls")).toHaveCount(0); // no filter column beside or above the results
    // The suggestions sit under "Surprise me" — measure from where they start.
    await page.getByTestId("eat-today-full").evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY));
    await expect(page.getByTestId("wte-filters-open")).toBeInViewport();
    if (isMobile) {
      // the first two options' Maps links sit above the bottom navigation
      const navTop = (await page.getByRole("navigation", { name: "Main mobile" }).boundingBox())!.y;
      for (const i of [0, 1]) {
        const maps = (await cards.nth(i).getByTestId("wte-branch-maps").boundingBox())!;
        expect(maps.y + maps.height, `card ${i + 1} Maps link above the nav`).toBeLessThanOrEqual(navTop);
      }
    } else {
      // three cards side by side in one row
      const boxes = await Promise.all([0, 1, 2].map(async (i) => (await cards.nth(i).boundingBox())!));
      for (const i of [1, 2]) {
        expect(Math.abs(boxes[i]!.y - boxes[0]!.y)).toBeLessThan(2);
        expect(boxes[i]!.x).toBeGreaterThan(boxes[i - 1]!.x + boxes[i - 1]!.width - 1);
      }
    }
    // every control is one tap away, in the sheet, and still works
    await openFilters(page);
    await expect(page.getByTestId("wte-occasion-office-lunch")).toBeInViewport();
    await page.getByTestId("wte-occasion-office-lunch").click();
    await expect(page.getByTestId("wte-occasion-office-lunch")).toHaveAttribute("aria-pressed", "true");
    await apply(page);
    await expect(page.getByTestId("wte-filter-count")).toHaveText("1");
  });

  test("C3/D159: Distance from lives in the filters; My location is the default when allowed and in the city; one shared origin", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 10.7769, longitude: 106.7009 }); // District 1
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor();
    await expect(page.getByTestId("wte-results-section").getByTestId("wte-origin")).toHaveCount(0); // not on the page any more
    await openFilters(page);
    const origin = page.getByTestId("wte-controls").getByTestId("wte-origin");
    await expect(origin).toContainText("Distance from");
    await expect(page.getByTestId("wte-origin-input").locator("option:checked")).toHaveText("My location");
    // choosing another area changes the distances and is the same origin on Nearby
    await apply(page);
    const km = async () => (await results(page).first().getByTestId("wte-nearest").textContent())!;
    const before = await km();
    await openFilters(page);
    await page.getByTestId("wte-origin-input").selectOption("thao-dien");
    await apply(page);
    await expect.poll(km).not.toBe(before);
    await page.getByRole("link", { name: /Nearby/ }).first().click();
    await expect(page.getByTestId("nearby-origin-input").locator("option:checked")).toHaveText("Thảo Điền");
  });

  test("D159: without location permission the starting point stays Bến Thành", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor();
    await openFilters(page);
    await expect(page.getByTestId("wte-origin-input").locator("option:checked")).toHaveText("Bến Thành");
  });

  test("C5 (D157): 'Find food near me' leads to the lunch shortlist; the main navigation leads back (no Atlas card on the page)", async ({ page, isMobile }) => {
    for (const path of ["/", "/discover/"]) {
      await page.goto(path);
      await expect(page.getByTestId("entry-near").filter({ visible: true }).first()).toContainText("Find food near me");
    }
    await page.getByTestId("entry-near").filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/what-to-eat\/$/);
    await results(page).first().waitFor();
    await expect(page.getByTestId("entry-near")).toHaveCount(0); // not repeated on the shortlist itself
    await expect(page.getByTestId("entry-atlas")).toHaveCount(0); // D157: the "Where does this dish come from?" card is gone
    if (isMobile) await page.getByRole("navigation", { name: "Main mobile" }).getByRole("link", { name: /Explore/ }).click();
    else await page.getByTestId("nav-map").click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("marking as eaten with skip-recent removes the dish", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await page.getByTestId("wte-card").first().waitFor();
    const id = await page.getByTestId("wte-card").first().getAttribute("data-dish-id");
    const card = page.locator(`[data-testid="wte-card"][data-dish-id="${id}"]`);
    await card.getByTestId("wte-eaten").click();
    await expect(page.getByTestId("wte-card").first()).not.toHaveAttribute("data-dish-id", id!); // a dish just eaten ranks lower…
    await openFilters(page);
    const before = await eligible(page);
    await page.getByTestId("wte-recent-7").click();
    await expect.poll(() => eligible(page)).toBe(before - 1); // …and skip-recent removes it from the eligible dishes
    await apply(page);
    await expect(page.locator(`[data-testid="wte-card"][data-dish-id="${id}"]`)).toHaveCount(0);
  });

  test("D157: only three suggestions, all with a listed place; no counts or unplaced section; 'Show suggestions (n)' gives the eligible count", async ({ page }) => {
    await page.goto("/what-to-eat/");
    const cards = results(page);
    await cards.first().waitFor();
    await expect(cards).toHaveCount(3);
    for (const c of await cards.all()) {
      await expect(c.getByTestId("wte-no-place")).toHaveCount(0);
      await expect(c.getByTestId("wte-branch")).toBeVisible();
    }
    for (const id of ["wte-placed-heading", "wte-unplaced", "wte-counts", "wte-count-eligible", "wte-count-placed", "wte-count-unplaced", "wte-count-places"]) await expect(page.getByTestId(id)).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Suggestions for you" })).toHaveCount(0);
    await openFilters(page);
    const all = await eligible(page);
    expect(all).toBeGreaterThanOrEqual(3);
    // a hard filter narrows the eligible count shown on the apply button
    await page.getByTestId("wte-diet-vegan").click();
    await expect.poll(() => eligible(page)).toBeLessThan(all);
    await apply(page);
    await expect(page.getByTestId("wte-filter-count")).toHaveText("1");
    expect(await cards.count()).toBeLessThanOrEqual(3);
  });

  test("D163: chosen filters show as chips under Filters; tapping one removes it", async ({ page }) => {
    await page.goto("/what-to-eat/");
    await results(page).first().waitFor();
    await openFilters(page);
    await page.getByTestId("wte-occasion-office-lunch").click();
    await page.getByTestId("wte-budget-u50").click();
    await page.getByTestId("wte-diet-vegan").click();
    await apply(page);
    await expect(page.getByTestId("wte-chip-occasion")).toHaveText(/Office lunch/);
    await expect(page.getByTestId("wte-chip-budget")).toHaveText(/Under 50k/);
    await expect(page.getByTestId("wte-chip-diet-vegan")).toHaveText(/Vegan/);
    await page.getByTestId("wte-chip-diet-vegan").click();
    await expect(page.getByTestId("wte-chip-diet-vegan")).toHaveCount(0);
    await openFilters(page);
    await expect(page.getByTestId("wte-diet-vegan")).toHaveAttribute("aria-pressed", "false");
  });

  test("Vietnamese (D158: the card description is in Vietnamese)", async ({ page, request }) => {
    const food = await (await request.get("/data/food.json")).json();
    await page.goto("/settings/");
    await page.getByTestId("locale-vi").click();
    await page.goto("/what-to-eat/");
    const first = page.getByTestId("wte-card").first();
    await expectD158Card(first);
    const id = (await first.getAttribute("data-dish-id"))!;
    await expect(first.getByTestId("wte-description")).toHaveText(food.dishes.find((d: { id: string }) => d.id === id).description.vi);
    await expect(page.getByTestId("wte-filters-open")).toHaveAccessibleName("Bộ lọc");
    // KEX-11: no raw English filter values or Passport labels in the Vietnamese UI (D157: the filters live in the sheet)
    await openFilters(page);
    await expect(page.getByTestId("wte-apply")).toContainText("Xem gợi ý");
    await expect(page.getByTestId("wte-protein-poultry")).toHaveText("Gia cầm");
    await expect(page.getByTestId("wte-controls")).not.toContainText(/\b(Lunch|Dinner|Budget|Dietary|Vegan|Custom|per person)\b/);
    await expect(page.getByTestId("wte-filter-panel")).not.toContainText(/\b(Poultry|Seafood|Exclude ingredients|Max spice|Dine in|Takeaway)\b/);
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

test.describe("mobile navigation (D153: no Discover or Catalogue in the menu)", () => {
  test("Food: four tabs (D154: no Eat today), no Map | Discover switch; Discover and Catalogue deep links keep working", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile bottom bar");
    await page.goto("/");
    expect(await page.locator('[aria-label="Main mobile"] a').evaluateAll((as) => as.map((a) => a.getAttribute("aria-label") ?? "")) /* D179: icon-only, named for screen readers */).toEqual(["Explore", "Inspo", "Nearby", "Passport"]);
    await expect(page.getByTestId("explore-switch")).toHaveCount(0);
    await page.goto("/discover/"); // direct deep link still works
    await expect(page.getByTestId("tab-map")).toHaveAttribute("aria-current", "page");
    await page.goto("/catalogue/");
    await expect(page.getByTestId("result-count").filter({ visible: true }).first()).toBeVisible();
  });
  test("pastel theme follows the experience", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-experience", "food");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ivory").trim().toLowerCase())).toBe("#f3f5ef");
  });
});

test.describe("live data counts", () => {
  test("catalogue shows discovery counts (no completeness fractions); Admin Overview summarises coverage (D180: no Coffee tile)", async ({ page }) => {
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
    await expect(page.getByTestId("coverage-bars")).toContainText(/\d+\/\d+/);
    await expect(page.getByTestId("coverage-coffee")).toHaveCount(0); // D180: Coffee retired into Food
    await expect(page.getByTestId("admin-coverage").getByTestId("stat-food-items")).toHaveText(String(DISH_COUNT));
    await expect(page.getByTestId("admin-coverage").getByTestId("stat-row-food")).toBeVisible();
  });
});
