/**
 * D99 — Partner Portal end to end, in Supabase mode against the mock (mock-supabase.mjs emulates the 0020 rules; the
 * real RLS + SECURITY DEFINER functions are tested in PostgreSQL by `npm run test:db`).
 * Flow 1: claim a K's-managed listing with the D100 contact form → Admin calls back, ticks the checks, invites.
 * D101: accept lands on the view-only public page; editing is from Settings → Your business (one draft per branch) → owner accepts. Flow 2/4: edit, publish directly,
 * public page shows the owner's update separately. Admin removes the update; partner access never opens Admin.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";

const MOCK = process.env.MOCK_SUPABASE_URL ?? "http://localhost:54321";
const mock = (path: string) => fetch(`${MOCK}${path}`);
const unique = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
const PLACE = "/places/pho-hoa-pasteur/";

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

test("owner claims, Admin invites, owner publishes; the public page shows the update; Admin can remove it", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);

  // Flow 1 step 1: the claim link on a listing with no owner
  await owner.goto(PLACE);
  await expect(owner.getByTestId("profile-management")).toHaveAttribute("data-management", "platform");
  await owner.getByTestId("action-claim").click();
  await expect(owner).toHaveURL(/\/partner\/join\/\?id=pho-hoa-pasteur/);
  // Steps 7 → 11 (D100 form): name + phone required, the rest optional; partner terms; then ask for an invitation
  await expect(owner.getByTestId("pr-contact_email")).toHaveValue(ownerEmail);
  await owner.getByTestId("partner-terms").check();
  await expect(owner.getByTestId("partner-request-invite")).toBeDisabled();
  await owner.getByTestId("pr-full_name").fill("Nguyễn Văn A");
  await owner.getByTestId("pr-contact_phone").fill("0901 234 567");
  await owner.getByTestId("pr-mst").fill("12AB");
  await expect(owner.getByTestId("partner-request-invite")).toBeDisabled();
  await owner.getByTestId("pr-mst").fill("0312345678");
  await owner.getByTestId("pr-contact_email").fill("shop@example.com");
  await expect(owner.getByTestId("partner-request-email-note")).toContainText(ownerEmail);
  await owner.getByTestId("pr-call_time").fill("after 2 pm");
  await owner.getByTestId("pr-shop_link").fill("https://facebook.com/phohoapasteur");
  await owner.getByTestId("partner-request-invite").click();
  await expect(owner.getByTestId("partner-request-sent")).toBeVisible();
  await expect(owner.getByTestId("partner-request-sent")).toContainText("2 working days");
  await expect(owner.getByTestId("partner-request-sent")).not.toContainText("to your email");
  await expect(owner.getByTestId("partner-request-contact")).toContainText("0901 234 567");
  // They can add more later; the same open request is updated
  await owner.getByTestId("partner-request-edit").click();
  await owner.getByTestId("pr-licence_name").fill("Hộ kinh doanh Phở Hòa");
  await owner.getByTestId("partner-request-invite").click();
  await expect(owner.getByTestId("partner-request-sent")).toBeVisible();

  // A partner is not staff: Admin stays locked
  await owner.goto("/admin/");
  await expect(owner.getByTestId("admin-locked")).toBeVisible();

  // Admin (A8): verify the person and send the invite (A2 → A3)
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await expect(admin.getByTestId("admin-partners-requests")).toBeVisible();
  await expect(admin.getByTestId("admin-request-row")).toHaveCount(1);
  await admin.getByTestId("admin-request-row").first().click();
  const contact = admin.getByTestId("admin-request-contact");
  await expect(contact).toContainText("Nguyễn Văn A");
  await expect(contact).toContainText("0312345678");
  await expect(contact).toContainText("Hộ kinh doanh Phở Hòa");
  await expect(admin.getByTestId("admin-request-call")).toHaveAttribute("href", "tel:0901234567");
  await admin.getByTestId("admin-check-contacted").check();
  await admin.getByTestId("admin-check-own_channel").check();
  await expect.poll(async () => (await (await mock("/__partner")).json()).requests[0].checks).toEqual(["contacted", "own_channel"]);
  await admin.locator("#ar-note").fill("Called the number on the venue's own sign on 4 Dec; owner confirmed this email.");
  await admin.getByTestId("admin-request-invite").click();
  const inviteUrl = await admin.getByTestId("admin-invite-url").inputValue();
  expect(inviteUrl).toMatch(/\/partner\/invite\/\?token=[0-9a-f]{48}$/);

  // Another signed-in account cannot use the invitation
  const stranger = await signedIn(browser, unique("stranger"));
  await stranger.goto(new URL(inviteUrl).pathname + new URL(inviteUrl).search);
  await expect(stranger.getByTestId("partner-invite-wrong-email")).toBeVisible();

  // Flow 1 steps 9–10: the invited owner accepts and lands on the public page, view only (D101)
  await owner.goto(new URL(inviteUrl).pathname + new URL(inviteUrl).search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner).toHaveURL(/\/places\/pho-hoa-pasteur\/\?welcome=owner$/);
  await expect(owner.getByTestId("owner-toast")).toContainText("Settings → Your business");
  await expect(owner.getByTestId("action-claim")).toHaveCount(0);
  await expect(owner.getByTestId("partner-edit-bar")).toHaveCount(0);

  // Settings → Your business: one row per branch with its own draft status; the row opens the editor
  await owner.goto("/settings/");
  const branch = owner.locator('[data-branch="pho-hoa-pasteur"]');
  await expect(branch).toHaveAttribute("data-status", "unpublished");
  await branch.getByTestId("settings-branch").click();
  await expect(owner.getByTestId("partner-editor")).toBeVisible();
  await expect(owner.getByTestId("partner-edit-bar")).toContainText("no draft yet");
  // D106: the editor speaks the business type (restaurant → "Menu", new items default to Dish)
  await expect(owner.getByTestId("partner-business-type")).toHaveText("Vietnamese restaurant");
  await expect(owner.getByTestId("partner-offers-title")).toHaveText("Menu");
  await owner.getByTestId("pe-phone").fill("028 3829 7943");
  await owner.getByTestId("partner-add-offer").click();
  await expect(owner.getByTestId("partner-offer").getByLabel("Type")).toHaveValue("dish");
  await owner.getByTestId("partner-offer").getByPlaceholder("Name").fill("Phở bò tái");
  await owner.getByTestId("partner-offer").getByPlaceholder("Price (VND)").fill("95000");
  // D108: link the dish to K's catalogue (regional variant = its own dish) and name the shop's version
  await owner.getByTestId("partner-dish-search").fill("Phở Sài");
  await owner.getByTestId("partner-dish-hit").filter({ hasText: "Phở Sài Gòn" }).first().click();
  await expect(owner.getByTestId("partner-dish-linked")).toHaveAttribute("data-id", "pho-sai-gon");
  await owner.getByTestId("partner-dish-variant").fill("Tái");
  await expect(owner.getByTestId("partner-draft-status")).toHaveText("Unsaved changes");
  await expect(owner.getByTestId("partner-changed")).toContainText("Public phone");
  await owner.getByTestId("partner-save").click();
  await expect(owner.getByTestId("partner-draft-status")).toContainText("Draft saved");
  await owner.goto("/settings/");
  await expect(branch).toHaveAttribute("data-status", "draft");
  await expect(branch).toContainText("Draft saved");

  // Preview as customer: the draft on the real page layout, private; a guest still sees the researched page
  await branch.getByTestId("settings-branch").click();
  await expect(owner.getByTestId("pe-phone")).toHaveValue("028 3829 7943");
  await owner.getByTestId("partner-preview-customer").click();
  await expect(owner).toHaveURL(/preview=draft/);
  await expect(owner.getByTestId("owner-preview-bar")).toBeVisible();
  await expect(owner.getByTestId("fact-phone")).toContainText("028 3829 7943");
  const peek = await (await browser.newContext()).newPage();
  await peek.goto(PLACE + "?preview=draft");
  await expect(peek.getByTestId("owner-preview-bar")).toHaveCount(0);
  await expect(peek.getByTestId("profile-management")).toHaveAttribute("data-management", "platform");

  // Publish from the editor: back on the public page with a one-time "Published" note
  await owner.getByRole("link", { name: "Back to editing" }).click();
  await owner.getByTestId("partner-publish").click();
  await expect(owner).toHaveURL(/published=1/);
  await expect(owner.getByTestId("owner-toast")).toContainText("Published");
  await owner.goto("/settings/");
  await expect(branch).toHaveAttribute("data-status", "live");

  // The public page: the owner's update, labelled separately, with its own date; no claim link any more
  const guest = await (await browser.newContext()).newPage();
  await guest.goto(PLACE);
  await expect(guest.getByTestId("profile-management")).toHaveAttribute("data-management", "partner");
  await expect(guest.getByTestId("badge-contact-verified")).toBeVisible();
  await expect(guest.getByTestId("partner-offer-public")).toContainText("Phở bò tái");
  await expect(guest.getByTestId("partner-offer-public")).toContainText("95.000₫");
  await expect(guest.getByTestId("partner-offer-public")).toContainText("Phở bò tái · Tái");
  await expect(guest.getByTestId("partner-offer-catalogue")).toHaveAttribute("href", "/dishes/pho-sai-gon/");
  await expect(guest.getByTestId("fact-phone")).toContainText("028 3829 7943");
  await expect(guest.getByTestId("source-business-date")).toHaveText(/^\d{4}-\d{2}-\d{2}$/);
  await expect(guest.getByTestId("action-claim")).toHaveCount(0);

  // Flow 4 steps 15–17: Admin removes the update; the owner is told why
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-updates").click();
  await admin.getByTestId("admin-update-row").getByPlaceholder("Reason (shown to the owner)").fill("Price does not match the menu photo.");
  await admin.getByTestId("admin-remove-update").click();
  await expect(admin.getByTestId("admin-update-row")).toHaveCount(0);
  await guest.reload();
  await expect(guest.getByTestId("profile-management")).toHaveAttribute("data-management", "platform");
  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-notification").filter({ hasText: "K's removed an update" })).toContainText("Price does not match the menu photo.");
});

test("a listing that already has an owner goes to an ownership review (Flow 5), not an invitation request", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill("pho-hoa-pasteur");
  await admin.locator("#ai-email").fill(ownerEmail);
  await admin.locator("#ai-note").fill("Met the owner at the shop on 4 Dec.");
  await admin.getByTestId("admin-create-invite").click();
  const inviteUrl = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await owner.goto(inviteUrl.pathname + inviteUrl.search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner.getByTestId("partner-invite-accepted")).toBeVisible();

  const claimant = await signedIn(browser, unique("claimant"));
  await claimant.goto("/partner/join/?id=pho-hoa-pasteur");
  await expect(claimant.getByTestId("partner-dispute")).toBeVisible();
  await claimant.getByTestId("partner-evidence").fill("I have run this shop since 1968; licence and MST available.");
  await claimant.getByTestId("partner-send-dispute").click();
  await expect(claimant.getByTestId("partner-dispute-sent")).toBeVisible();

  await owner.goto("/partner/");
  await expect(owner.getByTestId("partner-notification").filter({ hasText: "Someone asked to review ownership" })).toBeVisible();

  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-disputes").click();
  await admin.getByTestId("admin-dispute-row").getByPlaceholder("Reason (shown to the claimant)").fill("The current owner holds the invitation and the licence.");
  await admin.getByTestId("admin-dispute-current-owner").click();
  await claimant.goto("/partner/");
  await expect(claimant.getByTestId("partner-notification").filter({ hasText: "current owner keeps access" })).toBeVisible();
});

test("one draft per branch: saving over another manager's newer save asks first (D101)", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill("pho-hoa-pasteur");
  await admin.locator("#ai-email").fill(ownerEmail);
  await admin.locator("#ai-note").fill("Met the owner at the shop on 4 Dec.");
  await admin.getByTestId("admin-create-invite").click();
  const inviteUrl = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await owner.goto(inviteUrl.pathname + inviteUrl.search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner).toHaveURL(/welcome=owner/);

  await owner.goto("/partner/edit/?id=pho-hoa-pasteur");
  await owner.getByTestId("pe-website").fill("https://phohoa.example.com");
  await mock("/__other-draft?est=pho-hoa-pasteur");
  await owner.getByTestId("partner-save").click();
  await expect(owner.getByTestId("partner-conflict")).toBeVisible();
  // "Load theirs" reloads the other manager's draft into the form
  await owner.getByTestId("partner-load-theirs").click();
  await expect(owner.getByTestId("pe-phone")).toHaveValue("028 0000 0000");
  await expect(owner.getByTestId("partner-conflict")).toHaveCount(0);
  await owner.getByTestId("pe-website").fill("https://phohoa.example.com");
  await mock("/__other-draft?est=pho-hoa-pasteur");
  await owner.getByTestId("partner-save").click();
  await expect(owner.getByTestId("partner-conflict")).toBeVisible();
  await owner.getByTestId("partner-overwrite").click();
  await expect(owner.getByTestId("partner-conflict")).toHaveCount(0);
  await expect(owner.getByTestId("partner-draft-status")).toContainText("Draft saved");
  const dump = await (await mock("/__partner")).json();
  expect(dump.drafts["pho-hoa-pasteur"].content.website).toBe("https://phohoa.example.com");
});

test("the owner invites a manager; the manager edits but cannot run the team; the owner removes them (D102)", async ({ browser }) => {
  const ownerEmail = unique("owner");
  const owner = await signedIn(browser, ownerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill("pho-hoa-pasteur");
  await admin.locator("#ai-email").fill(ownerEmail);
  await admin.locator("#ai-note").fill("Met the owner at the shop on 4 Dec.");
  await admin.getByTestId("admin-create-invite").click();
  const ownerInvite = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await owner.goto(ownerInvite.pathname + ownerInvite.search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner).toHaveURL(/welcome=owner/);

  // Owner: editor → Ownership → Team → invite a manager (one-time link)
  const managerEmail = unique("manager");
  await owner.goto("/partner/edit/?id=pho-hoa-pasteur");
  await expect(owner.getByTestId("partner-team-member")).toHaveCount(1);
  await owner.getByTestId("partner-team-email").fill(managerEmail);
  await owner.getByTestId("partner-team-invite-btn").click();
  const link = new URL(await owner.getByTestId("partner-team-link-url").inputValue());
  expect(link.pathname + link.search).toMatch(/^\/partner\/invite\/\?token=[0-9a-f]{48}$/);
  await owner.getByRole("button", { name: "Done" }).click();
  await expect(owner.getByTestId("partner-team-invite")).toContainText(managerEmail);

  // Manager accepts, lands on the page; can edit; sees the team but no invite, remove or transfer controls
  const manager = await signedIn(browser, managerEmail);
  await manager.goto(link.pathname + link.search);
  await manager.getByTestId("partner-terms").check();
  await manager.getByTestId("partner-accept").click();
  await expect(manager).toHaveURL(/welcome=owner/);
  await manager.goto("/partner/edit/?id=pho-hoa-pasteur");
  await expect(manager.getByTestId("partner-team-member")).toHaveCount(2);
  await expect(manager.getByTestId("partner-team-email")).toHaveCount(0);
  await expect(manager.getByTestId("partner-team-remove")).toHaveCount(0);
  await expect(manager.getByTestId("partner-transfer")).toHaveCount(0);
  await manager.getByTestId("pe-phone").fill("028 3829 7943");
  await manager.getByTestId("partner-save").click();
  await expect(manager.getByTestId("partner-draft-status")).toContainText("Draft saved");

  // Owner removes the manager (two-step); the manager loses access and is told
  await owner.reload();
  await owner.locator('[data-testid="partner-team-member"][data-role="manager"]').getByTestId("partner-team-remove").click();
  await owner.getByTestId("partner-team-remove-yes").click();
  await expect(owner.getByTestId("partner-team-member")).toHaveCount(1);
  await manager.goto("/partner/edit/?id=pho-hoa-pasteur");
  await expect(manager.getByTestId("partner-editor-denied")).toBeVisible();
  await manager.goto("/partner/");
  await expect(manager.getByTestId("partner-notification").filter({ hasText: "removed you" })).toBeVisible();
});

test("nail salon: services menu with groups, duration, price types, add-ons and how to book; page rule enforced (D107)", async ({ browser }) => {
  const ownerEmail = unique("nail-owner");
  const owner = await signedIn(browser, ownerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill("test-nail-salon");
  await admin.locator("#ai-email").fill(ownerEmail);
  await admin.locator("#ai-note").fill("Called the salon's own number.");
  await admin.getByTestId("admin-create-invite").click();
  const inv = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await owner.goto(inv.pathname + inv.search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  // D109: Nail & beauty is built, so the owner lands on the salon's public page (view only), like a restaurant
  await expect(owner).toHaveURL(/\/beauty\/nearby\/\?id=test-nail-salon&welcome=owner/);
  await owner.goto("/partner/edit/?id=test-nail-salon");
  await expect(owner.getByTestId("partner-business-type")).toHaveText("Nail salon");
  await expect(owner.getByTestId("partner-offers-title")).toHaveText("Services & portfolio");
  await expect(owner.locator('[data-missing="service_duration"]')).toBeVisible();
  await expect(owner.getByTestId("partner-publish")).toBeDisabled();

  await owner.getByTestId("partner-add-offer").click();
  const main = owner.getByTestId("partner-offer").nth(0);
  await expect(main.getByLabel("Type")).toHaveValue("service");
  await main.getByPlaceholder("Name").fill("Sơn gel tay");
  await main.getByTestId("partner-offer-group").fill("Tay");
  await main.getByTestId("partner-offer-duration").fill("45");
  await main.getByTestId("partner-offer-price-type").selectOption("from");
  await main.getByPlaceholder("Price (VND)").fill("150000");
  await owner.getByTestId("partner-add-offer").click();
  const addon = owner.getByTestId("partner-offer").nth(1);
  await addon.getByPlaceholder("Name").fill("Đính đá");
  await addon.getByTestId("partner-offer-addon").selectOption({ label: "Add-on to: Sơn gel tay" });
  await addon.getByTestId("partner-offer-price-type").selectOption("per_nail");
  await addon.getByPlaceholder("Price (VND)").fill("10000");
  await expect(owner.locator('[data-missing="service_duration"]')).toHaveCount(0);
  await expect(owner.locator('[data-missing="booking_method"]')).toBeVisible();
  await owner.getByTestId("pe-walk-in").check();
  await expect(owner.getByTestId("partner-missing")).toHaveCount(0);
  await owner.getByTestId("partner-publish").click();
  await expect(owner).toHaveURL(/\/beauty\/nearby\/\?id=test-nail-salon&published=1/);
  await expect(owner.getByTestId("partner-offer-public").first()).toContainText("Sơn gel tay", { timeout: 15000 });
  await expect(owner.getByTestId("partner-offer-price").first()).toHaveText("from 150.000₫");
  await expect(owner.getByTestId("partner-addon-public")).toContainText("Đính đá");
  await expect(owner.getByTestId("partner-how-to-book-public")).toContainText("Walk-ins welcome");
  const pub = (await (await mock("/__partner")).json()).pubs["test-nail-salon"].content;
  expect(pub.walk_in).toBe(true);
  expect(pub.offers[0]).toMatchObject({ kind: "service", title: "Sơn gel tay", group: "Tay", duration_min: 45, price_type: "from", price_vnd: 150000 });
  expect(pub.offers[1]).toMatchObject({ addon_of: "Sơn gel tay", price_type: "per_nail", price_vnd: 10000 });
});

test("signed-out visitors are asked to sign in; the partner workspace never shows partner data to guests", async ({ page }) => {
  await page.goto("/partner/");
  await expect(page.getByTestId("partner-signin")).toBeVisible();
  await expect(page.getByTestId("partner-listings")).toHaveCount(0);
  await page.goto("/partner/invite/?token=deadbeef");
  await expect(page.getByTestId("partner-signin")).toBeVisible();
});
