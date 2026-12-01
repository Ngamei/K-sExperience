/**
 * S6-04 — "My business isn't listed" (the second onboarding route), in Supabase mode against the mock (which emulates
 * migration 0026; the real functions + RLS are tested in PostgreSQL by `npm run test:db`).
 * The owner submits a business; similar listings are shown first ("Is it one of these?"); K's Admin calls back, ticks
 * the checks, links the submission to a listing → the owner's invite; accepting makes them a Verified business.
 * A declined submission shows its reason. Strangers see nothing; partners never open Admin.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (path: string) => fetch(`${MOCK}${path}`);
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
const LISTING = "com-tam-ba-ghien"; // a real listing with no owner: the "duplicate" the owner actually runs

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

async function admin(browser: Browser): Promise<Page> {
  const email = unique("admin");
  const page = await signedIn(browser, email);
  await mock(`/__role?email=${encodeURIComponent(email)}&role=admin`);
  await page.goto("/admin/#partners");
  await page.getByTestId("admin-tab-new-business").click();
  await expect(page.getByTestId("admin-partner-submissions")).toBeVisible();
  return page;
}

/** Fill the business + contact form (terms ticked). Submit stays off until everything required is valid. */
async function fillForm(page: Page, name: string) {
  await page.getByTestId("nb-business_name").fill(name);
  await page.getByTestId("nb-address").fill("84 Đặng Văn Ngữ, Phường Phú Nhuận");
  await page.getByTestId("nb-area").fill("Phú Nhuận");
  await page.getByTestId("nb-maps_link").fill("https://maps.app.goo.gl/abc123");
  await page.getByTestId("pr-full_name").fill("Trần Thị B");
  await page.getByTestId("pr-contact_phone").fill("0902 222 333");
  await page.getByTestId("pr-mst").fill("0312345678");
  await page.getByTestId("partner-terms").check();
}

test.beforeEach(async () => { await mock("/__reset"); });

test("not listed → duplicate check → Admin links the listing → owner accepts and is a Verified business", async ({ browser }) => {
  const ownerEmail = unique("newbiz");
  const owner = await signedIn(browser, ownerEmail);

  // From "Find your business": nothing found → "My business isn't listed" → the add form
  await owner.goto("/partner/join/");
  await owner.getByTestId("partner-search").fill("Tiệm chưa có xyz");
  await owner.getByTestId("partner-not-listed").click();
  await expect(owner.getByTestId("partner-not-listed-note")).toContainText("call or email you to verify");
  await owner.getByTestId("partner-add-business").click();
  await expect(owner).toHaveURL(/\/partner\/join\/\?new=1$/);
  await expect(owner.getByTestId("partner-new-business-form")).toBeVisible();

  // A name that matches a listing: "Is it one of these?" — "This is mine" leads to the claim; submit waits for an answer
  await fillForm(owner, "Cơm Tấm Ba Ghiền");
  const dup = owner.getByTestId("partner-duplicates");
  await expect(dup).toContainText("Is it one of these?");
  await expect(dup.getByTestId("partner-duplicate-mine").first()).toHaveAttribute("href", `/partner/join/?id=${LISTING}`);
  await expect(owner.getByTestId("partner-request-invite")).toBeDisabled();
  await owner.getByTestId("nb-maps_link").fill("http://not-https.example");
  await owner.getByTestId("partner-not-duplicate").check();
  await expect(owner.getByTestId("partner-request-invite")).toBeDisabled(); // Maps link must be https
  await owner.getByTestId("nb-maps_link").fill("https://maps.app.goo.gl/abc123");
  await expect(owner.getByTestId("partner-request-invite")).toHaveText("Send to K's");
  await owner.getByTestId("partner-request-invite").click();
  await expect(owner.getByTestId("partner-business-sent")).toContainText("2 working days");
  await expect(owner.getByTestId("partner-business-sent")).toContainText("Nothing is public yet");

  // The owner sees it under their requests and in Settings → Your business
  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-submission-row")).toHaveAttribute("data-status", "new");
  await expect(owner.getByTestId("partner-submission-row")).toContainText("Waiting for K's");
  await owner.goto("/settings/");
  await expect(owner.getByTestId("settings-business-notes")).toBeVisible();

  // Someone else sees nothing of it; a partner-to-be is not staff
  const stranger = await signedIn(browser, unique("stranger"));
  await stranger.goto("/partner/");
  await expect(stranger.getByTestId("partner-notifications")).toBeVisible();
  await expect(stranger.getByTestId("partner-submissions")).toHaveCount(0);
  await owner.goto("/admin/");
  await expect(owner.getByTestId("admin-locked")).toBeVisible();

  // Admin: the submission is flagged as a possible duplicate; call back, tick checks, link the listing → invite link
  const a = await admin(browser);
  await expect(a.getByTestId("admin-submission-row")).toHaveCount(1);
  await expect(a.getByTestId("admin-submission-dup-badge")).toBeVisible();
  await a.getByTestId("admin-submission-row").click();
  const detail = a.getByTestId("admin-submission-detail");
  await expect(detail).toContainText("84 Đặng Văn Ngữ");
  await expect(a.getByTestId("admin-submission-duplicates")).toContainText(LISTING);
  await expect(a.getByTestId("admin-request-contact")).toContainText("0312345678");
  await a.getByTestId("admin-check-contacted").check();
  await a.getByTestId("admin-check-own_channel").check();
  await expect.poll(async () => (await (await mock("/__partner")).json()).submissions[0].checks).toEqual(["contacted", "own_channel"]);
  await expect(a.getByTestId("admin-submission-listing")).toHaveValue(LISTING); // first possible duplicate, prefilled
  await expect(a.getByTestId("admin-submission-link")).toBeDisabled(); // a note is required
  await a.getByTestId("admin-submission-note").fill("Same shop as the listing; called the number on its sign on 2 Dec, owner confirmed this email.");
  await a.getByTestId("admin-submission-link").click();
  const inviteUrl = await a.getByTestId("admin-invite-url").inputValue();
  expect(inviteUrl).toMatch(/\/partner\/invite\/\?token=[0-9a-f]{48}$/);

  // The owner is told, accepts, and is the verified owner (publishes directly as in D99; K's Partner stays optional)
  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-submission-row")).toHaveAttribute("data-status", "listed");
  await expect(owner.locator('[data-kind="new-business-listed"]')).toBeVisible();
  await expect(owner.getByTestId("partner-ks-card")).toContainText("Verified business");
  await owner.goto(new URL(inviteUrl).pathname + new URL(inviteUrl).search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner).toHaveURL(new RegExp(`/places/${LISTING}/\\?welcome=owner$`));
  await owner.goto("/settings/");
  const branch = owner.locator(`[data-branch="${LISTING}"]`);
  await expect(branch.getByTestId("verified-business")).toHaveText("Verified business");
});

test("a declined submission shows its reason; the owner can withdraw an open one", async ({ browser }) => {
  const owner = await signedIn(browser, unique("declined"));
  for (const name of ["Quán Thử Nghiệm Một", "Quán Thử Nghiệm Hai"]) {
    await owner.goto("/partner/join/?new=1");
    await fillForm(owner, name);
    await expect(owner.getByTestId("partner-duplicates")).toHaveCount(0); // a new name: no "Is it one of these?"
    await owner.getByTestId("partner-request-invite").click();
    await expect(owner.getByTestId("partner-business-sent")).toBeVisible();
  }
  // Withdraw one
  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-submission-row")).toHaveCount(2);
  await owner.getByTestId("partner-submission-row").filter({ hasText: "Một" }).getByTestId("partner-submission-withdraw").click();
  await expect(owner.getByTestId("partner-submission-row").filter({ hasText: "Một" })).toHaveAttribute("data-status", "cancelled");

  // Admin declines the other with a reason
  const a = await admin(browser);
  await a.getByTestId("admin-submission-row").filter({ hasText: "Hai" }).click();
  await expect(a.getByTestId("admin-submission-duplicates")).toContainText("None found");
  await expect(a.getByTestId("admin-submission-decline")).toBeDisabled();
  await a.getByTestId("admin-submission-note").fill("We could not reach the shop on its own number yet.");
  await a.getByTestId("admin-submission-decline").click();
  await expect(a.getByTestId("admin-submission-row").filter({ hasText: "Hai" })).toContainText("declined");

  await owner.reload();
  const row = owner.getByTestId("partner-submission-row").filter({ hasText: "Hai" });
  await expect(row).toHaveAttribute("data-status", "declined");
  await expect(row).toContainText("We could not reach the shop");
  await expect(owner.locator('[data-kind="new-business-declined"]')).toContainText("Quán Thử Nghiệm Hai");
});
