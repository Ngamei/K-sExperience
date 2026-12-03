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

test("Pilates studio: studio facts, photos, videos, trial/class/package, week calendar and the format rule; public page 2/3 + 1/3 (D184)", async ({ browser, isMobile }) => {
  const STUDIO = "ufitu-pilates-thao-dien-3-38-quoc-huong";
  const ownerEmail = unique("pilates-owner");
  const owner = await signedIn(browser, ownerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-invitations").click();
  await admin.locator("#ai-est").fill(STUDIO);
  await admin.locator("#ai-email").fill(ownerEmail);
  await admin.locator("#ai-note").fill("Called the studio's own number.");
  await admin.getByTestId("admin-create-invite").click();
  const inv = new URL(await admin.getByTestId("admin-invite-url").inputValue());
  await owner.goto(inv.pathname + inv.search);
  await owner.getByTestId("partner-terms").check();
  await owner.getByTestId("partner-accept").click();
  await expect(owner).toHaveURL(new RegExp(`/sport/nearby/\\?id=${STUDIO}&welcome=owner`));

  await owner.goto(`/partner/edit/?id=${STUDIO}`);
  await expect(owner.getByTestId("partner-business-type")).toHaveText("Pilates studio");
  await expect(owner.getByTestId("pilates-studio")).toBeVisible();
  for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await owner.getByTestId(`pe-hours-${d}`).fill("07:00–20:00");
  await owner.getByTestId("pe-booking_url").fill("https://ufitu.example.com/book");

  // Studio facts: dropdown with presets + the owner's own value ("Khác")
  await owner.getByTestId("pilates-pick-languages-button").click();
  await owner.getByTestId("pilates-pick-languages").getByRole("option", { name: "English" }).click();
  await owner.getByTestId("pilates-pick-equipment-button").click();
  await owner.getByTestId("pilates-pick-equipment").getByRole("option", { name: "Reformer" }).click();
  await owner.getByTestId("pilates-pick-equipment-other").fill("Spine Corrector");
  await owner.getByTestId("pilates-pick-equipment-add").click();
  await expect(owner.getByTestId("pilates-pick-equipment-button")).toContainText("Spine Corrector");
  await owner.getByTestId("pe-bring").fill("Tất chống trượt");
  // Photo upload into the branch's own folder; video link
  await owner.getByTestId("pilates-photo-input").setInputFiles({ name: "room.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64") });
  await expect(owner.getByTestId("pilates-photo")).toHaveCount(1);
  await owner.getByTestId("pilates-video-url").fill("https://evil.example.com/v");
  await expect(owner.getByTestId("pilates-video-add")).toBeDisabled();
  await owner.getByTestId("pilates-video-url").fill("https://www.youtube.com/watch?v=abc123");
  await owner.getByTestId("pilates-video-title").fill("Một buổi Reformer");
  await owner.getByTestId("pilates-video-add").click();
  await expect(owner.getByTestId("pilates-video")).toHaveCount(1);

  // + Add → Trial: format, max, length, price, two weekly times on the calendar
  await owner.getByTestId("pilates-add").click();
  await owner.getByTestId("pilates-add-trial").click();
  const trial = owner.getByTestId("pilates-offer").first();
  await expect(trial).toHaveAttribute("data-kind", "trial");
  await trial.getByTestId("pilates-offer-title").fill("Buổi tập thử · Reformer");
  await expect(trial.locator('[data-missing="offer_format"]')).toBeVisible();
  await expect(owner.getByTestId("partner-publish")).toBeDisabled();
  await trial.getByTestId("pilates-offer-format").selectOption("Nhóm nhỏ");
  await trial.getByTestId("pilates-offer-max").fill("6");
  await trial.getByTestId("pilates-offer-price").fill("350000");
  await trial.locator('[data-slot="tue-18:00"][data-testid="pilates-calendar-cell"]').click();
  await trial.locator('[data-slot="sat-09:00"][data-testid="pilates-calendar-cell"]').click();
  await trial.locator('[data-slot="thu-10:00"][data-testid="pilates-calendar-cell"]').click();
  await trial.locator('[data-slot="thu-10:00"][data-testid="pilates-calendar-slot"]').click(); // tap again: removed
  await expect(trial.getByTestId("pilates-calendar-slot")).toHaveCount(2);
  await expect(trial.getByTestId("pilates-offer-schedule")).toHaveText("T3 18:00 · T7 09:00");
  await expect(trial.getByTestId("pilates-offer-missing")).toHaveCount(0);

  // A class without a format blocks publishing until one is chosen; by appointment counts as its time
  await owner.getByTestId("pilates-add").click();
  await owner.getByTestId("pilates-add-class").click();
  const cls = owner.getByTestId("pilates-offer").nth(1);
  await cls.getByTestId("pilates-offer-title").fill("Reformer 1 kèm 1");
  await cls.getByTestId("pilates-offer-appointment").check();
  await expect(cls.locator('[data-missing="offer_format"]')).toBeVisible();
  await expect(owner.locator('[data-missing="offer_format"]').first()).toBeVisible();
  await cls.getByTestId("pilates-offer-format").selectOption("1 kèm 1");
  await cls.getByTestId("pilates-offer-price").fill("900000");
  // Package: no schedule needed; price per session shown
  await owner.getByTestId("pilates-add").click();
  await owner.getByTestId("pilates-add-package").click();
  const pack = owner.getByTestId("pilates-offer").nth(2);
  await pack.getByTestId("pilates-offer-title").fill("Gói 10 buổi Reformer");
  await pack.getByTestId("pilates-package-price").fill("4000000");
  await expect(pack.getByTestId("pilates-package-per-session")).toHaveText("≈ 400.000₫ / session");
  await expect(owner.getByTestId("partner-missing")).toHaveCount(0);

  await owner.getByTestId("partner-publish").click();
  await expect(owner).toHaveURL(new RegExp(`/sport/nearby/\\?id=${STUDIO}&published=1`));
  const pub = (await (await mock("/__partner")).json()).pubs[STUDIO].content;
  expect(pub.studio).toMatchObject({ languages: ["English"], equipment: ["Reformer", "Spine Corrector"], bring: "Tất chống trượt" });
  expect(pub.photos).toHaveLength(1);
  expect(pub.photos[0].startsWith(`${STUDIO}/`)).toBe(true);
  expect(pub.videos).toEqual([{ url: "https://www.youtube.com/watch?v=abc123", title: "Một buổi Reformer" }]);
  expect(pub.offers[0]).toMatchObject({ kind: "trial", format: "Nhóm nhỏ", max_people: 6, duration_min: 50, price_vnd: 350000, slots: ["tue-18:00", "sat-09:00"] });
  expect(pub.offers[1]).toMatchObject({ kind: "class", format: "1 kèm 1", by_appointment: true });
  expect(pub.offers[2]).toMatchObject({ kind: "package", sessions: 10, valid_months: 3, price_vnd: 4000000 });

  // Public page: trial highlighted on top of "Classes & packages", studio facts + videos & photos beside it
  await expect(owner.getByTestId("pilates-public-trial")).toContainText("Buổi tập thử · Reformer", { timeout: 15000 });
  await expect(owner.getByTestId("pilates-public-trial").getByTestId("pilates-public-week")).toContainText("18:00");
  await expect(owner.getByTestId("pilates-public-offer").first()).toContainText("Reformer 1 kèm 1");
  await expect(owner.getByTestId("pilates-public-packages")).toContainText("≈ 400.000₫ / session");
  await expect(owner.getByTestId("pilates-fact-equipment")).toContainText("Spine Corrector");
  await expect(owner.getByTestId("pilates-fact-audience")).toHaveAttribute("data-known", "false");
  await expect(owner.getByTestId("pilates-public-video")).toHaveAttribute("href", "https://www.youtube.com/watch?v=abc123");
  await expect(owner.getByTestId("hero-partner-photo")).toBeVisible();
  if (!isMobile) {
    const left = await owner.getByTestId("pilates-public-classes").boundingBox();
    const right = await owner.getByTestId("pilates-public-studio").boundingBox();
    expect(right!.x).toBeGreaterThan(left!.x + left!.width - 1); // 2/3 left, 1/3 right
  }
});

test("K's test business (D187): Admin invites to a labelled sample, the tester edits and publishes, and sees it on the private sample page", async ({ browser }) => {
  const SAMPLE = "sample-pilates-studio";
  const testerEmail = unique("po-tester");
  const tester = await signedIn(browser, testerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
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
  // A test business has no customer page: the tester lands on its private, clearly labelled sample page
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&welcome=owner`));
  await expect(tester.getByTestId("sample-warning")).toBeVisible();
  await expect(tester.getByRole("heading", { level: 1 })).toContainText("[SAMPLE]");

  await tester.goto(`/partner/edit/?id=${SAMPLE}`);
  await expect(tester.getByTestId("partner-business-type")).toHaveText("Pilates studio");
  for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await tester.getByTestId(`pe-hours-${d}`).fill("07:00–20:00");
  await tester.getByTestId("pe-booking_url").fill("https://studio.example.com/book");
  await tester.getByTestId("pilates-add").click();
  await tester.getByTestId("pilates-add-trial").click();
  const trial = tester.getByTestId("pilates-offer").first();
  await trial.getByTestId("pilates-offer-title").fill("Buổi tập thử · Reformer");
  await trial.getByTestId("pilates-offer-format").selectOption("Nhóm nhỏ");
  await trial.locator('[data-slot="tue-18:00"][data-testid="pilates-calendar-cell"]').click();
  await expect(tester.getByTestId("partner-missing")).toHaveCount(0);
  await tester.getByTestId("partner-publish").click();
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&published=1`));
  await expect(tester.getByTestId("pilates-public-trial")).toContainText("Buổi tập thử · Reformer", { timeout: 15000 });
  await expect(tester.getByTestId("sample-warning")).toBeVisible();
});

test("Photos for every business type (D195): the test boutique's owner changes the banner, builds a gallery, publishes; Admin can remove it", async ({ browser }) => {
  const SAMPLE = "sample-boutique";
  const PNG = { mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64") };
  const testerEmail = unique("boutique-owner");
  const tester = await signedIn(browser, testerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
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
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&welcome=owner`));
  await expect(tester.getByTestId("hero-partner-photo")).toHaveCount(0); // K's labelled default until a photo is published

  await tester.goto(`/partner/edit/?id=${SAMPLE}`);
  await expect(tester.getByTestId("partner-business-type")).toHaveText("Boutique");
  await expect(tester.getByText("Photos: coming later")).toHaveCount(0);
  const hero = tester.getByTestId("partner-hero-change");
  await expect(hero).toHaveAttribute("data-has-photo", "false");
  await expect(hero).toContainText("Add cover photo");
  // Tap the banner → pick a photo: it becomes the cover
  const chooser = tester.waitForEvent("filechooser");
  await hero.click();
  await (await chooser).setFiles({ name: "front.png", ...PNG });
  await expect(hero).toHaveAttribute("data-has-photo", "true");
  await expect(hero).toContainText("Change photo");
  await expect(tester.getByTestId("partner-banner")).toBeVisible();
  // Gallery: add a second photo, make it the cover, check the order
  await tester.getByTestId("partner-photo-input").setInputFiles({ name: "inside.png", ...PNG });
  const tiles = tester.getByTestId("partner-photo");
  await expect(tiles).toHaveCount(2);
  const first = await tiles.nth(0).getAttribute("data-path");
  const second = await tiles.nth(1).getAttribute("data-path");
  expect(first!.startsWith(`${SAMPLE}/`) && second!.startsWith(`${SAMPLE}/`)).toBe(true);
  await tiles.nth(1).getByTestId("partner-photo-make-cover").click();
  await expect(tiles.nth(0)).toHaveAttribute("data-path", second!);
  await expect(tiles.nth(0)).toHaveAttribute("data-cover", "true");
  await expect(tester.getByTestId("partner-banner")).toHaveAttribute("src", new RegExp(second!.replace(".", "\\.")));
  // Change photo again from the banner: the new one is the cover, the old cover stays as photo 2
  const chooser2 = tester.waitForEvent("filechooser");
  await hero.click();
  await (await chooser2).setFiles({ name: "new-front.png", ...PNG });
  await expect(tiles).toHaveCount(3);
  await expect(tiles.nth(1)).toHaveAttribute("data-path", second!);
  const cover = (await tiles.nth(0).getAttribute("data-path"))!;
  // Remove one photo; a wrong file type is refused with a readable message
  await tiles.nth(2).getByTestId("partner-photo-remove").click();
  await expect(tiles).toHaveCount(2);
  await tester.getByTestId("partner-photo-input").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await expect(tester.getByTestId("partner-photo-error")).toBeVisible();
  await expect(tester.getByTestId("partner-changed")).toContainText("Photos");

  for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await tester.getByTestId(`pe-hours-${d}`).fill("09:00–21:00");
  await tester.getByTestId("partner-save").click();
  await expect(tester.getByTestId("partner-editor-msg")).toBeVisible();
  // Saved but not published: customers (and the plain page) still see the default
  expect((await (await mock("/__partner")).json()).pubs[SAMPLE]).toBeUndefined();
  await tester.goto(`/partner/sample/?id=${SAMPLE}`);
  await expect(tester.getByTestId("test-business-detail")).toBeVisible();
  await expect(tester.getByTestId("hero-partner-photo")).toHaveCount(0);
  await expect(tester.getByTestId("hero-media")).toBeVisible();

  await tester.goto(`/partner/edit/?id=${SAMPLE}`);
  await tester.getByTestId("partner-publish").click();
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&published=1`));
  const pub = (await (await mock("/__partner")).json()).pubs[SAMPLE].content;
  expect(pub.photos).toEqual([cover, second]);
  // Public page: the cover is the banner, the gallery shows both
  await expect(tester.getByTestId("hero-partner-photo")).toHaveAttribute("src", new RegExp(cover.replace(".", "\\.")), { timeout: 15000 });
  await expect(tester.getByTestId("partner-public-gallery")).toBeVisible();
  await expect(tester.getByTestId("partner-public-photo")).toHaveCount(2);
  await expect(tester.getByTestId("sample-warning")).toBeVisible();

  // Admin "remove an update" takes the photos down with the rest of the update
  await admin.goto("/admin/#partners");
  await admin.getByTestId("admin-tab-updates").click();
  const row = admin.getByTestId("admin-update-row").first();
  await row.getByPlaceholder("Reason (shown to the owner)").fill("Photo is not of this shop.");
  await row.getByTestId("admin-remove-update").click();
  await expect(admin.getByTestId("admin-update-row")).toHaveCount(0);
  await tester.goto(`/partner/sample/?id=${SAMPLE}`);
  await expect(tester.getByTestId("test-business-detail")).toBeVisible();
  await expect(tester.getByTestId("hero-media")).toBeVisible();
  await expect(tester.getByTestId("hero-partner-photo")).toHaveCount(0);
  await expect(tester.getByTestId("partner-public-gallery")).toHaveCount(0);
});

test("Q&A (D191): the owner picks suggested questions, answers, reorders, adds their own; only answered ones are published and shown", async ({ browser }) => {
  const SAMPLE = "sample-pilates-studio";
  const testerEmail = unique("qa-owner");
  const tester = await signedIn(browser, testerEmail);
  const adminEmail = unique("admin");
  const admin = await signedIn(browser, adminEmail);
  await mock(`/__role?email=${encodeURIComponent(adminEmail)}&role=admin`);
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
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&welcome=owner`));
  await expect(tester.getByTestId("business-qa")).toHaveCount(0);

  await tester.goto(`/partner/edit/?id=${SAMPLE}`);
  for (const d of ["mon", "tue", "wed", "thu", "fri", "sat"]) await tester.getByTestId(`pe-hours-${d}`).fill("07:00–20:00");
  const qa = tester.getByTestId("partner-qa");
  await expect(qa.locator('[data-testid="partner-qa-suggest"][data-key="beginners"]')).toHaveText("Can complete beginners join?");
  await qa.locator('[data-testid="partner-qa-suggest"][data-key="beginners"]').click();
  await qa.locator('[data-testid="partner-qa-suggest"][data-key="trial_class"]').click();
  await qa.locator('[data-testid="partner-qa-suggest"][data-key="parking"]').click();
  await expect(qa.locator('[data-testid="partner-qa-suggest"][data-key="beginners"]')).toHaveCount(0); // picked once only
  await expect(qa.getByTestId("partner-qa-item")).toHaveCount(3);
  await expect(qa.getByTestId("partner-qa-unanswered")).toHaveCount(3);
  await qa.getByTestId("partner-qa-answer").nth(0).fill("Yes — small groups, the coach adjusts every exercise.");
  await qa.getByTestId("partner-qa-answer").nth(1).fill("Yes, one trial class at 350,000₫.");
  // own question: too short is refused, then added
  await qa.getByTestId("partner-qa-own-input").fill("Hả?");
  await expect(qa.getByTestId("partner-qa-own-add")).toBeDisabled();
  await qa.getByTestId("partner-qa-own-input").fill("Có phòng tắm không?");
  await qa.getByTestId("partner-qa-own-add").click();
  await qa.getByTestId("partner-qa-answer").nth(3).fill("Có, có 2 phòng tắm.");
  // reorder: the trial question goes first; remove nothing, parking stays unanswered
  await qa.getByTestId("partner-qa-up").nth(1).click();
  await expect(qa.getByTestId("partner-qa-item").first()).toHaveAttribute("data-key", "trial_class");
  await expect(qa.getByTestId("partner-qa-unanswered")).toHaveCount(1);
  await expect(tester.getByTestId("partner-missing")).toHaveCount(0);
  await tester.getByTestId("partner-publish").click();
  await expect(tester).toHaveURL(new RegExp(`/partner/sample/\\?id=${SAMPLE}&published=1`));

  const pub = (await (await mock("/__partner")).json()).pubs[SAMPLE].content;
  expect(pub.qa).toEqual([
    { key: "trial_class", a: "Yes, one trial class at 350,000₫." },
    { key: "beginners", a: "Yes — small groups, the coach adjusts every exercise." },
    { key: "parking" },
    { q: "Có phòng tắm không?", a: "Có, có 2 phòng tắm." },
  ]);
  // Public page: only answered questions, in the owner's order; the unanswered parking question is not shown
  const pubQa = tester.getByTestId("business-qa");
  await expect(pubQa).toBeVisible({ timeout: 15000 });
  await expect(pubQa.getByTestId("business-qa-item")).toHaveCount(3);
  await expect(pubQa.getByTestId("business-qa-item").first()).toContainText("Is there a trial class?");
  await expect(pubQa).not.toContainText("Is there parking?");
  await pubQa.getByTestId("business-qa-item").nth(2).locator("summary").click();
  await expect(pubQa.getByTestId("business-qa-answer").nth(2)).toHaveText("Có, có 2 phòng tắm.");
  await expect(pubQa.getByTestId("business-qa-item").nth(2)).toHaveAttribute("data-own", "true");
});

test("signed-out visitors are asked to sign in; the partner workspace never shows partner data to guests", async ({ page }) => {
  await page.goto("/partner/");
  await expect(page.getByTestId("partner-signin")).toBeVisible();
  await expect(page.getByTestId("partner-listings")).toHaveCount(0);
  await page.goto("/partner/invite/?token=deadbeef");
  await expect(page.getByTestId("partner-signin")).toBeVisible();
});
