/**
 * D189 — booking requests + pay at the studio, end to end against the mock (mock-supabase.mjs emulates the 0035 rules;
 * the real RLS + transition functions are tested in PostgreSQL by `npm run test:db`). Uses K's test business
 * sample-pilates-studio (D187): its test owner turns booking on; K's staff (who may book a sample) is the customer.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (path: string) => fetch(`${MOCK}${path}`);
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

/** Studio owner with a published class; booking switched on from the Bookings tab. Customer = K's staff. */
async function setup(browser: Browser) {
  const ownerEmail = unique("studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`);
  const custEmail = unique("customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);

  await owner.goto(`/partner/bookings/?id=${SAMPLE}`);
  await expect(owner.getByTestId("partner-bookings")).toBeVisible();
  const form = owner.getByTestId("booking-settings-form");
  await expect(form).toHaveAttribute("data-offer", "Reformer nhóm nhỏ");
  await expect(form.locator('[data-testid="booking-mode"] [data-value="instant"]')).toBeEnabled(); // Book now (D197)
  await expect(form.locator('[data-testid="booking-payment"] [data-value="deposit"]')).toBeDisabled(); // VietQR: step 2
  await form.locator('[data-testid="booking-mode"] [data-value="request"]').click();
  await form.getByTestId("booking-spots").fill("6");
  await form.getByTestId("booking-settings-save").click();
  await expect(form.getByTestId("booking-settings-saved")).toBeVisible();
  return { owner, customer };
}

async function sendRequest(customer: Page) {
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  // Packages are never bookable; the class's weekly times become buttons
  await expect(customer.getByTestId("pilates-slot-book").first()).toBeVisible();
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
  const sheet = customer.getByTestId("booking-sheet");
  await expect(sheet).toBeVisible();
  expect(await sheet.getByTestId("booking-date").count()).toBeGreaterThanOrEqual(1); // the coming Tuesdays (2 weeks)
  await expect(sheet.getByTestId("booking-date").first()).toHaveAttribute("aria-checked", "true");
  await expect(sheet.getByTestId("booking-pay-note")).toBeVisible();
  await sheet.getByTestId("booking-first").check();
  await sheet.getByTestId("booking-note").fill("Lần đầu, hơi đau lưng");
  await sheet.getByTestId("booking-share-phone").check();
  await sheet.getByTestId("booking-phone").fill("0901 234 567");
  await sheet.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toBeVisible();
  await customer.getByTestId("booking-to-mine").click();
  await expect(customer).toHaveURL(/\/bookings\/$/);
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "requested");
}

test.beforeEach(async () => { await mock("/__reset"); });

test("customer sends a request from the week grid → the studio confirms → the customer sees it confirmed (D189)", async ({ browser }) => {
  const { owner, customer } = await setup(browser);
  await sendRequest(customer);

  // Studio: in-app badge on the tab, the request with name + note + the phone the customer chose to share
  await owner.reload();
  await expect(owner.getByTestId("tab-bookings-badge")).toBeVisible();
  const req = owner.getByTestId("booking-request");
  await expect(req).toHaveCount(1);
  await expect(req).toContainText("Lần đầu, hơi đau lưng");
  await expect(req.getByTestId("booking-request-phone")).toContainText("0901 234 567");
  await req.getByTestId("booking-confirm").click();
  await expect(owner.getByTestId("booking-request")).toHaveCount(0);
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");
  await expect(owner.getByTestId("tab-bookings-badge")).toHaveCount(0);

  // Customer: confirmed, with code, pay at the studio and add-to-calendar
  await customer.reload();
  const card = customer.getByTestId("my-booking");
  await expect(card).toHaveAttribute("data-status", "confirmed");
  await expect(card.getByTestId("my-booking-code")).toHaveText(/^KS-[2-9A-HJ-NP-Z]{5}$/);
  const download = customer.waitForEvent("download");
  await card.getByTestId("my-booking-ics").click();
  expect((await download).suggestedFilename()).toMatch(/^KS-[2-9A-HJ-NP-Z]{5}\.ics$/);

  // The same time again is refused (one open booking per class time)
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
  await customer.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-error")).toBeVisible();

  // The customer cancels; the studio sees it in its recent list
  await customer.goto("/bookings/");
  await customer.getByTestId("my-booking-cancel").click();
  await customer.getByTestId("my-booking-cancel-yes").click();
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "cancelled_by_customer");
  await owner.reload();
  await expect(owner.getByTestId("booking-recent")).toHaveAttribute("data-status", "cancelled_by_customer");
});

test("the studio suggests another time → the customer accepts → confirmed at the new time (D189)", async ({ browser }) => {
  const { owner, customer } = await setup(browser);
  await sendRequest(customer);

  const before = ((await (await mock("/__bookings")).json()) as { rows: { slot_start: string }[] }).rows[0].slot_start;
  await owner.reload();
  const req = owner.getByTestId("booking-request");
  await req.getByTestId("booking-suggest").click();
  const panel = owner.getByTestId("booking-panel");
  await expect(panel.getByTestId("booking-free-time")).toHaveCount(3);
  await panel.getByTestId("booking-free-time").first().click();
  await panel.getByTestId("booking-message").fill("Lớp thứ Ba đã kín, thứ Năm còn chỗ ạ.");
  await panel.getByTestId("booking-send-suggestion").click();
  await expect(owner.getByTestId("booking-request")).toHaveCount(0);
  await expect(owner.getByTestId("booking-scheduled")).toHaveAttribute("data-status", "suggested");

  await customer.reload();
  const card = customer.getByTestId("my-booking");
  await expect(card).toHaveAttribute("data-status", "suggested");
  await expect(card.getByTestId("my-booking-suggestion")).toContainText("Lớp thứ Ba đã kín");
  await card.getByTestId("my-booking-accept").click();
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "confirmed");

  const rows = await (await mock("/__bookings")).json() as { rows: { status: string; slot_start: string; suggested_start: string | null }[] };
  expect(rows.rows[0].status).toBe("confirmed");
  expect(rows.rows[0].suggested_start).toBeNull();
  expect(rows.rows[0].slot_start).not.toBe(before); // moved to the suggested time

  await owner.reload();
  await expect(owner.getByTestId("booking-scheduled")).toHaveAttribute("data-status", "confirmed");
});

test("guests are asked to sign in before booking; a customer cannot open the studio's Bookings tab (D189)", async ({ browser, page }) => {
  const ownerEmail = unique("studio");
  await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`);
  await page.goto("/bookings/");
  await expect(page.getByTestId("my-bookings-signin")).toBeVisible();
  const stranger = await signedIn(browser, unique("stranger"));
  await stranger.goto(`/partner/bookings/?id=${SAMPLE}`);
  await expect(stranger.getByTestId("partner-bookings-denied")).toBeVisible();
});

test("D198: a class with weekly times + “Customers book on K's” publishes without an outside link; booking is on in request mode", async ({ browser }) => {
  const ownerEmail = unique("ks-studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`); // published class without a link or K's booking
  await owner.goto(`/partner/edit/?id=${SAMPLE}`);
  await expect(owner.getByTestId("pilates-offers")).toBeVisible();
  for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await owner.getByTestId(`pe-hours-${d}`).fill("07:00–20:00");
  await expect(owner.getByTestId("pe-booking_url")).toHaveValue("");
  // The existing class (no link, K's booking off by default) blocks publishing until K's booking is turned on
  const old = owner.getByTestId("pilates-offer").first();
  await expect(old.locator('[data-missing="offer_booking"]')).toBeVisible();
  await expect(owner.getByTestId("partner-publish")).toBeDisabled();
  const pack = owner.locator('[data-testid="pilates-offer"][data-kind="package"]');
  await expect(pack.locator('[data-missing="offer_booking"]')).toBeVisible(); // no class on K's yet → the package needs a link
  await old.getByTestId("pilates-offer-toggle").click();
  await expect(old.getByTestId("pilates-offer-ks-booking")).not.toBeChecked();
  await old.getByTestId("pilates-offer-ks-booking").check();
  await expect(old.getByTestId("pilates-offer-missing")).toHaveCount(0);
  await old.getByTestId("pilates-offer-toggle").click();
  // D204 package rule: with a class booked on K's, the package needs no link (sold at the studio) — it stays on the page
  await expect(pack.locator('[data-missing="offer_booking"]')).toHaveCount(0);
  // A new class has K's booking on by default; it needs weekly times for that to count
  await owner.getByTestId("pilates-add").click();
  await owner.getByTestId("pilates-add-class").click();
  const cls = owner.locator('[data-testid="pilates-offer"][data-open="true"]');
  await cls.getByTestId("pilates-offer-title").fill("Mat buổi tối");
  await cls.getByTestId("pilates-offer-format").selectOption("Nhóm nhỏ");
  await cls.getByTestId("pilates-offer-max").fill("4");
  await expect(cls.getByTestId("pilates-offer-ks-booking")).toBeChecked();
  await expect(cls.locator('[data-missing="offer_booking"]')).toBeVisible(); // no weekly times yet
  await cls.locator('[data-slot="tue-18:00"][data-testid="pilates-calendar-cell"]').click();
  await expect(cls.getByTestId("pilates-offer-missing")).toHaveCount(0);
  await expect(owner.getByTestId("partner-missing")).toHaveCount(0);
  await owner.getByTestId("partner-publish").click();
  await expect(owner).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&published=1`));
  const pub = (await (await mock("/__partner")).json()).pubs[SAMPLE].content;
  expect(pub.booking_url).toBeUndefined();
  expect(pub.offers.find((o: { kind: string }) => o.kind === "package")).toMatchObject({ title: "Gói 10 buổi" });
  expect(pub.offers.find((o: { kind: string }) => o.kind === "package").booking_url).toBeUndefined();
  expect(pub.offers.find((o: { title: string }) => o.title === "Mat buổi tối")).toMatchObject({ kind: "class", ks_booking: true, slots: ["tue-18:00"], max_people: 4 });

  // Bookings tab: both classes take requests already (spots = max people)
  await owner.goto(`/partner/bookings/?id=${SAMPLE}`);
  await owner.locator('[data-testid="booking-settings-offer"]', { hasText: "Mat buổi tối" }).click();
  const form = owner.getByTestId("booking-settings-form");
  await expect(form).toHaveAttribute("data-offer", "Mat buổi tối");
  await expect(form.locator('[data-testid="booking-mode"] [data-value="request"]')).toHaveAttribute("aria-checked", "true");
  await expect(form.getByTestId("booking-spots")).toHaveValue("4");

  // Customer (K's staff may book a sample): the class's times open K's booking sheet; no outside studio link
  const custEmail = unique("ks-customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  const row = customer.locator('[data-testid="pilates-public-offer"]', { hasText: "Mat buổi tối" });
  await expect(row.getByTestId("pilates-bookable-hint")).toBeVisible({ timeout: 15000 });
  await expect(row.locator('a[target="_blank"]')).toHaveCount(0);
  // D204: the package without a link reads "Mua tại studio / Buy at the studio"
  const packRow = customer.getByTestId("pilates-public-packages").locator('[data-testid="pilates-public-offer"]', { hasText: "Gói 10 buổi" });
  await expect(packRow.getByTestId("pilates-buy-at-studio")).toHaveText(/^(Mua tại studio|Buy at the studio)$/);
  await expect(packRow.locator('a[target="_blank"]')).toHaveCount(0);
  await row.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
  await expect(customer.getByTestId("booking-sheet")).toBeVisible();
});
