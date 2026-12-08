/**
 * D199 — prepaid bookings end to end against the mock (mock-supabase.mjs emulates the 0038 rules; the real RLS +
 * functions are tested in PostgreSQL by `npm run test:db`). K's test business sample-pilates-studio (D187): its test
 * owner adds the studio's own payout account, turns on a 30% deposit and a first-visit offer; K's staff is the customer.
 * VietQR goes to the studio's account; the studio taps "Đã nhận tiền / Received". K's never holds the money.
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

/** Owner: payout account + booking requests on; `deposit` turns on a 30% deposit. Customer = K's staff (may book a sample). */
async function setup(browser: Browser, deposit: boolean) {
  const ownerEmail = unique("studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`);
  const custEmail = unique("customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);

  await owner.goto(`/partner/bookings/?id=${SAMPLE}`);
  await expect(owner.getByTestId("partner-bookings")).toBeVisible();
  // Without a payout account, deposit / full stay off
  const form = owner.getByTestId("booking-settings-form");
  await expect(form.locator('[data-testid="booking-payment"] [data-value="deposit"]')).toBeDisabled();
  await expect(form.getByTestId("booking-prepay-blocked")).toBeVisible();
  const payout = owner.getByTestId("payout-card");
  await expect(payout.getByTestId("payout-none")).toBeVisible();
  await payout.getByTestId("payout-bank").selectOption("970436");
  await payout.getByTestId("payout-account").fill("0123456789");
  await payout.getByTestId("payout-holder").fill("Nguyễn Văn A");
  await payout.getByTestId("payout-holder").blur();
  await expect(payout.getByTestId("payout-holder")).toHaveValue("NGUYEN VAN A");
  await payout.getByTestId("payout-save").click();
  await expect(owner.getByTestId("payout-card")).toHaveAttribute("data-set", "true");

  await form.locator('[data-testid="booking-mode"] [data-value="request"]').click();
  await form.getByTestId("booking-spots").fill("6");
  if (deposit) {
    await form.locator('[data-testid="booking-payment"] [data-value="deposit"]').click();
    await expect(form.getByTestId("booking-deposit-value")).toHaveValue("30");
    await expect(form.getByTestId("booking-deposit-example")).toContainText("135.000");
    await expect(form.getByTestId("booking-pay-window")).toHaveValue("30");
  }
  await form.getByTestId("booking-settings-save").click();
  await expect(form.getByTestId("booking-settings-saved")).toBeVisible();
  return { owner, customer };
}

test.beforeEach(async () => { await mock("/__reset"); });

test("deposit by VietQR to the studio: request → studio confirms → customer pays by QR → studio marks Received → confirmed (D199)", async ({ browser }) => {
  const { owner, customer } = await setup(browser, true);

  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').click();
  const sheet = customer.getByTestId("booking-sheet");
  await expect(sheet.getByTestId("booking-prepay-note")).toHaveAttribute("data-amount", "135000");
  await expect(sheet.getByTestId("booking-pay-note")).toHaveCount(0);
  await sheet.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toBeVisible();
  await customer.goto("/bookings/");
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "requested");
  await expect(customer.getByTestId("pay-panel")).toHaveCount(0); // nothing to pay before the studio says yes

  await owner.reload();
  const req = owner.getByTestId("booking-request");
  await expect(req.getByTestId("booking-request-prepay")).toContainText("135.000");
  await req.getByTestId("booking-confirm").click();
  const due = owner.getByTestId("booking-due");
  await expect(due).toHaveAttribute("data-status", "awaiting_payment");
  await expect(due.getByTestId("booking-due-amount")).toContainText("135.000");

  // Customer: QR + bank details of the studio's own account, countdown, "I've paid"
  await customer.reload();
  const card = customer.getByTestId("my-booking");
  await expect(card).toHaveAttribute("data-status", "awaiting_payment");
  const pay = card.getByTestId("pay-panel");
  await expect(pay.getByTestId("pay-qr")).toBeVisible();
  const code = await card.getAttribute("data-code");
  await expect(pay.getByTestId("pay-message")).toHaveText(code!.replace("-", ""));
  await expect(pay.getByTestId("pay-amount")).toContainText("135.000");
  await expect(pay.getByTestId("pay-bank")).toHaveText("Vietcombank");
  await expect(pay.getByTestId("pay-holder")).toHaveText("NGUYEN VAN A");
  await expect(pay.getByTestId("pay-countdown")).toContainText(/\d+:\d\d/);
  const payload = await pay.getByTestId("pay-qr").getAttribute("data-payload");
  expect(payload).toContain("0006970436"); // the studio's bank BIN
  expect(payload).toContain("0123456789"); // its own account
  expect(payload).toContain("5406135000"); // the amount
  expect(payload).toContain(code!.replace("-", "")); // the booking code as the transfer message
  await pay.getByTestId("pay-i-paid").click();
  await expect(card.getByTestId("pay-told")).toBeVisible();
  await expect(card).toHaveAttribute("data-status", "awaiting_payment"); // still the studio's call

  await owner.reload();
  await expect(owner.getByTestId("booking-due-told")).toBeVisible();
  await owner.getByTestId("booking-received").click();
  await expect(owner.getByTestId("booking-due")).toHaveCount(0);
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");

  await customer.reload();
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "confirmed");
  await expect(customer.getByTestId("my-booking-payment")).toContainText("135.000");
});

test("unpaid in time → expired; a late transfer can still be marked Received while there is room (D199)", async ({ browser }) => {
  const { owner, customer } = await setup(browser, true);
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="wed-18:00"]').click();
  await customer.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toBeVisible();
  await owner.reload();
  await owner.getByTestId("booking-confirm").click();
  await expect(owner.getByTestId("booking-due")).toBeVisible();
  const code = ((await (await mock("/__bookings")).json()) as { rows: { code: string }[] }).rows[0].code;
  await mock(`/__expire-payment?code=${code}`);

  await customer.goto("/bookings/");
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "expired");
  await expect(customer.getByTestId("my-booking-pay-expired")).toBeVisible();

  await owner.reload();
  const late = owner.getByTestId("booking-due");
  await expect(late).toHaveAttribute("data-status", "expired");
  await late.getByTestId("booking-received").click();
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");
});

test("first-visit offer: owner sets it below the published price → card on top → prepaid booking, once per customer (D199)", async ({ browser }) => {
  const { owner, customer } = await setup(browser, false);
  const ed = owner.getByTestId("first-visit-editor");
  await ed.getByTestId("first-visit-price").fill("450000");
  await expect(ed.getByTestId("first-visit-problem")).toBeVisible();  // not below the published 450.000₫
  await expect(ed.getByTestId("first-visit-save")).toBeDisabled();
  // D204: K's caps the discount at 90 % (PO) — shown in the form; 91 %+ is refused, 90 % is fine
  await expect(ed.getByTestId("first-visit-cap")).toHaveAttribute("data-cap", "90");
  await expect(ed.getByTestId("first-visit-cap")).toContainText(/tối đa giảm 90%|at most 90% off/);
  await ed.getByTestId("first-visit-price").fill("35000");
  await expect(ed.getByTestId("first-visit-problem")).toContainText(/tối đa|maximum/);
  await expect(ed.getByTestId("first-visit-save")).toBeDisabled();
  await ed.getByTestId("first-visit-price").fill("45000");
  await expect(ed.getByTestId("first-visit-preview")).toContainText("−90%");
  await ed.getByTestId("first-visit-per-week").fill("3");
  await ed.getByTestId("first-visit-save").click();
  await expect(owner.getByTestId("first-visit-editor")).toHaveAttribute("data-live", "true");

  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  const fv = customer.getByTestId("first-visit-card");
  await expect(fv).toBeVisible();
  await expect(fv.getByTestId("first-visit-price")).toContainText("45.000");
  await expect(fv.getByTestId("first-visit-price")).toContainText("450.000"); // the studio's own published price
  await expect(fv.getByTestId("first-visit-left")).toContainText("3/3");
  await fv.locator('[data-testid="pilates-slot-book"][data-slot="thu-18:00"]').click();
  const sheet = customer.getByTestId("booking-sheet");
  await expect(sheet.getByTestId("booking-fv-price")).toContainText("−90%");
  await expect(sheet.getByRole("button", { name: /^(Thêm|More)$/ })).toBeDisabled(); // one person
  await expect(sheet.getByTestId("booking-prepay-note")).toHaveAttribute("data-amount", "45000");
  await sheet.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toBeVisible();

  const row = ((await (await mock("/__bookings")).json()) as { rows: { first_visit_offer: boolean; payment_mode: string; amount_due_vnd: number }[] }).rows[0];
  expect(row).toMatchObject({ first_visit_offer: true, payment_mode: "full", amount_due_vnd: 45000 });

  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await expect(customer.getByTestId("first-visit-used")).toBeVisible();
  await customer.goto("/bookings/");
  await expect(customer.getByTestId("my-booking-first-visit")).toBeVisible();

  await owner.reload();
  await expect(owner.getByTestId("booking-request-first-visit")).toBeVisible();
});
