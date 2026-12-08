/**
 * D205 — "Tự xác nhận khi tiền về / Auto-confirm when money arrives" (SePay → payment-webhook) and the booking e-mail
 * opt-out, end to end against the mock (mock-supabase.mjs emulates migration 0042; the real rules — key, account,
 * code, exact amount, idempotency, service_role only — are tested in PostgreSQL by `npm run test:db`).
 * The /__sepay hook stands in for SePay calling the Edge Function with the studio's API key.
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

test.beforeEach(async () => { await mock("/__reset"); });

test("Studio turns on auto-confirm with its own SePay key; a matching transfer confirms the held booking (D205)", async ({ browser }) => {
  const ownerEmail = unique("studio");
  const owner = await signedIn(browser, ownerEmail);
  await mock(`/__seed-booking-studio?email=${encodeURIComponent(ownerEmail)}`);
  const custEmail = unique("customer");
  const customer = await signedIn(browser, custEmail);
  await mock(`/__role?email=${encodeURIComponent(custEmail)}&role=admin`);
  await owner.goto(`/partner/bookings/?id=${SAMPLE}`);
  await expect(owner.getByTestId("partner-bookings")).toBeVisible();

  // Off by default; cannot be turned on before a payout account and a key exist
  const ac = owner.getByTestId("auto-confirm-card");
  await expect(ac).toHaveAttribute("data-enabled", "false");
  await expect(ac.getByTestId("auto-confirm-url")).toHaveText("http://localhost:54321/functions/v1/payment-webhook");
  await expect(ac.getByTestId("auto-confirm-on")).toBeDisabled();
  await expect(ac.getByTestId("auto-confirm-need-payout")).toBeVisible();
  await expect(ac.getByTestId("auto-confirm-last")).toContainText("SePay has not called yet");

  const payout = owner.getByTestId("payout-card");
  await payout.getByTestId("payout-bank").selectOption("970436");
  await payout.getByTestId("payout-account").fill("0123456789");
  await payout.getByTestId("payout-holder").fill("NGUYEN VAN A");
  await payout.getByTestId("payout-save").click();
  await expect(payout).toHaveAttribute("data-set", "true");
  await expect(ac.getByTestId("auto-confirm-need-key")).toBeVisible();

  // The key is shown once (letters + digits for SePay's API Key field); afterwards only its last 4 characters
  await ac.getByTestId("auto-confirm-new-key").click();
  const key = (await ac.getByTestId("auto-confirm-key").textContent())!.trim();
  expect(key).toMatch(/^ks[0-9a-f]{40}$/);
  await ac.getByTestId("auto-confirm-on").click();
  await expect(ac).toHaveAttribute("data-enabled", "true");
  await owner.reload();
  await expect(owner.getByTestId("auto-confirm-card")).toHaveAttribute("data-enabled", "true");
  await expect(owner.getByTestId("auto-confirm-key")).toHaveCount(0);
  await expect(owner.getByTestId("auto-confirm-key-hint")).toContainText(key.slice(-4));

  // Book now with full prepayment → held
  const form = owner.getByTestId("booking-settings-form");
  await form.locator('[data-testid="booking-mode"] [data-value="instant"]').click();
  await form.getByTestId("booking-spots").fill("4");
  await form.locator('[data-testid="booking-payment"] [data-value="full"]').click();
  await form.getByTestId("booking-settings-save").click();
  await expect(form.getByTestId("booking-settings-saved")).toBeVisible();
  await customer.goto(`/partner/sample/?id=${SAMPLE}`);
  // EN reader: the owner's unit "buổi" reads "session" on the page and in the sheet (#84 follow-up)
  await expect(customer.getByTestId("pilates-public-price").first()).toContainText("/ session");
  await customer.locator('[data-testid="pilates-slot-book"][data-slot="wed-18:00"]').click();
  await expect(customer.getByTestId("booking-sheet")).toContainText("450.000₫/ session");
  await expect(customer.getByTestId("booking-sheet")).not.toContainText("buổi");
  await customer.getByTestId("booking-sheet").getByTestId("booking-send").click();
  await expect(customer.getByTestId("booking-sent")).toHaveAttribute("data-status", "held");
  const code = (await (await mock("/__bookings")).json()).rows[0].code as string;
  const msg = code.replace("-", "");

  // Wrong amount / wrong key: nothing confirmed
  expect((await (await mock(`/__sepay?key=${key}&ref=1&code=${msg}&amount=400000&account=0123456789`)).json()).outcome).toBe("amount_mismatch");
  expect((await mock(`/__sepay?key=wrong&ref=2&code=${msg}&amount=450000&account=0123456789`)).status).toBe(401);
  await owner.reload();
  await expect(owner.getByTestId("booking-due")).toHaveAttribute("data-status", "held");
  await expect(owner.getByTestId("auto-confirm-last")).toContainText("wrong amount");

  // The right transfer: confirmed without the studio tapping "Received"
  expect((await (await mock(`/__sepay?key=${key}&ref=3&code=${msg}&amount=450000&account=0123456789`)).json()).outcome).toBe("confirmed");
  await owner.reload();
  await expect(owner.getByTestId("booking-due")).toHaveCount(0);
  await expect(owner.locator('[data-testid="booking-today"], [data-testid="booking-upcoming"]').getByTestId("booking-scheduled") /* today on Wednesdays (HCMC) */).toHaveAttribute("data-status", "confirmed");
  await expect(owner.getByTestId("auto-confirm-last")).toContainText("confirmed");
  await customer.goto("/bookings/");
  await expect(customer.getByTestId("my-booking")).toHaveAttribute("data-status", "confirmed");

  // The owner can switch it off again; "Received" stays the fallback
  await owner.getByTestId("auto-confirm-off").click();
  await expect(owner.getByTestId("auto-confirm-card")).toHaveAttribute("data-enabled", "false");
});

test("Members can opt out of booking e-mails in their profile (D205)", async ({ browser }) => {
  const email = unique("member");
  const page = await signedIn(browser, email);
  await page.goto("/profile/");
  const box = page.getByTestId("profile-email-notifications");
  await expect(box).toBeChecked();   // on by default
  await box.uncheck();
  await page.getByTestId("profile-save").click();
  await expect(page.getByTestId("profile-message")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("profile-email-notifications")).not.toBeChecked();
});
