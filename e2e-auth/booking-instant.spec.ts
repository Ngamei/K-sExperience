/**
 * D197 — Book now (instant booking with spot holds) end to end against the mock (mock-supabase.mjs emulates the 0039
 * rules; the real RLS + functions are tested in PostgreSQL by `npm run test:db`). K's test business sample-pilates-studio
 * (D187): its test owner switches a class to Book now; K's staff (who may book a sample) is the customer.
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

/** Owner turns Book now on (places per class = `spots`); `prepay` adds a payout account and full prepayment. */
async function setup(browser: Browser, spots: number, prepay: boolean) {
  const ownerEmail = unique("studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`);
  const custEmail = unique("customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);
  await owner.goto(`/partner/bookings/?id=${SAMPLE}`);
  await expect(owner.getByTestId("partner-bookings")).toBeVisible();
  if (prepay) {
    const payout = owner.getByTestId("payout-card");
    await payout.getByTestId("payout-bank").selectOption("970436");
    await payout.getByTestId("payout-account").fill("0123456789");
    await payout.getByTestId("payout-holder").fill("NGUYEN VAN A");
    await payout.getByTestId("payout-save").click();
    await expect(owner.getByTestId("payout-card")).toHaveAttribute("data-set", "true");
  }
  const form = owner.getByTestId("booking-settings-form");
  await form.locator('[data-testid="booking-mode"] [data-value="instant"]').click();
  await form.getByTestId("booking-spots").fill(String(spots));
  if (prepay) {
    await form.locator('[data-testid="booking-payment"] [data-value="full"]').click();
    await expect(form.getByTestId("booking-hold")).toHaveValue("15"); // default hold (needs PO confirmation)
  }
  await form.getByTestId("booking-settings-save").click();
  await expect(form.getByTestId("booking-settings-saved")).toBeVisible();
  return { owner, customer };
}

test.beforeEach(async () => { await mock("/__reset"); });

test("Book now at the studio: real places left on the page → confirmed at once, no studio answer (D197)", async ({ browser }) => {
  const { owner, customer } = await setup(browser, 1, false);
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await expect(customer.getByTestId("pilates-bookable-hint").first()).toHaveAttribute("data-mode", "instant");
  const slot = customer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]');
  await expect(slot.getByTestId("pilates-slot-left")).toHaveAttribute("data-left", "1"); // the owner's 1 place, none taken
  await slot.click();
  const sheet = customer.getByTestId("booking-sheet");
  await expect(sheet.getByTestId("booking-instant-note")).toBeVisible(); // pay at the studio · depends on availability
  await expect(sheet.getByTestId("booking-send")).toHaveAttribute("data-mode", "instant");
  await sheet.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toHaveAttribute("data-status", "confirmed");

  // The place is counted: the page now shows the time full
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await expect(customer.locator('[data-testid="pilates-slot-book"][data-slot="tue-18:00"]').getByTestId("pilates-slot-left")).toHaveAttribute("data-left", "0");

  await customer.goto("/bookings/");
  const card = customer.getByTestId("my-booking");
  await expect(card).toHaveAttribute("data-status", "confirmed");
  await expect(card.getByTestId("my-booking-not-guaranteed")).toBeVisible();

  // The studio has nothing to answer; the booking is in its upcoming list
  await owner.reload();
  await expect(owner.getByTestId("booking-request")).toHaveCount(0);
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");
});

test("Book now with prepayment: the place is held while paying by VietQR → Received → confirmed (D197)", async ({ browser }) => {
  const { owner, customer } = await setup(browser, 6, true);
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="wed-18:00"]').click();
  const sheet = customer.getByTestId("booking-sheet");
  await expect(sheet.getByTestId("booking-hold-note")).toHaveAttribute("data-amount", "450000");
  await sheet.getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toHaveAttribute("data-status", "held");
  await customer.getByTestId("booking-to-mine").click();
  const card = customer.getByTestId("my-booking");
  await expect(card).toHaveAttribute("data-status", "held");
  await expect(card.getByTestId("pay-qr")).toBeVisible();
  await expect(card.getByTestId("pay-amount")).toContainText("450.000");
  await expect(card.getByTestId("pay-countdown")).toContainText(/1[45]:\d\d/); // ~15-minute hold

  await owner.reload();
  const due = owner.getByTestId("booking-due");
  await expect(due).toHaveAttribute("data-status", "held");
  await due.getByTestId("booking-received").click();
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");

  await customer.reload();
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "confirmed");
  await expect(customer.getByTestId("my-booking-payment")).toContainText("450.000");
});
