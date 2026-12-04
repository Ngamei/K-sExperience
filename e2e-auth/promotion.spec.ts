/**
 * D190 — Promotion end to end, in Supabase mode against the mock (mock-supabase.mjs emulates the 0036 rules; balance
 * never below 0, idempotent charges, tap dedupe, weekly capacity and "samples never sponsored" are tested in
 * PostgreSQL by `npm run test:db`). Prices / bank details below are TEST VALUES only — the PO sets the real ones.
 * Owner (B3): the K's test business sample-pilates-studio — coming soon while off; Admin fills settings; VietQR top-up
 * with a unique reference; Admin credits it; campaign (per booking ★ default), pause/resume; weekly grid refuses a sample.
 * Customer (B4): a labelled ad first in Nearby, organic order unchanged, "Why am I seeing this?" + report; none when off.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (path: string, body?: unknown) => fetch(`${MOCK}${path}`, body ? { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } } : undefined);
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
const SAMPLE = "sample-pilates-studio";

async function signedIn(browser: Browser, email: string): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/signup/");
  await page.getByTestId("signup-email").fill(email);
  await page.getByTestId("signup-password").fill("correct-horse-1");
  await page.getByTestId("signup-submit").click();
  await expect(page).toHaveURL(/\/passport\/$/);
  await expect(page.getByTestId("migration-running")).toHaveCount(0);
  return page;
}

test.beforeEach(async () => { await mock("/__reset"); });

test("owner Promotion tab on the K's test business: closed until Admin sets it up, VietQR top-up credited by Admin, campaign, weekly slots", async ({ browser }) => {
  const testerEmail = unique("po-tester");
  const tester = await signedIn(browser, testerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  // Admin invites the tester to the labelled sample (D187), the tester accepts
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill(SAMPLE);
  await admin.locator("#ai-email").fill(testerEmail);
  await admin.locator("#ai-note").fill("PO test account.");
  await admin.getByTestId("admin-create-invite").click();
  const inv = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await tester.goto(inv.pathname + inv.search);
  await tester.getByTestId("partner-terms").check();
  await tester.getByTestId("partner-accept").click();
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/`));

  // Off by default: the tab explains it is coming soon; the editor and the tab link to each other
  await tester.goto(`/partner/edit/?id=${SAMPLE}`);
  await tester.getByTestId("partner-tab-promotion").click();
  await expect(tester).toHaveURL(new RegExp(`/partner/promotion/\\?id=${SAMPLE}`));
  await expect(tester.getByTestId("promo-coming-soon")).toBeVisible();
  await expect(tester.getByTestId("promo-sample-note")).toBeVisible();
  await expect(tester.getByTestId("promo-balance")).toHaveCount(0);

  // Admin → Promotion → Settings (test values)
  await admin.goto("/admin/#promotion");
  await expect(admin.getByTestId("admin-promotion-settings-form")).toBeVisible();
  await admin.getByTestId("ps-enabled").check();
  await admin.getByTestId("ps-price_per_booking").fill("50000");
  await admin.getByTestId("ps-price_per_tap").fill("2000");
  await admin.getByTestId("ps-weekly_slot_price").fill("300000");
  await admin.getByTestId("ps-default_daily_cap").fill("200000");
  await admin.getByTestId("ps-topup_amounts").fill("200000, 500000, 1000000");
  await admin.getByTestId("ps-bank_bin").fill("970436");
  await admin.getByTestId("ps-bank_account_no").fill("0123456789");
  await admin.getByTestId("ps-bank_account_name").fill("cong ty test");
  await admin.getByTestId("ps-save").click();
  await expect(admin.getByTestId("ps-msg")).toHaveAttribute("data-ok", "true");

  // Owner: balance 0, top-up chips, VietQR made locally with a unique reference
  await tester.reload();
  await expect(tester.getByTestId("promo-balance-value")).toHaveText(/^0\s?₫$/);
  await tester.getByTestId("promo-amount").nth(1).click();
  await tester.getByTestId("promo-make-qr").click();
  const qr = tester.getByTestId("promo-qr-card");
  await expect(qr).toBeVisible();
  const ref = await qr.getAttribute("data-reference");
  expect(ref).toMatch(/^KSAD [A-HJ-NP-Z2-9]{5}$/);
  const payload = await tester.getByTestId("promo-qr").getAttribute("data-payload");
  expect(payload).toContain("0006970436011001234567890208QRIBFTTA"); // K's account (BIN + number), transfer to account
  expect(payload).toContain("5406500000"); // amount 500.000
  expect(payload).toContain(`0810${ref}`); // the transfer note
  await expect(tester.getByTestId("promo-qr-ref")).toHaveText(ref!);

  // The owner cannot credit themselves; Admin checks the bank statement and credits it
  await admin.getByTestId("admin-tab-topups").click();
  const row = admin.locator(`[data-testid="admin-topup-row"][data-reference="${ref}"]`);
  await expect(row).toContainText("500.000");
  await row.getByTestId("admin-topup-credit").click();
  await expect(row).toHaveCount(0);
  await tester.reload();
  await expect(tester.getByTestId("promo-balance-value")).toHaveText(/500\.000\s?₫/);
  await expect(tester.getByTestId("promo-ledger-row").first()).toHaveAttribute("data-kind", "topup");
  await expect(tester.getByTestId("promo-qr-card")).toHaveCount(0);

  // D204 presets: "Khách mới" is picked first; the daily cap starts from the staff default; estimate from staff prices only
  await expect(tester.getByTestId("promo-presets")).toBeVisible();
  await expect(tester.getByTestId("promo-preset-new_customers")).toHaveAttribute("aria-checked", "true");
  await expect(tester.getByTestId("promo-preset-trial_list")).toHaveAttribute("data-blocked", "needs_trial"); // no trial class published
  await expect(tester.getByTestId("promo-preset-trial_list")).toBeDisabled();
  await expect(tester.getByTestId("promo-cap")).toHaveValue("200000");
  const est = tester.getByTestId("promo-preset-estimate");
  await expect(est).toHaveAttribute("data-unit", "50000");
  await expect(est).toHaveAttribute("data-per-day", "4");
  await expect(est).toHaveAttribute("data-from-balance", "10");
  await expect(tester.getByTestId("promo-preset-offer")).toContainText(/Whole studio|Cả studio/);
  await tester.getByTestId("promo-save").click();
  await expect(tester.getByTestId("promo-campaign")).toHaveAttribute("data-status", "active");
  let saved = ((await (await mock("/__promo")).json()) as { campaigns: { establishment_id: string; pay_model: string; placements: string[]; radius_km: number; daily_cap: number; offer_key: string | null }[] }).campaigns.find((c) => c.establishment_id === SAMPLE);
  expect(saved).toMatchObject({ pay_model: "per_booking", placements: ["nearby"], radius_km: 2, daily_cap: 200000, offer_key: null });
  await tester.reload();
  await expect(tester.getByTestId("promo-preset-new_customers")).toHaveAttribute("aria-checked", "true"); // recognised as its preset

  // "Tăng lượt xem": per tap, Nearby + category list
  await tester.getByTestId("promo-preset-more_views").click();
  await expect(tester.getByTestId("promo-preset-estimate")).toHaveAttribute("data-unit", "2000");
  await tester.getByTestId("promo-cap").fill("20000");
  await expect(tester.getByTestId("promo-preset-estimate")).toHaveAttribute("data-per-day", "10");
  await tester.getByTestId("promo-save").click();
  await expect(tester.getByTestId("promo-preset-more_views")).toContainText(/Current campaign|Chiến dịch hiện tại/);
  saved = ((await (await mock("/__promo")).json()) as { campaigns: NonNullable<typeof saved>[] }).campaigns.find((c) => c.establishment_id === SAMPLE);
  expect(saved).toMatchObject({ pay_model: "per_tap", placements: ["nearby", "category_list"], radius_km: 3, daily_cap: 20000, offer_key: null });

  // D204 "Gợi ý tuần này": staff weekly price, weeks the balance covers, buys the next open week (a sample is refused)
  await expect(tester.getByTestId("promo-preset-weekly_pick")).toContainText(/300\.000/);
  await tester.getByTestId("promo-preset-weekly_pick").click();
  await expect(tester.getByTestId("promo-preset-estimate")).toHaveAttribute("data-unit", "300000");
  await expect(tester.getByTestId("promo-preset-estimate")).toHaveAttribute("data-from-balance", "1");
  await expect(tester.getByTestId("promo-save")).toHaveCount(0);
  await tester.getByTestId("promo-preset-week-buy").click();
  await expect(tester.getByTestId("promo-msg")).toContainText(/never promoted|không bao giờ/);

  // "Tự chọn / Custom": the full form; pay per booking; daily cap; save → running; pause / resume
  await tester.getByTestId("promo-preset-custom").click();
  await tester.getByTestId("promo-model-per_booking").click();
  await expect(tester.getByTestId("promo-model-per_booking")).toHaveAttribute("aria-checked", "true");
  await tester.getByTestId("promo-cap").fill("150000");
  await tester.getByTestId("promo-save").click();
  await expect(tester.getByTestId("promo-campaign")).toHaveAttribute("data-status", "active");
  await tester.getByTestId("promo-pause").click();
  await expect(tester.getByTestId("promo-campaign")).toHaveAttribute("data-status", "paused");
  await tester.getByTestId("promo-resume").click();
  await expect(tester.getByTestId("promo-campaign")).toHaveAttribute("data-status", "active");
  await expect(tester.getByTestId("promo-stats")).toBeVisible();
  await expect(tester.getByTestId("promo-trust")).toBeVisible();

  // Weekly slots: 4 upcoming weeks; a sample is never promoted, so it cannot buy one
  await expect(tester.getByTestId("promo-week")).toHaveCount(4);
  await tester.getByTestId("promo-week-buy").first().click();
  await expect(tester.getByTestId("promo-msg")).toContainText(/never promoted|không bao giờ/);

  // The sample's active, funded campaign is never shown to customers
  const pub = await browser.newPage();
  await pub.goto("/sport/nearby/");
  await expect(pub.getByTestId("establishment-list")).toBeVisible();
  await expect(pub.getByTestId("sponsored-card")).toHaveCount(0);

  // Admin sees the campaign and can pause it with a reason
  await admin.getByTestId("admin-tab-campaigns").click();
  await expect(admin.locator(`[data-testid="admin-campaign-row"][data-est="${SAMPLE}"]`)).toContainText("active");
});

test("customers see one labelled ad first in Nearby; the organic list is unchanged; nothing when promotion is off", async ({ page }) => {
  await page.goto("/nearby/");
  const list = page.getByTestId("venue-list");
  await expect(list).toBeVisible();
  const organicIds = () => list.locator("li[data-venue-id]").evaluateAll((els) => els.map((e) => e.getAttribute("data-venue-id")));
  const before = await organicIds();
  expect(before.length).toBeGreaterThanOrEqual(4);
  await expect(page.getByTestId("sponsored-card")).toHaveCount(0);

  // A real, published listing with a verified owner, a balance and a Nearby campaign (test values)
  await mock("/__promo-settings", { enabled: true, price_per_booking: 50000, price_per_tap: 2000 });
  await mock(`/__promo-seed?est=${before[0]}&placements=nearby&offer=Test%20offer`);
  await page.reload();
  const ad = list.locator("li").first();
  await expect(ad).toHaveAttribute("data-sponsored", "1");
  await expect(ad.getByTestId("sponsored-label")).toHaveText(/^(Quảng cáo|Sponsored)$/);
  await expect(ad.getByTestId("sponsored-offer")).toHaveText("Test offer");
  expect(await organicIds()).toEqual(before); // inserted, not reordered — the same place still appears organically
  await expect(list.getByTestId("sponsored-card")).toHaveCount(1);

  // "Why am I seeing this?" → explanation + report (the existing customer-report form)
  await ad.getByTestId("sponsored-why").click();
  await expect(page.getByTestId("sponsored-why-sheet")).toContainText(/personal data|dữ liệu cá nhân/);
  await page.getByTestId("sponsored-report").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");

  // Off → no ad
  await mock("/__promo-settings", { enabled: false });
  await page.reload();
  await expect(list).toBeVisible();
  await expect(page.getByTestId("sponsored-card")).toHaveCount(0);
});

test("PROMO-06: the list's ads stand on the map, labelled; this week's weekly slots form a 'Gợi ý tuần này' block further down", async ({ page }) => {
  await page.goto("/nearby/");
  const list = page.getByTestId("venue-list");
  await expect(list).toBeVisible();
  await page.getByTestId("nearby-km-all").click(); // whole city: enough results for the block
  const organicIds = () => list.locator("li[data-venue-id]").evaluateAll((els) => els.map((e) => e.getAttribute("data-venue-id")));
  const before = await organicIds();
  expect(before.length).toBeGreaterThanOrEqual(12);
  await expect(page.getByTestId("weekly-picks")).toHaveCount(0);
  await expect(page.getByTestId("sponsored-marker")).toHaveCount(0);

  // Test values only: promotion on, a Nearby campaign for the first place, weekly slots this week for the next two
  await mock("/__promo-settings", { enabled: true, price_per_booking: 50000 });
  await mock(`/__promo-seed?est=${before[0]}&placements=nearby`);
  await mock(`/__promo-slot?est=${before[1]}`);
  await mock(`/__promo-slot?est=${before[2]}`);
  await page.reload();
  await page.getByTestId("nearby-km-all").click();
  await expect(list.locator(":scope > li").first()).toHaveAttribute("data-sponsored", "1");

  // The block comes after the 8th organic result (never first), holds the two weekly places, each labelled
  const block = page.getByTestId("weekly-picks");
  await expect(block).toHaveCount(1);
  await expect(page.getByTestId("weekly-picks-title")).toHaveText(/^(Gợi ý tuần này|Suggested this week)$/);
  await expect(list.locator(":scope > li").nth(9).getByTestId("weekly-picks")).toHaveCount(1);
  const weeklyIds = await block.getByTestId("sponsored-card").evaluateAll((els) => els.map((e) => e.getAttribute("data-establishment")));
  expect(weeklyIds.sort()).toEqual([before[1], before[2]].sort());
  await expect(block.getByTestId("sponsored-label")).toHaveCount(2);
  expect(await organicIds()).toEqual(before); // organic order unchanged
  await block.getByTestId("sponsored-why").first().click();
  await expect(page.getByTestId("sponsored-why-sheet")).toContainText(/weekly|theo tuần/);
  await page.keyboard.press("Escape");

  // Every ad in the list also stands on the map as a labelled callout; opening one counts a tap and opens the place
  const pins = page.getByTestId("sponsored-marker");
  await expect(pins).toHaveCount(3);
  await expect(page.getByTestId("sponsored-marker-label").first()).toHaveText(/^(Quảng cáo|Sponsored)$/);
  await page.locator(`[data-testid="sponsored-marker"][data-id="${before[1]}"]`).dispatchEvent("click");
  await expect(page).toHaveURL(new RegExp(`/places/${before[1]}/`));
  await expect.poll(async () => ((await (await mock("/__promo")).json()) as { events: { kind: string; establishment_id: string; slot_id?: string }[] }).events
    .filter((e) => e.kind === "tap" && e.establishment_id === before[1] && e.slot_id).length).toBe(1);

  // Off → no block, no pins
  await mock("/__promo-settings", { enabled: false });
  await page.goto("/nearby/");
  await page.getByTestId("nearby-km-all").click();
  await expect(list).toBeVisible();
  await expect(page.getByTestId("weekly-picks")).toHaveCount(0);
  await expect(page.getByTestId("sponsored-marker")).toHaveCount(0);
});
