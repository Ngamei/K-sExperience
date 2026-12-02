import { expect, test } from "@playwright/test";
import { CLOSED_VENUES, DISH_COUNT, DISHES_WITHOUT_VENUE, OPEN_VENUES, PROVINCES_WITHOUT_DISHES, dishWithoutVenueOrTerm, enableSamples, stubCommonsPhotos } from "./helpers";

test("Vietnamese localisation", async ({ page }) => {
  await page.goto("/settings/");
  await page.getByTestId("locale-vi").click();
  await page.goto("/discover/");
  await expect(page.getByTestId("tagline")).toHaveText("Khám phá Việt Nam. Trải nghiệm tại Sài Gòn.");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("header language switch shows the active language", async ({ page }) => {
  await page.goto("/discover/");
  await expect(page.getByTestId("lang-en")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("lang-en")).toHaveText("EN");
  await page.getByTestId("lang-vi").click();
  await expect(page.getByTestId("lang-vi")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("tagline")).toHaveText("Khám phá Việt Nam. Trải nghiệm tại Sài Gòn.");
  await page.getByTestId("lang-en").click();
  await expect(page.getByTestId("tagline")).toHaveText("Explore Vietnam. Experience it in Sài Gòn.");
});

test("a dish with researched venues lists at least 5, each with a Google Maps link", async ({ page }) => {
  await page.goto("/dishes/mi-quang/");
  const rows = page.getByTestId("hcmc-block").getByTestId("venue-row");
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThanOrEqual(5);
  for (const r of await rows.all()) await expect(r.getByTestId("google-maps-link")).toHaveAttribute("href", /google\.com\/maps\/search/);
});

test("every dish offers a Google Maps search for HCMC, even without listed venues", async ({ page }) => {
  const dish = dishWithoutVenueOrTerm(); // data-driven: dishes gain venues with every import
  await page.goto(`/dishes/${dish.id}/`);
  await expect(page.getByTestId("none-found")).toBeVisible();
  await expect(page.getByTestId("google-maps-search")).toHaveAttribute("href", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${dish.nameVi}, Hồ Chí Minh`)}`);
});

test("dish page: copy dish name and browse more dishes from its origin province", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/dishes/bun-bo-hue/");
  await page.getByTestId("copy-dish-name").click();
  await expect(page.getByTestId("copy-dish-name")).toHaveAttribute("aria-label", "Copied"); // D138: icon next to the title
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Bún bò Huế");
  await page.getByTestId("more-from-origin").click();
  await expect(page).toHaveURL(/\/catalogue\/$/);
  await expect(page.getByTestId("active-chip").filter({ hasText: "Thừa Thiên Huế" }).first()).toBeAttached();
  const cards = page.getByTestId("catalogue-results").getByTestId("dish-card");
  expect(await cards.count()).toBeGreaterThan(5);
});

test("home page is the culinary map; Discover moved to /discover", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("vietnam-map")).toBeVisible();
  await page.goto("/discover/");
  await expect(page.getByTestId("tagline")).toBeVisible();
  await page.getByTestId("cta-explore").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("vietnam-map")).toBeVisible();
});

test("Surprise me recommends a dish", async ({ page }) => {
  await page.goto("/discover/");
  await page.getByTestId("surprise-me").click();
  await expect(page.getByTestId("surprise-result")).toContainText(/View dish/);
});

test("Nearby opens close to the starting point, with food-photo pins", async ({ page }) => {
  await stubCommonsPhotos(page);
  await page.goto("/nearby/");
  await expect(page.getByTestId("nearby-km-1")).toHaveAttribute("aria-pressed", "true"); // Bến Thành has 5+ places within 1 km
  await expect(page.getByTestId("hcmc-map")).toHaveAttribute("data-radius-km", "1");
  for (const text of await page.getByTestId("venue-card").allInnerTexts()) expect(parseFloat(text.match(/(\d+\.\d) km/)?.[1] ?? "99")).toBeLessThanOrEqual(1);
  await expect(page.getByTestId("venue-marker-photo").first()).toBeVisible();
  await page.getByTestId("nearby-km-all").click();
  await expect(page.getByTestId("hcmc-map")).toHaveAttribute("data-radius-km", "");
});

test("Nearby: tapping a pin opens that place's card in the list, with View, Maps, Save and Share (D119)", async ({ page }) => {
  await stubCommonsPhotos(page);
  await page.goto("/nearby/");
  const marker = page.getByTestId("venue-marker").first();
  await expect(marker).toBeAttached();
  const id = await marker.getAttribute("data-id");
  await marker.evaluate((el: HTMLElement) => el.click()); // markers can sit under neighbours; click the element itself
  const card = page.locator('[data-testid="venue-card"][data-selected="1"]');
  await expect(card).toBeVisible();
  await expect(page.locator("[data-venue-id]").first()).toHaveAttribute("data-venue-id", id!); // the selected place is on top
  await expect(card.getByTestId("selected-view")).toHaveAttribute("href", `/places/${id}/`);
  await expect(card.getByTestId("selected-maps")).toHaveAttribute("href", /google\.com\/maps|maps\.app\.goo\.gl/);
  await card.getByTestId("selected-save").click();
  await expect(card.getByTestId("selected-save")).toHaveAttribute("aria-pressed", "true");
  await expect(card.getByTestId("selected-share")).toBeVisible();
  await expect(page.locator('[data-testid="venue-marker"][data-selected="1"]')).toHaveCount(1);
  // Clicking another place in the list expands it, moves it to the top and highlights its pin.
  const next = page.locator('[data-testid="venue-card"]:not([data-selected])').first();
  const nextId = await next.locator("xpath=..").getAttribute("data-venue-id");
  await expect(next.getByTestId("venue-thumb")).toBeVisible(); // list cards have a picture too
  await next.click();
  await expect(page.locator("[data-venue-id]").first()).toHaveAttribute("data-venue-id", nextId!);
  await expect(page.locator("[data-venue-id]").first().getByTestId("selected-view")).toBeVisible();
  await expect(page.locator('[data-testid="venue-marker"][data-selected="1"]')).toHaveAttribute("data-id", nextId!);
});

test("Nearby: zoomed out, overlapping pins merge into a cluster; tapping it zooms in until places separate (D176)", async ({ page }) => {
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click(); // whole city: hundreds of places
  const cluster = page.getByTestId("venue-cluster").first();
  await expect(cluster).toBeAttached();
  expect(Number(await cluster.getAttribute("data-count"))).toBeGreaterThan(1);
  await expect(cluster).toHaveAttribute("aria-label", /places — zoom in/);
  const before = await page.getByTestId("venue-cluster").count();
  const pinsBefore = await page.getByTestId("venue-marker").count();
  await cluster.evaluate((el: HTMLElement) => el.click());
  await expect.poll(async () => (await page.getByTestId("venue-marker").count()) - pinsBefore, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(await page.getByTestId("venue-cluster").count()).not.toBe(before);
});

test("Nearby: street-level places that share a point each get their own pin (D119)", async ({ page }) => {
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click();
  // Zoomed out they sit in a cluster (D176); choosing the place from the list shows its own pin and its neighbours'.
  await page.locator('[data-venue-id="diem-tam-134-144-ky-con"] [data-testid="venue-card"]').click();
  await expect(page.locator('[data-testid="venue-marker"][data-id="diem-tam-134-144-ky-con"]')).toBeAttached();
  await expect(page.locator('[data-testid="venue-marker"][data-id="diem-tam-134-144-ky-con"]')).toHaveAttribute("data-approx", "1");
  await expect(page.locator('[data-testid="venue-marker"][data-id="chi-nga-xoi-man-109-ky-con"]')).toBeAttached();
  await expect(page.getByTestId("venue-marker-group")).toHaveCount(0); // every place has its own pin
});

test("Nearby: real researched venues, samples only when enabled", async ({ page }) => {
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click(); // whole city (default is the 1–3 km around the starting point)
  const cards = page.getByTestId("venue-card");
  await expect(cards.first()).toBeVisible();
  const realCount = await cards.count();
  expect(realCount).toBeGreaterThanOrEqual(5);
  await expect(page.getByTestId("sample-badge")).toHaveCount(0);
  await expect(page.getByTestId("venue-list")).toContainText("Phở Hòa Pasteur");
  await enableSamples(page);
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click();
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBe(realCount + 8);
  expect(await page.getByTestId("sample-badge").count()).toBe(8);
});

test("dish page lists real HCMC venues with Google Maps links and a licensed photo", async ({ page }) => {
  await stubCommonsPhotos(page);
  await page.goto("/dishes/com-tam-sai-gon/");
  const photo = page.getByTestId("dish-photo").filter({ visible: true });
  await expect(photo).toBeVisible();
  await expect(photo).toContainText("Wikimedia Commons");
  await expect(photo).toContainText("CC BY-SA 4.0");
  const row = page.getByTestId("venue-row").filter({ hasText: "Cơm Tấm Ba Ghiền" });
  await expect(row).toBeVisible();
  await expect(row).toContainText("84 Đặng Văn Ngữ");
  await expect(row).toContainText("Michelin");
  await expect(row).toHaveAttribute("data-status", "source-listed"); // D123: no status chip on the card
  await expect(row).toHaveAttribute("data-last-checked", "2026-11-27"); // D125: not shown on the card
  await expect(row.getByTestId("google-maps-link")).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=C%C6%A1m%20T%E1%BA%A5m%20Ba%20Ghi%E1%BB%81n/);
  await expect(page.getByTestId("google-maps-search")).toHaveAttribute("href", /maps\/search\/\?api=1&query=C%C6%A1m%20t%E1%BA%A5m%20S%C3%A0i%20G%C3%B2n%2C%20H%E1%BB%93%20Ch%C3%AD%20Minh/);
  await row.getByRole("link", { name: "Cơm Tấm Ba Ghiền" }).click();
  await expect(page.getByTestId("place-detail")).toBeVisible();
  await expect(page.getByTestId("approx-location")).toBeVisible();
  await expect(page.getByTestId("place-sources")).toHaveCount(0); // D148: sources stay in the data, not on the page
});

test("Admin import validator rejects bad rows and accepts good ones", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByTestId("admin-section-research").click();
  await page.getByTestId("import-text").fill(JSON.stringify([
    { nameVi: "Phở bò Nam Định", nameEn: "Nam Dinh pho", category: "Món mặn", dishType: "noodle-soup", origins: "Nam Định" },
    { nameVi: "Món lạ", nameEn: "Unknown", category: "drinks", dishType: "noodle-soup", origins: "Atlantis" },
  ]));
  await page.getByTestId("import-validate").click();
  const r = page.getByTestId("import-result");
  await expect(r).toContainText("1 valid");
  await expect(r).toContainText("Unknown category");
  await expect(page.getByTestId("import-preview")).toContainText("1 matched · 0 new");
});

test.describe("Admin CMS (local mode)", () => {
  test("Overview counts what customers see: open venues, closed ones apart, an accurate catalogue note", async ({ page }) => {
    await page.goto("/admin/");
    await page.getByTestId("admin-mode-food").click(); // D115: Admin opens on All experiences
    await expect(page.getByTestId("kpi-open-venues")).toContainText(String(OPEN_VENUES));
    await expect(page.getByTestId("kpi-closed-venues")).toContainText(String(CLOSED_VENUES));
    await expect(page.getByTestId("admin-seed-notice")).toContainText(`${DISH_COUNT} dishes`);
    await expect(page.getByTestId("admin-seed-notice")).not.toContainText("will be merged in");
  });

  test("Review lists the provinces without dishes", async ({ page }) => {
    await page.goto("/admin/");
    await expect(page.getByTestId("admin-auth")).toContainText("Local mode");
    await page.getByTestId("admin-section-quality").click();
    const review = page.getByTestId("admin-review");
    expect(PROVINCES_WITHOUT_DISHES.length).toBeGreaterThan(0);
    for (const p of PROVINCES_WITHOUT_DISHES) await expect(review).toContainText(p);
    // Same count as docs/food-coverage.json: closed venues do not count (D67).
    await expect(review.getByTestId("review-dishes-without-an-hcmc-venue").getByTestId("review-count")).toHaveText(String(DISHES_WITHOUT_VENUE));
  });

  test("dish editor validates and downloads a valid record", async ({ page }) => {
    await page.goto("/admin/");
    await page.getByTestId("admin-section-catalogue").click();
    await page.getByTestId("dish-editor-select").selectOption("mi-quang");
    await expect(page.getByTestId("dish-nameVi")).toHaveValue("Mì Quảng");
    await page.getByTestId("dish-nameEn").fill("");
    await expect(page.getByTestId("form-issues")).toContainText("nameEn");
    await expect(page.getByTestId("admin-save")).toBeDisabled();
    await page.getByTestId("dish-nameEn").fill("Quảng-style turmeric noodles");
    await expect(page.getByTestId("form-issues")).toHaveCount(0);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("admin-save").click()]);
    expect(download.suggestedFilename()).toBe("dish-mi-quang.json");
  });

  test("establishment editor enforces sources and the HCMC boundary", async ({ page }) => {
    await page.goto("/admin/");
    await page.getByTestId("admin-section-business").click();
    await page.getByTestId("new-restaurant").click();
    await page.getByTestId("restaurant-name").fill("Test Quán");
    await page.getByTestId("restaurant-address").fill("1 Hàng Bông");
    await page.getByTestId("restaurant-lon").fill("105.85");
    await page.getByTestId("restaurant-lat").fill("21.03");
    const issues = page.getByTestId("form-issues");
    await expect(issues).toContainText("outside Ho Chi Minh City");
    await expect(issues).toContainText("at least one source");
    await page.getByTestId("restaurant-lon").fill("106.7");
    await page.getByTestId("restaurant-lat").fill("10.776");
    await page.getByTestId("restaurant-sources").fill("Test guide | https://example.org/guide");
    await expect(issues).toContainText("neighbourhood");
    await page.getByTestId("restaurant-neighbourhood").fill("Phường Bến Thành");
    await expect(issues).toHaveCount(0);
    // D112: an exact Google Maps place link can be pasted; anything else is refused with a hint.
    await page.getByTestId("restaurant-maps-url").fill("https://example.org/not-maps");
    await expect(issues).toContainText("Google Maps link");
    await expect(page.getByTestId("restaurant-maps-url-error")).toBeVisible(); // shown next to the field too (QA 2026-12-01)
    await page.getByTestId("restaurant-maps-url").fill("https://maps.app.goo.gl/AbCdEf123");
    await expect(issues).toHaveCount(0);
    await expect(page.getByTestId("restaurant-maps-url-error")).toHaveCount(0);
  });

  test("evidence editor only offers evidence types that can justify the chosen level", async ({ page }) => {
    await page.goto("/admin/");
    await page.getByTestId("admin-section-menus").click();
    await page.getByTestId("evidence-status").selectOption("menu-confirmed");
    const types = await page.getByTestId("evidence-type").locator("option").allTextContents();
    expect(types).toEqual(["official-menu", "delivery-listing", "menu-photo"]);
    await page.getByTestId("evidence-status").selectOption("source-listed");
    expect(await page.getByTestId("evidence-type").locator("option").allTextContents()).toEqual(["published-source"]);
  });
});

test("all primary screens render without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/discover/", "/explore/", "/catalogue/", "/dishes/pho-bo-ha-noi/", "/nearby/", "/places/sample-venue-01/", "/places/pho-hoa-pasteur/", "/saved/", "/passport/", "/settings/", "/admin/"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
});

test.describe("Nearby starts from My location when the browser allows it (D120)", () => {
  test.use({ geolocation: { longitude: 106.7009, latitude: 10.7769 }, permissions: ["geolocation"] }); // near Đồng Khởi, Q1
  test("allowed and in the city → My location", async ({ page }) => {
    await page.goto("/nearby/");
    await expect(page.getByTestId("nearby-origin-input")).toHaveValue("me");
    await expect(page.getByTestId("venue-card").first()).toBeVisible();
  });
});

test("Nearby keeps Bến Thành when location is not allowed (D120)", async ({ page }) => {
  await page.goto("/nearby/");
  await expect(page.getByTestId("venue-card").first()).toBeVisible();
  await expect(page.getByTestId("nearby-origin-input")).toHaveValue("ben-thanh");
});

test("D124: a dish page has a 'Find it elsewhere' panel under the first row — Google Maps, TikTok, Instagram, X", async ({ page }) => {
  await page.goto("/dishes/banh-chuoi-nuong/");
  const panel = page.getByTestId("search-elsewhere");
  await expect(panel).toBeVisible();
  await expect(panel.getByTestId("google-maps-search")).toHaveAttribute("href", /google\.com\/maps\/search/);
  await expect(panel.getByTestId("search-tiktok")).toHaveAttribute("href", "https://www.tiktok.com/search?q=B%C3%A1nh%20chu%E1%BB%91i%20n%C6%B0%E1%BB%9Bng%20S%C3%A0i%20G%C3%B2n");
  await expect(panel.getByTestId("search-instagram")).toHaveAttribute("href", "https://www.instagram.com/explore/tags/banhchuoinuong/");
  await expect(panel.getByTestId("search-x")).toHaveAttribute("href", /^https:\/\/x\.com\/search\?q=B%C3%A1nh/);
  await expect(page.getByTestId("copy-dish-name")).toBeVisible(); // D127: with Save / Mark as tried / Share
  // second row: above the ingredients / venues blocks
  const panelY = (await panel.boundingBox())!.y;
  expect(panelY).toBeLessThan((await page.getByTestId("hcmc-block").boundingBox())!.y);
});

test("D128: a dish whose photo cannot load keeps the same layout — large illustration beside the title, origin below", async ({ page, isMobile }) => {
  // D175: every dish has an image now, so the fallback is checked by making the photo fail to load.
  await page.route(/\/images\/dishes\/banh-chuoi-nuong\.webp/, (r) => r.fulfill({ status: 404 }));
  await page.goto("/dishes/banh-chuoi-nuong/");
  const art = page.getByTestId("dish-hero-art").filter({ visible: true });
  await expect(art).toBeVisible();
  const origin = page.getByTestId("origin-block").filter({ visible: true });
  await expect(origin).toBeVisible();
  if (!isMobile) {
    const title = (await page.getByTestId("dish-title").boundingBox())!;
    const a = (await art.boundingBox())!;
    expect(a.x).toBeGreaterThan(title.x); // beside the title card, on the right
    expect((await origin.boundingBox())!.y).toBeGreaterThan((await page.getByTestId("search-elsewhere").boundingBox())!.y); // origin below
  }
});

test("D129: ingredients, taste profile and dietary sit in one card", async ({ page }) => {
  await page.goto("/dishes/banh-xeo-nam-bo/");
  const card = page.getByTestId("dish-profile");
  await expect(card).toBeVisible();
  for (const id of ["dish-ingredients", "dish-taste", "dish-dietary"]) await expect(card.getByTestId(id)).toBeVisible();
});

test("D130/D183: Settings lists countries & cities — Ho Chi Minh City current; Bangkok and Kuala Lumpur selectable", async ({ page }) => {
  await page.goto("/settings/");
  await expect(page.getByTestId("destination-vn-hcmc")).toContainText("Ho Chi Minh City");
  await expect(page.getByTestId("destination-vn-hcmc")).toContainText("Active");
  await expect(page.getByTestId("destination-vn-hcmc")).toHaveAttribute("aria-pressed", "true");
  for (const c of ["VN", "MY", "TH"]) await expect(page.getByTestId(`flag-${c}`).locator(`svg[data-flag="${c}"]`)).toBeVisible();
  for (const id of ["my-kl", "th-bkk"]) {
    await expect(page.getByTestId(`destination-${id}`)).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId(`destination-${id}`)).toBeEnabled();
  }
  await page.getByTestId("destination-th-bkk").click();
  await expect(page.getByTestId("destination-th-bkk")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("destination-vn-hcmc")).toHaveAttribute("aria-pressed", "false");
});

test("D132: Food Map markers show the dish photo when there is one, else our illustration", async ({ page }) => {
  await stubCommonsPhotos(page);
  await page.goto("/");
  await expect(page.getByTestId("vietnam-map")).toHaveAttribute("data-ready", "1");
  await expect(page.locator('[data-testid="dish-marker"] [data-kind="photo"] img').first()).toBeAttached();
  const dishes = (await (await page.request.get("/data/food.json")).json()).dishes as { id: string; photos: unknown[] }[];
  const noPhoto = new Set(dishes.filter((d) => !d.photos.length).map((d) => d.id));
  // Markers are rebuilt on every zoom step (the map eases to its opening region), so positional handles can point at a
  // different dish between reading its id and its image: read id + image kind together, in one DOM snapshot.
  const markers = await page.locator('[data-testid="dish-marker"]').evaluateAll((els) =>
    els.map((e) => ({ id: (e as HTMLElement).dataset.dishId!, kind: e.querySelector("[data-kind]")?.getAttribute("data-kind") ?? null })));
  expect(markers.length).toBeGreaterThan(0);
  for (const { id, kind } of markers) expect(kind, id).toMatch(noPhoto.has(id) ? /^illustration$/ : /^(photo|illustration)$/);
});

test("D133: the Food Map opens on Tây Nam Bộ; All Vietnam shows every dish", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("region-tay-nam-bo").filter({ visible: true }).first()).toHaveAttribute("aria-pressed", "true");
  await page.getByTestId("region-all").filter({ visible: true }).first().click();
  await expect(page.getByTestId("region-all").filter({ visible: true }).first()).toHaveAttribute("aria-pressed", "true");
});

test("D134/D149: on the Food Map, clicking a dish in the list opens its card over the map and highlights its marker; only View dish opens the page", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop side list");
  await page.goto("/");
  await expect(page.getByTestId("vietnam-map")).toHaveAttribute("data-ready", "1");
  const card = page.getByTestId("explore-list").getByTestId("dish-card").nth(1);
  const id = (await card.getAttribute("data-dish-id"))!;
  await card.click();
  await expect(page).toHaveURL(/\/$/); // stayed on the map
  const preview = page.getByTestId("dish-preview").filter({ visible: true });
  await expect(preview).toBeVisible();
  const [m, c] = [await page.getByTestId("vietnam-map").boundingBox(), await preview.boundingBox()];
  expect(c!.x + c!.width).toBeLessThanOrEqual(m!.x + m!.width); // D149: floats over the map, not in the side list
  await expect(page.getByTestId("entry-near-bar").filter({ visible: true })).toHaveCount(0); // never covers the card
  await expect(page.locator(`[data-testid="dish-marker"][data-dish-id="${id}"]`)).toHaveAttribute("data-selected", "1", { timeout: 15000 });
  await preview.getByTestId("preview-view-dish").click();
  await expect(page).toHaveURL(new RegExp(`/dishes/${id}/`));
});

test("D171: vegetarian badges and Nearby filters — vegetarian only vs vegetarian options", async ({ page }) => {
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click();
  const cards = page.getByTestId("venue-card");
  await cards.first().waitFor();
  const all = await cards.count();
  await page.getByTestId("nearby-veg-only").click();
  await expect.poll(() => cards.count()).toBeLessThan(all);
  const only = await cards.count();
  expect(only).toBeGreaterThan(0);
  for (const c of (await cards.all()).slice(0, 8)) await expect(c.getByTestId("veg-only")).toBeVisible();
  await page.getByTestId("nearby-veg-any").click(); // vegetarian restaurants + places with vegetarian dishes
  await expect.poll(() => cards.count()).toBeGreaterThan(only);
  for (const c of (await cards.all()).slice(0, 12)) await expect(c.locator('[data-testid="veg-only"], [data-testid="veg-options"]')).toHaveCount(1);
  // a vegetarian restaurant's page says so; a mixed restaurant with a chay dish says "options"
  await page.goto("/places/pho-sol-thao-dien-37-xuan-thuy/");
  await expect(page.getByTestId("place-detail").getByTestId("veg-options")).toBeVisible();
  await page.goto("/places/pho-hoa-pasteur/");
  await expect(page.getByTestId("place-detail").locator('[data-testid^="veg-"]')).toHaveCount(0);
});
